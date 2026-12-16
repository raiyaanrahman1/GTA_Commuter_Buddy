import { useState, useMemo, useCallback, useRef } from 'react';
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
import { useUrlStateSync } from './useUrlStateSync';
import { getSafeLabelPositions, getCurrentDttm, getNextDemoDeparture } from '../utils/routeUtils';
import {
  DEMO_ORIGIN_COORDS,
  DEMO_DESTINATION_COORDS,
  DEMO_ORIGIN_LABEL,
  DEMO_DESTINATION_LABEL,
  DEMO_BUDGET_DOLLARS
} from '../utils/demoConfig';
import {
  parseTripQueryParams,
  type TripUrlState
} from '../utils/urlStateCodec';
import type { MapStateOptions, RouteState, RouteActions } from '../types';

interface InitialTripConfig {
  state: TripUrlState;
  isUrlHydrated: boolean;
  shouldAutoFetchOnLoad: boolean;
}

const buildDemoTripState = (): TripUrlState => ({
  origin: DEMO_ORIGIN_COORDS,
  destination: DEMO_DESTINATION_COORDS,
  originLabel: DEMO_ORIGIN_LABEL,
  destinationLabel: DEMO_DESTINATION_LABEL,
  budget: DEMO_BUDGET_DOLLARS,
  depTimeOption: 'Depart At',
  departureDttm: getNextDemoDeparture(),
  selectedRoute: null
});

const buildEmptyTripState = (): TripUrlState => ({
  origin: null,
  destination: null,
  originLabel: '',
  destinationLabel: '',
  budget: 0,
  depTimeOption: 'Leave Now',
  departureDttm: getCurrentDttm(),
  selectedRoute: null
});

const resolveInitialTripConfig = (
  demoMode: boolean,
  syncUrlState: boolean,
  initialQueryString: string
): InitialTripConfig => {
  if (syncUrlState && initialQueryString.trim() !== '') {
    const parsed = parseTripQueryParams(
      initialQueryString,
      buildDemoTripState(),
      getCurrentDttm()
    );
    if (parsed.source === 'url') {
      return {
        state: parsed.state,
        isUrlHydrated: true,
        shouldAutoFetchOnLoad: true
      };
    }
  }

  if (demoMode) {
    return {
      state: buildDemoTripState(),
      isUrlHydrated: false,
      shouldAutoFetchOnLoad: true
    };
  }

  return {
    state: buildEmptyTripState(),
    isUrlHydrated: false,
    shouldAutoFetchOnLoad: false
  };
};

export const useMapState = (
  mapRef: React.RefObject<MapRef | null>,
  options: MapStateOptions = {}
) => {
  const {
    isDark = true,
    demoMode = false,
    syncUrlState = false,
    initialQueryString = ''
  } = options;

  const [initialConfig] = useState<InitialTripConfig>(() =>
    resolveInitialTripConfig(demoMode, syncUrlState, initialQueryString)
  );

  // 1. Core Map States (Single Source of Truth)
  const [mapInstance, setMapInstance] = useState<mapboxgl.Map | undefined>(undefined);
  const [origin, setOrigin] = useState<[number, number] | null>(initialConfig.state.origin);
  const [destination, setDestination] = useState<[number, number] | null>(initialConfig.state.destination);
  const [originLabel, setOriginLabel] = useState<string>(initialConfig.state.originLabel);
  const [destinationLabel, setDestinationLabel] = useState<string>(initialConfig.state.destinationLabel);
  const [searchResetKey, setSearchResetKey] = useState<number>(0);
  const [routeData, setRouteData] = useState<FeatureCollection<Geometry> | null>(null);
  const [routeMetadata, setRouteMetadata] = useState<string | null>(null);
  const [maxTollCost, setMaxTollCost] = useState(200.0);
  const [budget, setBudget] = useState<number>(initialConfig.state.budget);
  const [depTimeOption, setDepTimeOption] = useState<string>(initialConfig.state.depTimeOption);
  const [departureDttm, setDepartureDttm] = useState<string>(initialConfig.state.departureDttm);
  const [selectedRouteIndex, setSelectedRouteIndex] = useState<number | null>(
    initialConfig.state.selectedRoute
  );
  const [fetchError, setFetchError] = useState<string | null>(null);

  const shouldSyncUrlRef = useRef<boolean>(initialConfig.isUrlHydrated);
  const initialSelectedRouteRef = useRef<number | null>(initialConfig.state.selectedRoute);

  const markUserEdit = useCallback(() => {
    shouldSyncUrlRef.current = true;
  }, []);

  const handleSetDepTimeOption = useCallback((option: string) => {
    shouldSyncUrlRef.current = true;
    setDepTimeOption(option);
  }, []);

  const handleSetSelectedRouteIndex = useCallback((idx: number | null) => {
    shouldSyncUrlRef.current = true;
    setSelectedRouteIndex(idx);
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
  } = useMapView(mapRef, origin, destination, initialConfig.shouldAutoFetchOnLoad);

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
    initialSelectedRouteRef,
    routeData,
    fitMapBounds,
    flyToCoords,
    queueFetchDirections,
    onUserEdit: markUserEdit
  });

  const handleUserDepartureChange = useCallback(
    (newDttm: string, delay: number, message?: string | null) => {
      shouldSyncUrlRef.current = true;
      baseHandleDepartureChange(newDttm, delay, message);
    },
    [baseHandleDepartureChange]
  );

  // 6. Delegate departure time auto-refresh timing
  useDepartureRefresh(depTimeOption, baseHandleDepartureChange);

  // 7. Delegate route polyline drawing animations
  const animatedRouteData = useRouteAnimation(routeData);

  // 8. Delegate route selection line styling definitions
  const routeLayerStyles = useRouteLayerStyles(selectedRouteIndex, isDark);

  // 9. Delegate Map Event Handlers
  const { onMapLoad: baseOnMapLoad, onMapClick } = useMapEventHandlers({
    mapRef,
    setMapInstance,
    setSelectedRouteIndex: handleSetSelectedRouteIndex
  });

  // 10. Frame bounds and fetch the startup Geo Route (URL-hydrated or Demo Route) once the map finishes loading
  const hasTriggeredStartupRef = useRef(false);

  const onMapLoad = useCallback(() => {
    baseOnMapLoad();
    if (!initialConfig.shouldAutoFetchOnLoad || hasTriggeredStartupRef.current) return;
    hasTriggeredStartupRef.current = true;
    if (origin && destination) {
      fitMapBounds(origin, destination);
      // Leave Now startup fetches are already triggered on mount by useDepartureRefresh
      if (depTimeOption !== 'Leave Now') {
        queueFetchDirections(origin, destination, departureDttm, budget, 0);
      }
    }
  }, [
    baseOnMapLoad,
    initialConfig.shouldAutoFetchOnLoad,
    origin,
    destination,
    depTimeOption,
    departureDttm,
    budget,
    fitMapBounds,
    queueFetchDirections
  ]);

  // 11. One-click Clear All action (resets to Leave Now without re-triggering Demo Mode)
  const handleClearAll = useCallback(() => {
    hasTriggeredStartupRef.current = true;
    initialSelectedRouteRef.current = null;
    shouldSyncUrlRef.current = true;

    clearFetchQueue();
    stopLoading();

    setOrigin(null);
    setDestination(null);
    setOriginLabel('');
    setDestinationLabel('');
    setRouteData(null);
    setRouteMetadata(null);
    setMaxTollCost(200.0);
    setBudget(0);
    setDepTimeOption('Leave Now');
    setDepartureDttm(getCurrentDttm());
    setSelectedRouteIndex(null);
    setFetchError(null);
    setSearchResetKey((prev) => prev + 1);

    if (syncUrlState && typeof window !== 'undefined' && window.location.search !== '') {
      window.history.replaceState(null, '', window.location.pathname);
    }
  }, [clearFetchQueue, stopLoading, syncUrlState]);

  // 12. Sync user trip edits to URL query parameters via history replacement on /navigator
  useUrlStateSync({
    syncUrlState,
    shouldSyncUrlRef,
    origin,
    destination,
    originLabel,
    destinationLabel,
    budget,
    depTimeOption,
    departureDttm,
    selectedRouteIndex
  });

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
    searchResetKey,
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
    setDepTimeOption: handleSetDepTimeOption,
    setSelectedRouteIndex: handleSetSelectedRouteIndex,
    handleOriginResult,
    handleDestinationResult,
    handleDepartureChange: handleUserDepartureChange,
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
