import { useCallback, useEffect } from 'react';
import type { MutableRefObject } from 'react';
import type { FeatureCollection, Geometry } from 'geojson';

interface OptionsDeps {
  origin: [number, number] | null;
  setOrigin: (coords: [number, number] | null) => void;
  setOriginLabel: (label: string) => void;
  destination: [number, number] | null;
  setDestination: (coords: [number, number] | null) => void;
  setDestinationLabel: (label: string) => void;
  budget: number;
  setBudget: (val: number) => void;
  departureDttm: string;
  setDepartureDttm: (dttm: string) => void;
  setSelectedRouteIndex: (idx: number | null) => void;
  pendingSelectedRouteRef: MutableRefObject<number | null>;
  onUserEdit: () => void;
  routeData: FeatureCollection<Geometry> | null;
  fitMapBounds: (start: [number, number], end: [number, number]) => void;
  flyToCoords: (coords: [number, number]) => void;
  queueFetchDirections: (
    start: [number, number],
    end: [number, number],
    depTime: string,
    budVal: number,
    delay: number,
    message?: string | null
  ) => void;
}

export type handleDepartureChangeType = (newDttm: string, delay: number, message?: string | null | undefined) => void;

export const useRouteOptionHandlers = ({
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
  onUserEdit,
  routeData,
  fitMapBounds,
  flyToCoords,
  queueFetchDirections
}: OptionsDeps) => {
  // Synchronize selection state to select the 'best' route by default when data loads,
  // preserving an initial URL-hydrated route index on the first load if valid.
  useEffect(() => {
    if (routeData) {
      const pendingIdx = pendingSelectedRouteRef.current;
      if (pendingIdx !== null) {
        pendingSelectedRouteRef.current = null;
        if (pendingIdx >= 0 && pendingIdx < routeData.features.length) {
          setSelectedRouteIndex(pendingIdx);
          return;
        }
      }
      const bestIdx = routeData.features.findIndex(f => f.properties?.route_type === 'best');
      setSelectedRouteIndex(bestIdx !== -1 ? bestIdx : 0);
    } else {
      setSelectedRouteIndex(null);
    }
  }, [routeData, setSelectedRouteIndex, pendingSelectedRouteRef]);

  const handleOriginResult = useCallback((coords: [number, number] | null, label: string = '') => {
    onUserEdit();
    setOrigin(coords);
    setOriginLabel(coords ? label : '');
    if (coords && destination) {
      fitMapBounds(coords, destination);
      queueFetchDirections(coords, destination, departureDttm, budget, 0);
    } else if (coords) {
      flyToCoords(coords);
    }
  }, [onUserEdit, destination, departureDttm, budget, fitMapBounds, flyToCoords, queueFetchDirections, setOrigin, setOriginLabel]);

  const handleDestinationResult = useCallback((coords: [number, number] | null, label: string = '') => {
    onUserEdit();
    setDestination(coords);
    setDestinationLabel(coords ? label : '');
    if (origin && coords) {
      fitMapBounds(origin, coords);
      queueFetchDirections(origin, coords, departureDttm, budget, 0);
    } else if (coords) {
      flyToCoords(coords);
    }
  }, [onUserEdit, origin, departureDttm, budget, fitMapBounds, flyToCoords, queueFetchDirections, setDestination, setDestinationLabel]);

  const handleDepartureChange: handleDepartureChangeType = useCallback((newDttm, delay, message = null) => {
    setDepartureDttm(newDttm);
    if (origin && destination) {
      queueFetchDirections(origin, destination, newDttm, budget, delay, message);
    }
  }, [origin, destination, budget, queueFetchDirections, setDepartureDttm]);

  const handleBudgetChange = useCallback((newBudget: number) => {
    onUserEdit();
    setBudget(newBudget);
    if (origin && destination) {
      queueFetchDirections(origin, destination, departureDttm, newBudget, 800);
    }
  }, [onUserEdit, origin, destination, departureDttm, queueFetchDirections, setBudget]);

  return {
    handleOriginResult,
    handleDestinationResult,
    handleDepartureChange,
    handleBudgetChange
  };
};