import { useCallback, useEffect } from 'react';
import type { FeatureCollection, Geometry } from 'geojson';
import { getCurrentDttm } from '../utils/routeUtils';

export interface DispatchedTripPayload {
  origin: [number, number];
  destination: [number, number];
  budget: number;
  depTimeOption: string;
  departureDttm: string;
}

interface OptionsDeps {
  origin: [number, number] | null;
  setOrigin: (coords: [number, number] | null) => void;
  destination: [number, number] | null;
  setDestination: (coords: [number, number] | null) => void;
  budget: number;
  setBudget: (val: number) => void;
  depTimeOption: string;
  setDepTimeOption: (option: string) => void;
  departureDttm: string;
  setDepartureDttm: (dttm: string) => void;
  setSelectedRouteIndex: (idx: number | null) => void;
  routeData: FeatureCollection<Geometry> | null;
  fitMapBounds: (start: [number, number], end: [number, number]) => void;
  flyToCoords: (coords: [number, number]) => void;
  queueFetchDirections: (
    start: [number, number],
    end: [number, number],
    depTime: string,
    budVal: number,
    delay: number,
    message?: string | null,
    onDispatch?: () => void
  ) => void;
  onTripFetchDispatch?: (payload: DispatchedTripPayload) => void;
  onTripOptionEdit?: () => void;
}

export type handleDepartureChangeType = (
  newDttm: string,
  delay: number,
  message?: string | null | undefined,
  shouldSyncUrl?: boolean
) => void;

export const useRouteOptionHandlers = ({
  origin,
  setOrigin,
  destination,
  setDestination,
  budget,
  setBudget,
  depTimeOption,
  setDepTimeOption,
  departureDttm,
  setDepartureDttm,
  setSelectedRouteIndex,
  routeData,
  fitMapBounds,
  flyToCoords,
  queueFetchDirections,
  onTripFetchDispatch,
  onTripOptionEdit
}: OptionsDeps) => {
  // Synchronize selection state to select the 'best' route by default when data loads
  useEffect(() => {
    if (routeData) {
      const bestIdx = routeData.features.findIndex(f => f.properties?.route_type === 'best');
      setSelectedRouteIndex(bestIdx !== -1 ? bestIdx : 0);
    } else {
      setSelectedRouteIndex(null);
    }
  }, [routeData, setSelectedRouteIndex]);

  const queueUserFetch = useCallback(
    (
      payload: DispatchedTripPayload,
      delay: number,
      message: string | null = null,
      shouldSyncUrl: boolean = true
    ) => {
      const onDispatch =
        shouldSyncUrl && onTripFetchDispatch
          ? () => onTripFetchDispatch(payload)
          : undefined;
      queueFetchDirections(
        payload.origin,
        payload.destination,
        payload.departureDttm,
        payload.budget,
        delay,
        message,
        onDispatch
      );
    },
    [queueFetchDirections, onTripFetchDispatch]
  );

  const handleOriginResult = useCallback((coords: [number, number] | null) => {
    onTripOptionEdit?.();
    setOrigin(coords);
    if (coords && destination) {
      fitMapBounds(coords, destination);
      queueUserFetch({ origin: coords, destination, budget, depTimeOption, departureDttm }, 0);
    } else if (coords) {
      flyToCoords(coords);
    }
  }, [destination, departureDttm, depTimeOption, budget, fitMapBounds, flyToCoords, onTripOptionEdit, queueUserFetch, setOrigin]);

  const handleDestinationResult = useCallback((coords: [number, number] | null) => {
    onTripOptionEdit?.();
    setDestination(coords);
    if (origin && coords) {
      fitMapBounds(origin, coords);
      queueUserFetch({ origin, destination: coords, budget, depTimeOption, departureDttm }, 0);
    } else if (coords) {
      flyToCoords(coords);
    }
  }, [origin, departureDttm, depTimeOption, budget, fitMapBounds, flyToCoords, onTripOptionEdit, queueUserFetch, setDestination]);

  const handleDepartureChange: handleDepartureChangeType = useCallback((
    newDttm,
    delay,
    message = null,
    shouldSyncUrl = true
  ) => {
    if (shouldSyncUrl) {
      onTripOptionEdit?.();
    }
    setDepartureDttm(newDttm);
    if (origin && destination) {
      queueUserFetch(
        { origin, destination, budget, depTimeOption, departureDttm: newDttm },
        delay,
        message,
        shouldSyncUrl
      );
    }
  }, [origin, destination, budget, depTimeOption, onTripOptionEdit, queueUserFetch, setDepartureDttm]);

  const handleDepTimeOptionChange = useCallback((newOption: string) => {
    onTripOptionEdit?.();
    setDepTimeOption(newOption);
    if (newOption === 'Leave Now') {
      const curDttm = getCurrentDttm();
      setDepartureDttm(curDttm);
      if (origin && destination) {
        queueUserFetch(
          { origin, destination, budget, depTimeOption: 'Leave Now', departureDttm: curDttm },
          0,
          'Getting you the latest results...'
        );
      }
    }
  }, [origin, destination, budget, onTripOptionEdit, setDepTimeOption, setDepartureDttm, queueUserFetch]);

  const handleBudgetChange = useCallback((newBudget: number) => {
    onTripOptionEdit?.();
    setBudget(newBudget);
    if (origin && destination) {
      queueUserFetch(
        { origin, destination, budget: newBudget, depTimeOption, departureDttm },
        800
      );
    }
  }, [origin, destination, departureDttm, depTimeOption, onTripOptionEdit, queueUserFetch, setBudget]);

  return {
    handleOriginResult,
    handleDestinationResult,
    handleDepartureChange,
    handleDepTimeOptionChange,
    handleBudgetChange
  };
};