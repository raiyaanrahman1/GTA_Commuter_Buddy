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
import { getSafeLabelPositions, getCurrentDttm, getNextDemoDeparture } from '../utils/routeUtils';
import { getMapTheme } from '../utils/mapTheme';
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

export const useMapState = (
  mapRef: React.RefObject<MapRef | null>,
  demoMode: boolean = false
) => {
  // 1. Core Map States (Single Source of Truth)
  const [mapInstance, setMapInstance] = useState<mapboxgl.Map | undefined>(undefined);
  const [isMobileExpanded, setIsMobileExpanded] = useState(false);
  const [clearCount, setClearCount] = useState(0);
  const computedColorScheme = useComputedColorScheme('dark', {
    getInitialValueInEffect: true,
  });
  const isDark = computedColorScheme === 'dark';
  const { mapStyle, loadingOverlayColor } = getMapTheme(isDark);
  const [origin, setOrigin] = useState<[number, number] | null>(
    demoMode ? DEMO_ORIGIN_COORDS : null
  );
  const [destination, setDestination] = useState<[number, number] | null>(
    demoMode ? DEMO_DESTINATION_COORDS : null
  );
  const [originLabel, setOriginLabel] = useState<string>(
    demoMode ? DEMO_ORIGIN_LABEL : ''
  );
  const [destinationLabel, setDestinationLabel] = useState<string>(
    demoMode ? DEMO_DESTINATION_LABEL : ''
  );
  const [routeData, setRouteData] = useState<FeatureCollection<Geometry> | null>(null);
  const [routeMetadata, setRouteMetadata] = useState<string | null>(null);
  const [maxTollCost, setMaxTollCost] = useState(DEFAULT_MAX_TOLL_COST);
  const [budget, setBudget] = useState<number>(demoMode ? DEMO_BUDGET_DOLLARS : DEFAULT_BUDGET);
  const [depTimeOption, setDepTimeOption] = useState(demoMode ? 'Depart At' : DEFAULT_DEP_TIME_OPTION);
  const [departureDttm, setDepartureDttm] = useState<string>(() =>
    demoMode ? getNextDemoDeparture() : getCurrentDttm()
  );
  const [selectedRouteIndex, setSelectedRouteIndex] = useState<number | null>(null);
  const [fetchError, setFetchError] = useState<string | null>(null);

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
  } = useMapView(mapRef, origin, destination, demoMode);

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
    setSelectedRouteIndex,
    routeData,
    fitMapBounds,
    flyToCoords,
    queueFetchDirections
  });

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
    setSelectedRouteIndex
  });

  // 10. Frame bounds and fetch the Demo Route once the map finishes loading
  const hasTriggeredDemoRef = useRef(false);

  const onMapLoad = useCallback(() => {
    baseOnMapLoad();
    if (!demoMode || hasTriggeredDemoRef.current) return;
    hasTriggeredDemoRef.current = true;
    if (origin && destination) {
      fitMapBounds(origin, destination);
      queueFetchDirections(origin, destination, departureDttm, budget, 0);
    }
  }, [baseOnMapLoad, demoMode, origin, destination, departureDttm, budget, fitMapBounds, queueFetchDirections]);

  // Project and disperse route label positions
  const labelPositions = useMemo(() => {
    if (!routeData) return [];
    return getSafeLabelPositions(routeData.features);
  }, [routeData]);

  const toggleMobileExpanded = useCallback(() => {
    setIsMobileExpanded((prev) => !prev);
  }, []);

  const clearTrip = useCallback(() => {
    hasTriggeredDemoRef.current = true;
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
    setDepTimeOption(DEFAULT_DEP_TIME_OPTION);
    setDepartureDttm(getCurrentDttm());
    setSelectedRouteIndex(null);
    setFetchError(null);
    setClearCount((prev) => prev + 1);
  }, [clearFetchQueue, stopLoading]);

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
    setDepTimeOption,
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