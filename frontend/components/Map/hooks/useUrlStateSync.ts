import { useEffect } from 'react';
import {
  serializeTripQueryParams,
  type DepTimeOption
} from '../utils/urlStateCodec';

interface UrlStateSyncParams {
  syncUrlState: boolean;
  shouldSyncUrlRef: React.RefObject<boolean>;
  origin: [number, number] | null;
  destination: [number, number] | null;
  originLabel: string;
  destinationLabel: string;
  budget: number;
  depTimeOption: string;
  departureDttm: string;
  selectedRouteIndex: number | null;
}

export const useUrlStateSync = ({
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
}: UrlStateSyncParams) => {
  useEffect(() => {
    if (!syncUrlState || !shouldSyncUrlRef.current || typeof window === 'undefined') {
      return;
    }

    const currentUrl = `${window.location.pathname}${window.location.search}`;
    let nextUrl = window.location.pathname;

    if (origin && destination) {
      const normalizedDepTimeOption: DepTimeOption =
        depTimeOption === 'Depart At' ? 'Depart At' : 'Leave Now';
      const params = serializeTripQueryParams({
        origin,
        destination,
        originLabel,
        destinationLabel,
        budget,
        depTimeOption: normalizedDepTimeOption,
        departureDttm,
        selectedRoute: selectedRouteIndex
      });
      const query = params.toString();
      nextUrl = query ? `${window.location.pathname}?${query}` : window.location.pathname;
    }

    if (nextUrl !== currentUrl) {
      window.history.replaceState(null, '', nextUrl);
    }
  }, [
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
  ]);
};
