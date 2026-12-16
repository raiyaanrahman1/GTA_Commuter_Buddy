'use client';

import { useCallback, useState } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import MapDisplay from '@/components/Map/MapDisplay';
import {
  DEMO_BUDGET_DOLLARS,
  DEMO_DESTINATION_COORDS,
  DEMO_DESTINATION_LABEL,
  DEMO_ORIGIN_COORDS,
  DEMO_ORIGIN_LABEL
} from '@/components/Map/utils/demoConfig';
import { getNextDemoDeparture } from '@/components/Map/utils/routeUtils';
import {
  parseRouteUrlState,
  serializeRouteUrlState,
  type TripUrlState
} from '@/components/Map/utils/routeUrlState';

export default function NavigatorMap() {
  const searchParams = useSearchParams();
  const pathname = usePathname();

  const [initialParsed] = useState(() =>
    parseRouteUrlState(searchParams, {
      origin: DEMO_ORIGIN_COORDS,
      destination: DEMO_DESTINATION_COORDS,
      originLabel: DEMO_ORIGIN_LABEL,
      destinationLabel: DEMO_DESTINATION_LABEL,
      budget: DEMO_BUDGET_DOLLARS,
      depTimeOption: 'Depart At',
      departureDttm: getNextDemoDeparture(),
      selectedRoute: null
    })
  );

  const handleTripStateChange = useCallback(
    (nextState: TripUrlState | null) => {
      if (typeof window === 'undefined') return;

      if (!nextState) {
        window.history.replaceState(null, '', pathname);
        return;
      }

      const query = serializeRouteUrlState(nextState);
      const nextUrl = query ? `${pathname}?${query}` : pathname;
      window.history.replaceState(null, '', nextUrl);
    },
    [pathname]
  );

  return (
    <MapDisplay
      demoMode={initialParsed.isDemo}
      initialState={initialParsed.isDemo ? undefined : initialParsed.state}
      onTripStateChange={handleTripStateChange}
    />
  );
}
