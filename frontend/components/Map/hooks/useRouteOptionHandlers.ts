import { useCallback, useEffect } from 'react';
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
  initialSelectedRouteRef: React.RefObject<number | null>;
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
  onUserEdit?: () => void;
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
  initialSelectedRouteRef,
  routeData,
  fitMapBounds,
  flyToCoords,
  queueFetchDirections,
  onUserEdit
}: OptionsDeps) => {
  // Synchronize selection state to select the 'best' route by default when data loads
  useEffect(() => {
    if (routeData) {
      const preservedIdx = initialSelectedRouteRef.current;
      if (
        preservedIdx !== null &&
        preservedIdx >= 0 &&
        preservedIdx < routeData.features.length
      ) {
        initialSelectedRouteRef.current = null;
        setSelectedRouteIndex(preservedIdx);
        return;
      }
      initialSelectedRouteRef.current = null;
      const bestIdx = routeData.features.findIndex(f => f.properties?.route_type === 'best');
      setSelectedRouteIndex(bestIdx !== -1 ? bestIdx : 0);
    } else {
      setSelectedRouteIndex(null);
    }
  }, [routeData, setSelectedRouteIndex, initialSelectedRouteRef]);

  const handleOriginResult = useCallback((coords: [number, number] | null, label?: string) => {
    onUserEdit?.();
    setOrigin(coords);
    setOriginLabel(coords ? (label ?? '') : '');
    if (coords && destination) {
      fitMapBounds(coords, destination);
      queueFetchDirections(coords, destination, departureDttm, budget, 0);
    } else if (coords) {
      flyToCoords(coords);
    }
  }, [destination, departureDttm, budget, fitMapBounds, flyToCoords, queueFetchDirections, setOrigin, setOriginLabel, onUserEdit]);

  const handleDestinationResult = useCallback((coords: [number, number] | null, label?: string) => {
    onUserEdit?.();
    setDestination(coords);
    setDestinationLabel(coords ? (label ?? '') : '');
    if (origin && coords) {
      fitMapBounds(origin, coords);
      queueFetchDirections(origin, coords, departureDttm, budget, 0);
    } else if (coords) {
      flyToCoords(coords);
    }
  }, [origin, departureDttm, budget, fitMapBounds, flyToCoords, queueFetchDirections, setDestination, setDestinationLabel, onUserEdit]);

  const handleDepartureChange: handleDepartureChangeType = useCallback((newDttm, delay, message = null) => {
    setDepartureDttm(newDttm);
    if (origin && destination) {
      queueFetchDirections(origin, destination, newDttm, budget, delay, message);
    }
  }, [origin, destination, budget, queueFetchDirections, setDepartureDttm]);

  const handleBudgetChange = useCallback((newBudget: number) => {
    onUserEdit?.();
    setBudget(newBudget);
    if (origin && destination) {
      queueFetchDirections(origin, destination, departureDttm, newBudget, 800);
    }
  }, [origin, destination, departureDttm, queueFetchDirections, setBudget, onUserEdit]);

  return {
    handleOriginResult,
    handleDestinationResult,
    handleDepartureChange,
    handleBudgetChange
  };
};