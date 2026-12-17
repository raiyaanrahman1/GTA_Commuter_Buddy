import { useState, useMemo, useCallback, useRef } from 'react';
import { useComputedColorScheme } from '@mantine/core';
import type { MapRef } from 'react-map-gl/mapbox';
import type { FeatureCollection, Geometry } from 'geojson';
import type mapboxgl from 'mapbox-gl';
import { useMapLoading } from './useMapLoading';
import { useMapView } from './useMapView';
import { useRouteFetch } from './useRouteFetch';
import { useRouteOptionHandlers } from './useRouteOptionHandlers';
import { useRouteAnimation } from './useRouteAnimation';
import { useDepartureRefresh } from './useDepartureRefresh';
import { useRouteLayerStyles } from './useRouteLayerStyles';
import { useMapEventHandlers } from './useMapEventHandlers';
import {
  useRouteUrlSync,
  resolveTripSnapshot,
  type ResolvedTripSnapshot
} from './useRouteUrlSync';
import {
  getSafeLabelPositions,
  getCurrentDttm,
  resolveRouteSelectionIndex
} from '../utils/routeUtils';
import { getMapTheme } from '../utils/mapTheme';
import type { DepTimeOption, ParsedRouteQuery, RouteActions, RouteState } from '../types';

const DEFAULT_MAX_TOLL_COST = 200.0;
const DEFAULT_BUDGET = 0;
const DEFAULT_DEP_TIME_OPTION: DepTimeOption = 'Leave Now';

const areCoordsEqual = (
  a: [number, number] | null,
  b: [number, number] | null
): boolean => {
  if (a === b) return true;
  if (!a || !b) return false;
  return a[0] === b[0] && a[1] === b[1];
};

interface UseMapStateOptions {
  demoMode?: boolean;
  initialQueryState?: ParsedRouteQuery;
  syncUrl?: boolean;
}

export const useMapState = (
  mapRef: React.RefObject<MapRef | null>,
  options: UseMapStateOptions = {}
) => {
  const { demoMode = false, initialQueryState, syncUrl = false } = options;
  const hasInitialQuery = Boolean(initialQueryState?.hasTripParams);
  const initialSnapshot = useMemo(
    () => resolveTripSnapshot(demoMode, initialQueryState),
    // Snapshot is only needed to seed initial state on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  // 1. Core Map States (Single Source of Truth)
  const [mapInstance, setMapInstance] = useState<mapboxgl.Map | undefined>(undefined);
  const [isMobileExpanded, setIsMobileExpanded] = useState(false);
  const [clearCount, setClearCount] = useState(0);
  const computedColorScheme = useComputedColorScheme('dark', {
    getInitialValueInEffect: true,
  });
  const isDark = computedColorScheme === 'dark';
  const { mapStyle, loadingOverlayColor } = getMapTheme(isDark);
  const [origin, setOrigin] = useState<[number, number] | null>(initialSnapshot.origin);
  const [destination, setDestination] = useState<[number, number] | null>(initialSnapshot.destination);
  const [originLabel, setOriginLabelState] = useState<string>(initialSnapshot.originLabel);
  const [destinationLabel, setDestinationLabelState] = useState<string>(initialSnapshot.destinationLabel);
  const originLabelRef = useRef<string>(initialSnapshot.originLabel);
  const destinationLabelRef = useRef<string>(initialSnapshot.destinationLabel);
  const [routeData, setRouteData] = useState<FeatureCollection<Geometry> | null>(null);
  const [routeMetadata, setRouteMetadata] = useState<string | null>(null);
  const [maxTollCost, setMaxTollCost] = useState(DEFAULT_MAX_TOLL_COST);
  const [budget, setBudget] = useState<number>(initialSnapshot.budget);
  const [depTimeOption, setDepTimeOptionState] = useState<DepTimeOption>(initialSnapshot.depTimeOption);
  const [departureDttm, setDepartureDttm] = useState<string>(initialSnapshot.departureDttm);
  const [selectedRouteIndex, setSelectedRouteIndexState] = useState<number | null>(
    initialSnapshot.selectedRoute
  );
  const pendingSelectedRouteRef = useRef<number | null>(initialSnapshot.selectedRoute);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const setOriginLabel = useCallback((label: string) => {
    originLabelRef.current = label;
    setOriginLabelState(label);
  }, []);

  const setDestinationLabel = useCallback((label: string) => {
    destinationLabelRef.current = label;
    setDestinationLabelState(label);
  }, []);

  // 2. Delegate Loading Overlay State
  const {
    loadingVisible,
    loadingKey,
    loadingMessage,
    loadingExitDuration,
    setLoadingMessage,
    startLoading,
    stopLoading
  } = useMapLoading();

  // 3. Delegate Viewport, Geolocation, and Input Proximity State
  const skipGeolocation = demoMode || Boolean(initialSnapshot.origin || initialSnapshot.destination);
  const {
    viewState,
    setViewState,
    fitMapBounds,
    flyToCoords,
    originInputProximity,
    destinationInputProximity
  } = useMapView(mapRef, origin, destination, skipGeolocation);

  // 4. Delegate directions API Fetching
  const {
    queueFetchDirections,
    clearFetchQueue
  } = useRouteFetch({
    setRouteData,
    setRouteMetadata,
    setMaxTollCost,
    setBudget,
    startLoading,
    stopLoading,
    setLoadingMessage,
    setFetchError
  });

  // 5. Delegate Options Form handlers
  const {
    handleOriginResult,
    handleDestinationResult,
    handleDepartureChange,
    handleBudgetChange
  } = useRouteOptionHandlers({
    origin,
    setOrigin,
    destination,
    setDestination,
    budget,
    setBudget,
    departureDttm,
    setDepartureDttm,
    setSelectedRouteIndex: setSelectedRouteIndexState,
    pendingSelectedRouteRef,
    routeData,
    fitMapBounds,
    flyToCoords,
    queueFetchDirections
  });

  // 6. Reconcile browser Back/Forward (popstate) snapshots into map state
  const applyPoppedSnapshot = useCallback(
    (target: ResolvedTripSnapshot) => {
      const labelsChanged =
        target.originLabel !== originLabelRef.current ||
        target.destinationLabel !== destinationLabelRef.current;

      setOriginLabel(target.originLabel);
      setDestinationLabel(target.destinationLabel);

      const sameRoutingInputs =
        areCoordsEqual(target.origin, origin) &&
        areCoordsEqual(target.destination, destination) &&
        target.budget === budget &&
        target.depTimeOption === depTimeOption &&
        (target.depTimeOption === 'Leave Now' || target.departureDttm === departureDttm);

      if (sameRoutingInputs && routeData) {
        if (labelsChanged) {
          setClearCount((prev) => prev + 1);
        }
        setSelectedRouteIndexState(
          resolveRouteSelectionIndex(routeData.features, target.selectedRoute)
        );
        return;
      }

      setOrigin(target.origin);
      setDestination(target.destination);
      setBudget(target.budget);
      setDepTimeOptionState(target.depTimeOption);
      setDepartureDttm(target.departureDttm);
      setFetchError(null);

      if (labelsChanged) {
        setClearCount((prev) => prev + 1);
      }

      if (target.origin && target.destination) {
        pendingSelectedRouteRef.current = target.selectedRoute;
        fitMapBounds(target.origin, target.destination);
        queueFetchDirections(
          target.origin,
          target.destination,
          target.departureDttm,
          target.budget,
          0
        );
      } else {
        pendingSelectedRouteRef.current = null;
        clearFetchQueue();
        stopLoading();
        setRouteData(null);
        setRouteMetadata(null);
        setMaxTollCost(DEFAULT_MAX_TOLL_COST);
        setSelectedRouteIndexState(null);
        if (target.origin || target.destination) {
          flyToCoords((target.origin ?? target.destination)!);
        }
      }
    },
    [
      origin,
      destination,
      budget,
      depTimeOption,
      departureDttm,
      routeData,
      setOriginLabel,
      setDestinationLabel,
      fitMapBounds,
      flyToCoords,
      queueFetchDirections,
      clearFetchQueue,
      stopLoading
    ]
  );

  // 7. Delegate URL Query Sync and committed history-pushing handlers
  const {
    commitOriginResult,
    commitDestinationResult,
    commitDepartureChange,
    commitBudgetChange,
    commitDepTimeOption,
    commitSelectedRouteIndex,
    pushClearedUrl
  } = useRouteUrlSync({
    enabled: syncUrl,
    initialLabels: {
      origin: initialSnapshot.originLabel,
      destination: initialSnapshot.destinationLabel
    },
    tripState: { origin, destination, budget, depTimeOption, departureDttm },
    refs: { originLabelRef, destinationLabelRef, pendingSelectedRouteRef },
    handlers: {
      handleOriginResult,
      handleDestinationResult,
      handleDepartureChange,
      handleBudgetChange,
      setDepTimeOption: setDepTimeOptionState,
      setSelectedRouteIndex: setSelectedRouteIndexState
    },
    onPopStateSnapshot: applyPoppedSnapshot
  });

  // 8. Delegate departure time auto-refresh timing (uses non-history-pushing handler)
  useDepartureRefresh(depTimeOption, handleDepartureChange);

  // 9. Delegate route polyline drawing animations
  const animatedRouteData = useRouteAnimation(routeData);

  // 10. Delegate route selection line styling definitions
  const routeLayerStyles = useRouteLayerStyles(selectedRouteIndex, isDark);

  // 11. Delegate Map Event Handlers
  const { onMapLoad: baseOnMapLoad, onMapClick } = useMapEventHandlers({
    mapRef,
    setMapInstance,
    setSelectedRouteIndex: commitSelectedRouteIndex
  });

  // 12. Frame bounds and fetch initial Demo Route or URL-hydrated Geo Route once the map loads
  const hasTriggeredInitialLoadRef = useRef(false);

  const onMapLoad = useCallback(() => {
    baseOnMapLoad();
    if (hasTriggeredInitialLoadRef.current) return;
    if (!demoMode && !hasInitialQuery) return;
    hasTriggeredInitialLoadRef.current = true;
    if (origin && destination) {
      fitMapBounds(origin, destination);
      queueFetchDirections(origin, destination, departureDttm, budget, 0);
    } else if (origin || destination) {
      flyToCoords((origin ?? destination)!);
    }
  }, [
    baseOnMapLoad,
    demoMode,
    hasInitialQuery,
    origin,
    destination,
    departureDttm,
    budget,
    fitMapBounds,
    flyToCoords,
    queueFetchDirections
  ]);

  // Project and disperse route label positions
  const labelPositions = useMemo(() => {
    if (!routeData) return [];
    return getSafeLabelPositions(routeData.features);
  }, [routeData]);

  const toggleMobileExpanded = useCallback(() => {
    setIsMobileExpanded((prev) => !prev);
  }, []);

  const clearTrip = useCallback(() => {
    hasTriggeredInitialLoadRef.current = true;
    pendingSelectedRouteRef.current = null;
    clearFetchQueue();
    stopLoading();
    setOrigin(null);
    setDestination(null);
    setOriginLabel('');
    setDestinationLabel('');
    setRouteData(null);
    setRouteMetadata(null);
    setMaxTollCost(DEFAULT_MAX_TOLL_COST);
    setBudget(DEFAULT_BUDGET);
    setDepTimeOptionState(DEFAULT_DEP_TIME_OPTION);
    setDepartureDttm(getCurrentDttm());
    setSelectedRouteIndexState(null);
    setFetchError(null);
    setClearCount((prev) => prev + 1);
    pushClearedUrl();
  }, [clearFetchQueue, stopLoading, setOriginLabel, setDestinationLabel, pushClearedUrl]);

  const routeState: RouteState = {
    origin,
    destination,
    originLabel,
    destinationLabel,
    routeData,
    routeMetadata,
    maxTollCost,
    budget,
    depTimeOption,
    departureDttm,
    selectedRouteIndex,
    loadingVisible,
    loadingKey,
    loadingMessage,
    loadingExitDuration,
    originInputProximity,
    destinationInputProximity,
    mapInstance,
    mapStyle,
    loadingOverlayColor,
    isMobileExpanded,
    clearCount,
    animatedRouteData,
    routeLayerStyles,
    labelPositions,
    fetchError
  };

  const routeActions: RouteActions = {
    setOrigin,
    setDestination,
    setOriginLabel,
    setDestinationLabel,
    setDepTimeOption: commitDepTimeOption,
    setSelectedRouteIndex: commitSelectedRouteIndex,
    toggleMobileExpanded,
    handleOriginResult: commitOriginResult,
    handleDestinationResult: commitDestinationResult,
    handleDepartureChange: commitDepartureChange,
    handleBudgetChange: commitBudgetChange,
    clearFetchQueue,
    clearTrip,
    onMapLoad,
    onMapClick
  };

  return {
    viewState,
    setViewState,
    routeState,
    routeActions
  };
};
