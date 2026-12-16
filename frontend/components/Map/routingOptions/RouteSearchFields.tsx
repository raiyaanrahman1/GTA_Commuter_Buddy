'use client';

import dynamic from 'next/dynamic';
import type mapboxgl from 'mapbox-gl';

const MapSearchInput = dynamic(() => import('../MapSearchInput'), {
  ssr: false,
  loading: () => <div className="h-9 w-full bg-surface-elevated border border-edge rounded-md animate-pulse" />
});

interface RouteSearchFieldsProps {
  accessToken: string;
  mapInstance: mapboxgl.Map | undefined;
  originProximity: [number, number];
  destinationProximity: [number, number];
  originLabel: string;
  destinationLabel: string;
  searchResetKey: number;
  onOriginResult: (result: [number, number] | null, label?: string) => void;
  onDestinationResult: (result: [number, number] | null, label?: string) => void;
}

export const RouteSearchFields = ({
  accessToken,
  mapInstance,
  originProximity,
  destinationProximity,
  originLabel,
  destinationLabel,
  searchResetKey,
  onOriginResult,
  onDestinationResult
}: RouteSearchFieldsProps) => {
  return (
    <>
      <MapSearchInput
        key={`origin-${searchResetKey}`}
        accessToken={accessToken}
        mapInstance={mapInstance}
        proximity={originProximity}
        placeholder="From: Origin..."
        initialValue={originLabel}
        onResult={onOriginResult}
      />
      <MapSearchInput
        key={`destination-${searchResetKey}`}
        accessToken={accessToken}
        mapInstance={mapInstance}
        proximity={destinationProximity}
        placeholder="To: Destination..."
        initialValue={destinationLabel}
        onResult={onDestinationResult}
      />
    </>
  );
};
