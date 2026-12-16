import { useState, useMemo, useCallback, useRef, useEffect } from 'react';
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
import { getSafeLabelPositions, getCurrentDttm, getNextDemoDeparture } from '../utils/routeUtils';
import {
  DEMO_ORIGIN_COORDS,
  DEMO_DESTINATION_COORDS,
  DEMO_ORIGIN_LABEL,
  DEMO_DESTINATION_LABEL,
  DEMO_BUDGET_DOLLARS
} from '../utils/demoConfig';
import type { RouteState, RouteActions, UseMapStateOptions } from '../types';

export const useMapState = (
  mapRef: React.RefObject<MapRef | null>,
  options: UseMapStateOptions = {}
) => {
  const {
    demoMode = true,
    isDark = true,
    initialState,
    onTripStateChange
  } = options;

  const isInitialHydrated = Boolean(initialState?.origin && initialState?.destination);
  const shouldUseDemoDefaults = demoMode && !isInitialHydrated;

  // 1. Core Map States (Single Source of Truth)
  const [mapInstance, setMapInstance] = useState<mapboxgl.Map | undefined>(undefined);
  const [origin, setOrigin] = useState<[number, number] | null>(
    () => initialState?.origin ?? (shouldUseDemoDefaults ? DEMO_ORIGIN_COORDS : null)
  );
  const [destination, setDestination] = useState<[number, number] | null>(
    () => initialState?.destination ?? (shouldUseDemoDefaults ? DEMO_DESTINATION_COORDS : null)
  );
  const [originLabel, setOriginLabel] = useState<string>(
    () => initialState?.originLabel ?? (shouldUseDemoDefaults ? DEMO_ORIGIN_LABEL : '')
  );
  const [destinationLabel, setDestinationLabel] = useState<string>(
    () => initialState?.destinationLabel ?? (shouldUseDemoDefaults ? DEMO_DESTINATION_LABEL : '')
  );
  const [clearCount, setClearCount] = useState(0);
  const [routeData, setRouteData] = useState<FeatureCollection<Geometry> | null>(null);
  const [routeMetadata, setRouteMetadata] = useState<string | null>(null);
  const [maxTollCost, setMaxTollCost] = useState(200.0);
  const [budget, setBudget] = useState<number>(
    () => initialState?.budget ?? (shouldUseDemoDefaults ? DEMO_BUDGET_DOLLARS : 0)
  );
  const [depTimeOption, setDepTimeOptionState] = useState<string>(
    () => initialState?.depTimeOption ?? (shouldUseDemoDefaults ? 'Depart At' : 'Leave Now')
  );
  const [departureDttm, setDepartureDttm] = useState<string>(
    () => initialState?.departureDttm ?? (shouldUseDemoDefaults ? getNextDemoDeparture() : getCurrentDttm())
  );
  const [selectedRouteIndex, setSelectedRouteIndex] = useState<number | null>(
    () => initialState?.selectedRoute ?? null
  );
  const [fetchError, setFetchError] = useState<string | null>(null);

  const pendingSelectedRouteRef = useRef<number | null>(initialState?.selectedRoute ?? null);
  const hasUserEditedRef = useRef(false);

  const markUserEdit = useCallback(() => {
    hasUserEditedRef.current = true;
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
  } = useMapView(mapRef, origin, destination, shouldUseDemoDefaults || isInitialHydrated);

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
    handleDepartureChange: baseHandleDepartureChange,
    handleBudgetChange
  } = useRouteOptionHandlers({
    origin,
    setOrigin,
    setOriginLabel,
    destination,
    setDestination,
    setDestinationLabel,
    budget,
    setBudget,
    departureDttm,
    setDepartureDttm,
    setSelectedRouteIndex,
    pendingSelectedRouteRef,
    onUserEdit: markUserEdit,
    routeData,
    fitMapBounds,
    flyToCoords,
    queueFetchDirections
  });

  const handleDepartureChange = useCallback(
    (newDttm: string, delay: number, message?: string | null) => {
      if (message === undefined || message === null) {
        markUserEdit();
      }
      baseHandleDepartureChange(newDttm, delay, message);
    },
    [baseHandleDepartureChange, markUserEdit]
  );

  const setDepTimeOption = useCallback((option: string) => {
    markUserEdit();
    setDepTimeOptionState(option);
  }, [markUserEdit]);

  const handleSelectRoute = useCallback((idx: number | null) => {
    markUserEdit();
    setSelectedRouteIndex(idx);
  }, [markUserEdit]);

  // 6. Delegate departure time auto-refresh timing
  useDepartureRefresh(depTimeOption, handleDepartureChange);

  // 7. Delegate route polyline drawing animations
  const animatedRouteData = useRouteAnimation(routeData);

  // 8. Delegate route selection line styling definitions
  const routeLayerStyles = useRouteLayerStyles(selectedRouteIndex, isDark);

  // 9. Delegate Map Event Handlers
  const { onMapLoad: baseOnMapLoad, onMapClick } = useMapEventHandlers({
    mapRef,
    setMapInstance,
    setSelectedRouteIndex: handleSelectRoute
  });

  // 10. Frame bounds and fetch initial route (Demo Mode or hydrated URL trip) once the map loads
  const hasTriggeredInitialFetchRef = useRef(false);

  const onMapLoad = useCallback(() => {
    baseOnMapLoad();
    if (hasTriggeredInitialFetchRef.current) return;
    if (!shouldUseDemoDefaults && !isInitialHydrated) return;
    hasTriggeredInitialFetchRef.current = true;
    if (origin && destination) {
      fitMapBounds(origin, destination);
      queueFetchDirections(origin, destination, departureDttm, budget, 0);
    }
  }, [
    baseOnMapLoad,
    shouldUseDemoDefaults,
    isInitialHydrated,
    origin,
    destination,
    departureDttm,
    budget,
    fitMapBounds,
    queueFetchDirections
  ]);

  // 11. Clear all trip inputs and overlays without re-triggering Demo Mode
  const handleClearAll = useCallback(() => {
    clearFetchQueue();
    hasTriggeredInitialFetchRef.current = true;
    hasUserEditedRef.current = false;
    pendingSelectedRouteRef.current = null;

    setOrigin(null);
    setDestination(null);
    setOriginLabel('');
    setDestinationLabel('');
    setRouteData(null);
    setRouteMetadata(null);
    setMaxTollCost(200.0);
    setBudget(0);
    setDepTimeOptionState('Leave Now');
    setDepartureDttm(getCurrentDttm());
    setSelectedRouteIndex(null);
    setFetchError(null);
    setClearCount((prev) => prev + 1);
    onTripStateChange?.(null);
  }, [clearFetchQueue, onTripStateChange]);

  // 12. Sync URL query parameters after user edits
  useEffect(() => {
    if (!onTripStateChange || !hasUserEditedRef.current) return;

    if (!origin || !destination) {
      onTripStateChange(null);
      return;
    }

    onTripStateChange({
      origin,
      destination,
      originLabel,
      destinationLabel,
      budget,
      depTimeOption: depTimeOption === 'Depart At' ? 'Depart At' : 'Leave Now',
      departureDttm,
      selectedRoute: selectedRouteIndex
    });
  }, [
    onTripStateChange,
    origin,
    destination,
    originLabel,
    destinationLabel,
    budget,
    depTimeOption,
    departureDttm,
    selectedRouteIndex
  ]);

  // Project and disperse route label positions
  const labelPositions = useMemo(() => {
    if (!routeData) return [];
    return getSafeLabelPositions(routeData.features);
  }, [routeData]);

  const routeState: RouteState = {
    origin,
    destination,
    originLabel,
    destinationLabel,
    clearCount,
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
    animatedRouteData,
    routeLayerStyles,
    labelPositions,
    fetchError
  };

  const routeActions: RouteActions = {
    setOrigin,
    setDestination,
    setDepTimeOption,
    setSelectedRouteIndex: handleSelectRoute,
    handleOriginResult,
    handleDestinationResult,
    handleDepartureChange,
    handleBudgetChange,
    handleClearAll,
    clearFetchQueue,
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