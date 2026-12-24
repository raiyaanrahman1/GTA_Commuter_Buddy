'use client';

import dynamic from 'next/dynamic';
import type mapboxgl from 'mapbox-gl';
import {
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
  originLabel?: string;
  destinationLabel?: string;
  onOriginLabelChange?: (label: string) => void;
  onDestinationLabelChange?: (label: string) => void;
  onOriginResult: (result: [number, number] | null) => void;
  onDestinationResult: (result: [number, number] | null) => void;
  clearCount?: number;
  demoMode?: boolean;
}

export const RouteSearchFields = ({
  accessToken,
  mapInstance,
  originProximity,
  destinationProximity,
  originLabel,
  destinationLabel,
  onOriginLabelChange,
  onDestinationLabelChange,
  onOriginResult,
  onDestinationResult,
  clearCount = 0,
  demoMode = false
}: RouteSearchFieldsProps) => {
  return (
    <>
      <MapSearchInput
        key={`origin-${clearCount}`}
        accessToken={accessToken}
        mapInstance={mapInstance}
        proximity={originProximity}
        placeholder="From: Origin..."
        initialValue={demoMode ? DEMO_ORIGIN_LABEL : undefined}
        value={originLabel}
        onValueChange={onOriginLabelChange}
        onResult={onOriginResult}
      />
      <MapSearchInput
        key={`destination-${clearCount}`}
        accessToken={accessToken}
        mapInstance={mapInstance}
        proximity={destinationProximity}
        placeholder="To: Destination..."
        initialValue={demoMode ? DEMO_DESTINATION_LABEL : undefined}
        value={destinationLabel}
        onValueChange={onDestinationLabelChange}
        onResult={onDestinationResult}
      />
    </>
  );
};