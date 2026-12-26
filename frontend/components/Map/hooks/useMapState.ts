import { useState, useMemo, useCallback, useRef } from 'react';
import { useComputedColorScheme } from '@mantine/core';
import type { MapRef } from 'react-map-gl/mapbox';
import type { FeatureCollection, Geometry } from 'geojson';
import type mapboxgl from 'mapbox-gl';
import { useMapLoading } from './useMapLoading';
import { useMapView } from './useMapView';
import { useRouteFetch } from './useRouteFetch';
import { useRouteOptionHandlers, type DispatchedTripPayload } from './useRouteOptionHandlers';
import { useRouteAnimation } from './useRouteAnimation';
import { useDepartureRefresh } from './useDepartureRefresh';
import { useRouteLayerStyles } from './useRouteLayerStyles';
import { useMapEventHandlers } from './useMapEventHandlers';
import { useNavigatorUrlSync } from './useNavigatorUrlSync';
import { useElementVisibility } from './useElementVisibility';
import { getSafeLabelPositions, getCurrentDttm, getNextDemoDeparture } from '../utils/routeUtils';
import { getMapTheme } from '../utils/mapTheme';
import {
  buildFullScreenNavigatorUrl,
  type ResolvedTripQuery,
  type TripQueryInput
} from '../utils/routeQueryCodec';
import {
  DEMO_ORIGIN_LABEL,
  DEMO_DESTINATION_LABEL,
  DEMO_ORIGIN_COORDS,
  DEMO_DESTINATION_COORDS,
  DEMO_BUDGET_DOLLARS
} from '../utils/demoConfig';
import type { RouteState, RouteActions } from '../types';

const DEFAULT_MAX_TOLL_COST = 200.0;
const DEFAULT_BUDGET = 0;
const DEFAULT_DEP_TIME_OPTION = 'Leave Now';

interface InitialTripValues extends TripQueryInput {
  isDemo: boolean;
}

const DEMO_TRIP_VALUES: InitialTripValues = {
  isDemo: true,
  origin: DEMO_ORIGIN_COORDS,
  destination: DEMO_DESTINATION_COORDS,
  originLabel: DEMO_ORIGIN_LABEL,
  destinationLabel: DEMO_DESTINATION_LABEL,
  budget: DEMO_BUDGET_DOLLARS,
  depTimeOption: 'Depart At',
  departureDttm: null
};

const EMPTY_TRIP_VALUES: InitialTripValues = {
  isDemo: false,
  origin: null,
  destination: null,
  originLabel: '',
  destinationLabel: '',
  budget: DEFAULT_BUDGET,
  depTimeOption: DEFAULT_DEP_TIME_OPTION,
  departureDttm: null
};

const resolveInitialTripValues = (
  demoMode: boolean,
  initialQuery?: ResolvedTripQuery
): InitialTripValues => {
  if (initialQuery) {
    if (initialQuery.mode === 'demo') {
      return DEMO_TRIP_VALUES;
    }
    return {
      isDemo: false,
      origin: initialQuery.origin,
      destination: initialQuery.destination,
      originLabel: initialQuery.originLabel,
      destinationLabel: initialQuery.destinationLabel,
      budget: initialQuery.budget,
      depTimeOption: initialQuery.depTimeOption,
      departureDttm: initialQuery.departureDttm
    };
  }

  return demoMode ? DEMO_TRIP_VALUES : EMPTY_TRIP_VALUES;
};

export interface UseMapStateOptions {
  demoMode?: boolean;
  initialQuery?: ResolvedTripQuery;
  syncUrl?: boolean;
  containerRef?: React.RefObject<HTMLElement | null>;
  gateAnimationUntilVisible?: boolean;
}

export const useMapState = (
  mapRef: React.RefObject<MapRef | null>,
  options: UseMapStateOptions = {}
) => {
  const {
    demoMode = false,
    initialQuery,
    syncUrl = false,
    containerRef,
    gateAnimationUntilVisible = false
  } = options;
  const fallbackContainerRef = useRef<HTMLElement | null>(null);
  const effectiveContainerRef = containerRef ?? fallbackContainerRef;
  const initialValues = resolveInitialTripValues(demoMode, initialQuery);

  // 1. Core Map States (Single Source of Truth)
  const [mapInstance, setMapInstance] = useState<mapboxgl.Map | undefined>(undefined);
  const [isMobileExpanded, setIsMobileExpanded] = useState(false);
  const [clearCount, setClearCount] = useState(0);
  const [isUntouchedDemo, setIsUntouchedDemo] = useState<boolean>(initialValues.isDemo);
  const computedColorScheme = useComputedColorScheme('dark', {
    getInitialValueInEffect: true,
  });
  const isDark = computedColorScheme === 'dark';
  const { mapStyle, loadingOverlayColor } = getMapTheme(isDark);
  const [origin, setOrigin] = useState<[number, number] | null>(initialValues.origin);
  const [destination, setDestination] = useState<[number, number] | null>(initialValues.destination);
  const [originLabel, setOriginLabelState] = useState<string>(initialValues.originLabel);
  const [destinationLabel, setDestinationLabelState] = useState<string>(initialValues.destinationLabel);
  const originLabelRef = useRef<string>(initialValues.originLabel);
  const destinationLabelRef = useRef<string>(initialValues.destinationLabel);
  const [routeData, setRouteData] = useState<FeatureCollection<Geometry> | null>(null);
  const [routeMetadata, setRouteMetadata] = useState<string | null>(null);
  const [maxTollCost, setMaxTollCost] = useState(DEFAULT_MAX_TOLL_COST);
  const [exactMaxTollCost, setExactMaxTollCost] = useState(0);
  const [budget, setBudget] = useState<number>(initialValues.budget);
  const [depTimeOption, setDepTimeOptionState] = useState<string>(initialValues.depTimeOption);
  const [departureDttm, setDepartureDttm] = useState<string>(() => {
    if (initialValues.isDemo) return getNextDemoDeparture();
    return initialValues.departureDttm ?? getCurrentDttm();
  });
  const [selectedRouteIndex, setSelectedRouteIndex] = useState<number | null>(null);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [skipGeolocation] = useState<boolean>(
    initialValues.isDemo || initialValues.origin !== null || initialValues.destination !== null
  );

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
    setExactMaxTollCost,
    setBudget,
    startLoading,
    stopLoading,
    setLoadingMessage,
    setFetchError
  });

  // Track whether initial mount fetch/centering has already run
  const hasTriggeredInitialLoadRef = useRef(false);

  const syncViewportAndFetch = useCallback(
    (
      nextOrigin: [number, number] | null,
      nextDestination: [number, number] | null,
      nextDepartureDttm: string,
      nextBudget: number
    ) => {
      if (nextOrigin && nextDestination) {
        fitMapBounds(nextOrigin, nextDestination);
        queueFetchDirections(nextOrigin, nextDestination, nextDepartureDttm, nextBudget, 0);
      } else if (nextOrigin) {
        flyToCoords(nextOrigin);
      } else if (nextDestination) {
        flyToCoords(nextDestination);
      }
    },
    [fitMapBounds, flyToCoords, queueFetchDirections]
  );

  const applyTripValues = useCallback(
    (values: InitialTripValues): string => {
      hasTriggeredInitialLoadRef.current = true;
      clearFetchQueue();
      stopLoading();

      const nextDepartureDttm = values.isDemo
        ? getNextDemoDeparture()
        : (values.departureDttm ?? getCurrentDttm());

      originLabelRef.current = values.originLabel;
      destinationLabelRef.current = values.destinationLabel;

      setOrigin(values.origin);
      setDestination(values.destination);
      setOriginLabelState(values.originLabel);
      setDestinationLabelState(values.destinationLabel);
      setRouteData(null);
      setRouteMetadata(null);
      setMaxTollCost(DEFAULT_MAX_TOLL_COST);
      setExactMaxTollCost(0);
      setBudget(values.budget);
      setDepTimeOptionState(values.depTimeOption);
      setDepartureDttm(nextDepartureDttm);
      setSelectedRouteIndex(null);
      setFetchError(null);
      setIsUntouchedDemo(values.isDemo);
      setClearCount((prev) => prev + 1);

      return nextDepartureDttm;
    },
    [clearFetchQueue, stopLoading]
  );

  // 5. Delegate Navigator URL pushState & popstate History Sync
  const handlePopState = useCallback(
    (resolved: ResolvedTripQuery) => {
      const nextValues = resolveInitialTripValues(false, resolved);
      const nextDepartureDttm = applyTripValues(nextValues);
      syncViewportAndFetch(
        nextValues.origin,
        nextValues.destination,
        nextDepartureDttm,
        nextValues.budget
      );
    },
    [applyTripValues, syncViewportAndFetch]
  );

  const { pushTripToHistory, pushClearToHistory } = useNavigatorUrlSync({
    enabled: syncUrl,
    onPopState: handlePopState
  });

  const handleTripFetchDispatch = useCallback(
    (payload: DispatchedTripPayload) => {
      pushTripToHistory({
        origin: payload.origin,
        destination: payload.destination,
        originLabel: originLabelRef.current,
        destinationLabel: destinationLabelRef.current,
        budget: payload.budget,
        depTimeOption: payload.depTimeOption,
        departureDttm: payload.departureDttm
      });
    },
    [pushTripToHistory]
  );

  // Prevent a late onMapLoad from cancelling a user-initiated fetch queued before the map finished loading
  const queueUserFetchDirections = useCallback(
    (
      start: [number, number],
      end: [number, number],
      depTime: string,
      budVal: number,
      delay: number,
      message?: string | null,
      onDispatch?: () => void
    ) => {
      hasTriggeredInitialLoadRef.current = true;
      queueFetchDirections(start, end, depTime, budVal, delay, message, onDispatch);
    },
    [queueFetchDirections]
  );

  const markTripModified = useCallback(() => {
    setIsUntouchedDemo(false);
  }, []);

  // 6. Delegate Options Form handlers
  const {
    handleOriginResult,
    handleDestinationResult,
    handleDepartureChange,
    handleDepTimeOptionChange,
    handleBudgetChange
  } = useRouteOptionHandlers({
    origin,
    setOrigin,
    destination,
    setDestination,
    budget,
    setBudget,
    depTimeOption,
    setDepTimeOption: setDepTimeOptionState,
    departureDttm,
    setDepartureDttm,
    setSelectedRouteIndex,
    routeData,
    fitMapBounds,
    flyToCoords,
    queueFetchDirections: queueUserFetchDirections,
    onTripFetchDispatch: syncUrl ? handleTripFetchDispatch : undefined,
    onTripOptionEdit: markTripModified
  });

  // 7. Delegate departure time auto-refresh timing
  useDepartureRefresh(depTimeOption, handleDepartureChange);

  // 8. Delegate route polyline drawing animations (optionally gated on viewport visibility)
  const isAnimationEnabled = useElementVisibility(
    effectiveContainerRef,
    gateAnimationUntilVisible
  );
  const animatedRouteData = useRouteAnimation(routeData, isAnimationEnabled);

  // 9. Delegate route selection line styling definitions
  const routeLayerStyles = useRouteLayerStyles(selectedRouteIndex, isDark);

  // 10. Delegate Map Event Handlers
  const { onMapLoad: baseOnMapLoad, onMapClick } = useMapEventHandlers({
    mapRef,
    setMapInstance,
    setSelectedRouteIndex
  });

  // 11. Frame bounds and fetch initial Demo or URL-hydrated Geo Route once the map finishes loading
  const onMapLoad = useCallback(() => {
    baseOnMapLoad();
    if (hasTriggeredInitialLoadRef.current) return;
    hasTriggeredInitialLoadRef.current = true;
    syncViewportAndFetch(origin, destination, departureDttm, budget);
  }, [baseOnMapLoad, origin, destination, departureDttm, budget, syncViewportAndFetch]);

  // Project and disperse route label positions
  const labelPositions = useMemo(() => {
    if (!routeData) return [];
    return getSafeLabelPositions(routeData.features);
  }, [routeData]);

  const toggleMobileExpanded = useCallback(() => {
    setIsMobileExpanded((prev) => !prev);
  }, []);

  const clearTrip = useCallback(() => {
    applyTripValues(EMPTY_TRIP_VALUES);
    pushClearToHistory();
  }, [applyTripValues, pushClearToHistory]);

  const fullScreenHref = useMemo(() => {
    return buildFullScreenNavigatorUrl({
      isUntouchedDemo,
      trip: {
        origin,
        destination,
        originLabel,
        destinationLabel,
        budget,
        depTimeOption,
        departureDttm
      }
    });
  }, [
    isUntouchedDemo,
    origin,
    destination,
    originLabel,
    destinationLabel,
    budget,
    depTimeOption,
    departureDttm
  ]);

  const routeState: RouteState = {
    origin,
    destination,
    originLabel,
    destinationLabel,
    routeData,
    routeMetadata,
    maxTollCost,
    exactMaxTollCost,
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
    fetchError,
    fullScreenHref
  };

  const routeActions: RouteActions = {
    setOrigin,
    setDestination,
    setOriginLabel,
    setDestinationLabel,
    setDepTimeOption: handleDepTimeOptionChange,
    setSelectedRouteIndex,
    toggleMobileExpanded,
    handleOriginResult,
    handleDestinationResult,
    handleDepartureChange,
    handleBudgetChange,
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