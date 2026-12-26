import { useCallback, useEffect, useRef } from 'react';
import type { FeatureCollection, Geometry } from 'geojson';
import { isSameRoute } from '../utils/routeUtils';

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000').replace(/\/+$/, '');

interface FetchDeps {
  setRouteData: (data: FeatureCollection<Geometry> | null) => void;
  setRouteMetadata: (meta: string | null) => void;
  setMaxTollCost: (cost: number) => void;
  setExactMaxTollCost: (costCents: number) => void;
  setBudget: (val: number) => void;
  startLoading: () => void;
  stopLoading: () => void;
  setLoadingMessage: (msg: string | null) => void;
  setFetchError: (error: string | null) => void;
}

export const useRouteFetch = ({
  setRouteData,
  setRouteMetadata,
  setMaxTollCost,
  setExactMaxTollCost,
  setBudget,
  startLoading,
  stopLoading,
  setLoadingMessage,
  setFetchError
}: FetchDeps) => {
  const debounceTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const requestIdRef = useRef(0);
  const pendingRequests = useRef(0);

  const clearFetchQueue = useCallback(() => {
    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current);
      debounceTimeoutRef.current = null;
    }
    requestIdRef.current += 1;
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
  }, []);

  const fetchDirections = useCallback(async (
    start: [number, number],
    end: [number, number],
    depTime: string,
    budVal: number
  ) => {
    const requestId = ++requestIdRef.current;
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      setFetchError(null); // Reset error state prior to fetching
      console.log('Fetching directions from custom backend...');
      const responseBody = JSON.stringify({
        origin: [start[1], start[0]],
        destination: [end[1], end[0]],
        departure_dttm: new Date(depTime).toISOString(),
        budget: budVal * 100.0
      });
      console.log(responseBody);

      const startTime = performance.now();
      const response = await fetch(`${API_BASE_URL}/api/route`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: responseBody,
        signal: controller.signal
      });
      
      // Handle non-200 responses
      if (!response.ok) {
        console.log(response.statusText);
        let errorMessage = `Failed to fetch route (Status: ${response.status})`;
        try {
          const errorData = await response.json();
          if (errorData && errorData.message) {
            errorMessage = errorData.message;
          } else if (errorData && errorData.error) {
            errorMessage = errorData.error;
          } else if (errorData && errorData.detail) {
            errorMessage = errorData.detail;
          }
        } catch {
          // Response body was not JSON
        }
        throw new Error(errorMessage);
      }

      interface ResponseType {
        data: FeatureCollection<Geometry>;
        metadata: string;
        toll_cost: number;
      }
      
      const {
        data,
        metadata,
        toll_cost
      }: ResponseType = await response.json();

      if (requestId !== requestIdRef.current) {
        return;
      }

      const endTime = performance.now();
      const durationInSeconds = (endTime - startTime) / 1000;

      console.log(`Backend fetch took ${durationInSeconds.toFixed(3)} seconds.`);
      console.log('Route data:', data);
      const tollCostDollars = toll_cost / 100;
      const roundedTollCost = Math.ceil(tollCostDollars / 5) * 5.0;

      let filteredData = data;
      if (metadata === 'TollRoute') {
        filteredData = {
          ...data,
          features: data.features.filter(f => ['best', 'potential'].includes(f.properties?.route_type))
        };
      } else {
        setBudget(0);
      }

      const bestFeature = filteredData.features.find(f => f.properties?.route_type === 'best');
      const bestCoords = bestFeature?.geometry.type === 'LineString'
        ? (bestFeature.geometry.coordinates as [number, number][])
        : null;

      if (bestCoords) {
        filteredData = {
          ...filteredData,
          features: filteredData.features.filter(f => {
            const isBest = f.properties?.route_type === 'best';
            if (isBest) return true;

            if (f.geometry.type === 'LineString') {
              const coords = f.geometry.coordinates as [number, number][];
              const sameRoute = isSameRoute(coords, bestCoords);
              console.log(`sameRoute: ${sameRoute}`);
              return !sameRoute;
            }
            return true;
          })
        };
      }

      const enrichedFeatures = filteredData.features.map((f, idx) => ({
        ...f,
        properties: {
          ...f.properties,
          route_index: idx
        }
      }));

      setRouteData({ ...filteredData, features: enrichedFeatures });
      setRouteMetadata(metadata);
      setMaxTollCost(roundedTollCost);
      setExactMaxTollCost(toll_cost);
    } catch (error) {
      if (requestId !== requestIdRef.current || (error instanceof DOMException && error.name === 'AbortError')) {
        return;
      }
      console.error('Backend fetch error:', error);
      const message = error instanceof Error ? error.message : 'An unexpected network error occurred.';
      setFetchError(message);
      setRouteData(null); // Clear stale map route visuals on error
      setRouteMetadata(null);
      setExactMaxTollCost(0);
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }
    }
  }, [setBudget, setRouteData, setRouteMetadata, setMaxTollCost, setExactMaxTollCost, setFetchError]);

  const queueFetchDirections = useCallback((
    start: [number, number],
    end: [number, number],
    depTime: string,
    budVal: number,
    delay: number,
    message: string | null = null,
    onDispatch?: () => void
  ) => {
    clearFetchQueue();
    setFetchError(null);
    setLoadingMessage(message);
    startLoading();

    debounceTimeoutRef.current = setTimeout(async () => {
      onDispatch?.();
      pendingRequests.current += 1;
      await fetchDirections(start, end, depTime, budVal);
      pendingRequests.current -= 1;
      if (pendingRequests.current === 0) {
        stopLoading();
      }
    }, delay);
  }, [fetchDirections, startLoading, stopLoading, clearFetchQueue, setLoadingMessage, setFetchError]);

  useEffect(() => {
    return () => {
      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current);
      }
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  return {
    queueFetchDirections,
    clearFetchQueue
  };
};