'use client';

import dynamic from 'next/dynamic';
import type mapboxgl from 'mapbox-gl';
import {
  DEMO_MODE,
  DEMO_ORIGIN_LABEL,
  DEMO_DESTINATION_LABEL
} from '../utils/demoConfig';

const MapSearchInput = dynamic(() => import('../MapSearchInput'), {
  ssr: false,
  loading: () => <div className="h-9 w-full bg-surface-elevated border border-edge rounded-md animate-pulse" />
});

interface RouteSearchFieldsProps {
  accessToken: string;
  mapInstance: mapboxgl.Map | undefined;
  originProximity: [number, number];
  destinationProximity: [number, number];
  onOriginResult: (result: [number, number] | null) => void;
  onDestinationResult: (result: [number, number] | null) => void;
}

export const RouteSearchFields = ({
  accessToken,
  mapInstance,
  originProximity,
  destinationProximity,
  onOriginResult,
  onDestinationResult
}: RouteSearchFieldsProps) => {
  return (
    <>
      <MapSearchInput
        accessToken={accessToken}
        mapInstance={mapInstance}
        proximity={originProximity}
        placeholder="From: Origin..."
        initialValue={DEMO_MODE ? DEMO_ORIGIN_LABEL : undefined}
        onResult={onOriginResult}
      />
      <MapSearchInput
        accessToken={accessToken}
        mapInstance={mapInstance}
        proximity={destinationProximity}
        placeholder="To: Destination..."
        initialValue={DEMO_MODE ? DEMO_DESTINATION_LABEL : undefined}
        onResult={onDestinationResult}
      />
    </>
  );
};