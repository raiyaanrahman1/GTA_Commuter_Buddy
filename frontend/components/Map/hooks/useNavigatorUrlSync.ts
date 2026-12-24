import { useCallback, useEffect, useEffectEvent } from 'react';
import {
  buildNavigatorUrl,
  resolveTripQuery,
  type ResolvedTripQuery,
  type TripQueryInput
} from '../utils/routeQueryCodec';

interface UseNavigatorUrlSyncOptions {
  enabled: boolean;
  onPopState: (resolved: ResolvedTripQuery) => void;
}

export interface UseNavigatorUrlSyncResult {
  pushTripToHistory: (trip: TripQueryInput) => void;
  pushClearToHistory: () => void;
}

export const useNavigatorUrlSync = ({
  enabled,
  onPopState
}: UseNavigatorUrlSyncOptions): UseNavigatorUrlSyncResult => {
  const pushTripToHistory = useCallback(
    (trip: TripQueryInput) => {
      if (!enabled || typeof window === 'undefined') return;
      const nextUrl = buildNavigatorUrl(trip, window.location.pathname);
      const currentUrl = `${window.location.pathname}${window.location.search}`;
      if (nextUrl !== currentUrl) {
        window.history.pushState(null, '', nextUrl);
      }
    },
    [enabled]
  );

  const pushClearToHistory = useCallback(() => {
    if (!enabled || typeof window === 'undefined') return;
    if (window.location.search !== '') {
      window.history.pushState(null, '', window.location.pathname);
    }
  }, [enabled]);

  const handlePopStateEvent = useEffectEvent(() => {
    const resolved = resolveTripQuery(window.location.search);
    onPopState(resolved);
  });

  useEffect(() => {
    if (!enabled) return;

    const listener = () => {
      handlePopStateEvent();
    };

    window.addEventListener('popstate', listener);
    return () => {
      window.removeEventListener('popstate', listener);
    };
  }, [enabled]);

  return {
    pushTripToHistory,
    pushClearToHistory
  };
};
