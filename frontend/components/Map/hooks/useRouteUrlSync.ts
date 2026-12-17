import { useCallback, useEffect, useEffectEvent, useRef } from 'react';
import type { RefObject } from 'react';
import { buildNavigatorUrl, parseRouteQuery } from '../utils/routeQueryCodec';
import { getCurrentDttm, getNextDemoDeparture } from '../utils/routeUtils';
import {
  DEMO_BUDGET_DOLLARS,
  DEMO_DESTINATION_COORDS,
  DEMO_DESTINATION_LABEL,
  DEMO_ORIGIN_COORDS,
  DEMO_ORIGIN_LABEL
} from '../utils/demoConfig';
import type { DepTimeOption, ParsedRouteQuery, RouteQueryState } from '../types';

export interface ResolvedTripSnapshot {
  origin: [number, number] | null;
  destination: [number, number] | null;
  originLabel: string;
  destinationLabel: string;
  budget: number;
  depTimeOption: DepTimeOption;
  departureDttm: string;
  selectedRoute: number | null;
}

const DEFAULT_BUDGET = 0;
const DEFAULT_DEP_TIME_OPTION: DepTimeOption = 'Leave Now';

export const resolveTripSnapshot = (
  demoMode: boolean,
  parsedQuery?: ParsedRouteQuery
): ResolvedTripSnapshot => {
  if (parsedQuery?.hasTripParams) {
    return {
      origin: parsedQuery.origin,
      destination: parsedQuery.destination,
      originLabel: parsedQuery.originLabel,
      destinationLabel: parsedQuery.destinationLabel,
      budget: parsedQuery.budget,
      depTimeOption: parsedQuery.depTimeOption,
      departureDttm:
        parsedQuery.depTimeOption === 'Depart At' && parsedQuery.departureDttm
          ? parsedQuery.departureDttm
          : getCurrentDttm(),
      selectedRoute: parsedQuery.selectedRoute
    };
  }

  if (demoMode) {
    return {
      origin: DEMO_ORIGIN_COORDS,
      destination: DEMO_DESTINATION_COORDS,
      originLabel: DEMO_ORIGIN_LABEL,
      destinationLabel: DEMO_DESTINATION_LABEL,
      budget: DEMO_BUDGET_DOLLARS,
      depTimeOption: 'Depart At',
      departureDttm: getNextDemoDeparture(),
      selectedRoute: null
    };
  }

  return {
    origin: null,
    destination: null,
    originLabel: '',
    destinationLabel: '',
    budget: DEFAULT_BUDGET,
    depTimeOption: DEFAULT_DEP_TIME_OPTION,
    departureDttm: getCurrentDttm(),
    selectedRoute: null
  };
};

export interface UseRouteUrlSyncParams {
  enabled: boolean;
  initialLabels: {
    origin: string;
    destination: string;
  };
  tripState: {
    origin: [number, number] | null;
    destination: [number, number] | null;
    budget: number;
    depTimeOption: DepTimeOption;
    departureDttm: string;
  };
  refs: {
    originLabelRef: RefObject<string>;
    destinationLabelRef: RefObject<string>;
    pendingSelectedRouteRef: RefObject<number | null>;
  };
  handlers: {
    handleOriginResult: (coords: [number, number] | null) => void;
    handleDestinationResult: (coords: [number, number] | null) => void;
    handleDepartureChange: (newDttm: string, delay: number, message?: string | null) => void;
    handleBudgetChange: (newBudget: number) => void;
    setDepTimeOption: (option: DepTimeOption) => void;
    setSelectedRouteIndex: (idx: number | null) => void;
  };
  onPopStateSnapshot: (target: ResolvedTripSnapshot) => void;
}

export interface UseRouteUrlSyncReturn {
  commitOriginResult: (coords: [number, number] | null) => void;
  commitDestinationResult: (coords: [number, number] | null) => void;
  commitDepartureChange: (newDttm: string, delay: number, message?: string | null) => void;
  commitBudgetChange: (newBudget: number) => void;
  commitDepTimeOption: (option: string) => void;
  commitSelectedRouteIndex: (idx: number | null) => void;
  pushClearedUrl: () => void;
}

export const useRouteUrlSync = ({
  enabled,
  initialLabels,
  tripState,
  refs,
  handlers,
  onPopStateSnapshot
}: UseRouteUrlSyncParams): UseRouteUrlSyncReturn => {
  const { origin, destination, budget, depTimeOption, departureDttm } = tripState;
  const { originLabelRef, destinationLabelRef, pendingSelectedRouteRef } = refs;
  const {
    handleOriginResult,
    handleDestinationResult,
    handleDepartureChange,
    handleBudgetChange,
    setDepTimeOption,
    setSelectedRouteIndex
  } = handlers;

  // Committed labels only update on confirmed selection, clear, or URL hydration/popstate
  const committedOriginLabelRef = useRef<string>(initialLabels.origin);
  const committedDestinationLabelRef = useRef<string>(initialLabels.destination);

  const pushRouteUrl = useCallback(
    (state: Omit<RouteQueryState, 'demo'>) => {
      if (!enabled || typeof window === 'undefined') return;

      const nextUrl = buildNavigatorUrl(
        { ...state, demo: false },
        window.location.pathname
      );
      const currentUrl = `${window.location.pathname}${window.location.search}`;
      if (nextUrl !== currentUrl) {
        window.history.pushState(null, '', nextUrl);
      }
    },
    [enabled]
  );

  const pushCommittedUrl = useCallback(
    (overrides: Partial<Omit<RouteQueryState, 'demo'>>) => {
      pushRouteUrl({
        origin,
        destination,
        originLabel: committedOriginLabelRef.current,
        destinationLabel: committedDestinationLabelRef.current,
        budget,
        depTimeOption,
        departureDttm,
        selectedRoute: null,
        ...overrides
      });
    },
    [pushRouteUrl, origin, destination, budget, depTimeOption, departureDttm]
  );

  const pushClearedUrl = useCallback(() => {
    committedOriginLabelRef.current = '';
    committedDestinationLabelRef.current = '';

    if (!enabled || typeof window === 'undefined') return;

    if (window.location.search !== '') {
      window.history.pushState(null, '', window.location.pathname);
    }
  }, [enabled]);

  const handlePopStateEvent = useEffectEvent(() => {
    if (typeof window === 'undefined') return;

    const parsed = parseRouteQuery(window.location.search);
    const target = resolveTripSnapshot(!parsed.hasTripParams && parsed.demo, parsed);

    committedOriginLabelRef.current = target.originLabel;
    committedDestinationLabelRef.current = target.destinationLabel;
    onPopStateSnapshot(target);
  });

  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return;

    const listener = () => {
      handlePopStateEvent();
    };

    window.addEventListener('popstate', listener);
    return () => {
      window.removeEventListener('popstate', listener);
    };
  }, [enabled]);

  // Confirmed user edit handlers that commit changes and push them to URL history
  const commitOriginResult = useCallback(
    (coords: [number, number] | null) => {
      pendingSelectedRouteRef.current = null;
      committedOriginLabelRef.current = coords ? originLabelRef.current : '';
      handleOriginResult(coords);
      pushCommittedUrl({ origin: coords });
    },
    [pendingSelectedRouteRef, originLabelRef, handleOriginResult, pushCommittedUrl]
  );

  const commitDestinationResult = useCallback(
    (coords: [number, number] | null) => {
      pendingSelectedRouteRef.current = null;
      committedDestinationLabelRef.current = coords ? destinationLabelRef.current : '';
      handleDestinationResult(coords);
      pushCommittedUrl({ destination: coords });
    },
    [pendingSelectedRouteRef, destinationLabelRef, handleDestinationResult, pushCommittedUrl]
  );

  const commitDepartureChange = useCallback(
    (newDttm: string, delay: number, message: string | null = null) => {
      pendingSelectedRouteRef.current = null;
      handleDepartureChange(newDttm, delay, message);
      pushCommittedUrl({ departureDttm: newDttm });
    },
    [pendingSelectedRouteRef, handleDepartureChange, pushCommittedUrl]
  );

  const commitBudgetChange = useCallback(
    (newBudget: number) => {
      pendingSelectedRouteRef.current = null;
      handleBudgetChange(newBudget);
      pushCommittedUrl({ budget: newBudget });
    },
    [pendingSelectedRouteRef, handleBudgetChange, pushCommittedUrl]
  );

  const commitDepTimeOption = useCallback(
    (option: string) => {
      const normalizedOption: DepTimeOption = option === 'Depart At' ? 'Depart At' : 'Leave Now';
      pendingSelectedRouteRef.current = null;
      setDepTimeOption(normalizedOption);
      pushCommittedUrl({
        depTimeOption: normalizedOption,
        departureDttm: normalizedOption === 'Depart At' ? departureDttm : null
      });
    },
    [pendingSelectedRouteRef, setDepTimeOption, pushCommittedUrl, departureDttm]
  );

  const commitSelectedRouteIndex = useCallback(
    (idx: number | null) => {
      setSelectedRouteIndex(idx);
      pushCommittedUrl({ selectedRoute: idx });
    },
    [setSelectedRouteIndex, pushCommittedUrl]
  );

  return {
    commitOriginResult,
    commitDestinationResult,
    commitDepartureChange,
    commitBudgetChange,
    commitDepTimeOption,
    commitSelectedRouteIndex,
    pushClearedUrl
  };
};
