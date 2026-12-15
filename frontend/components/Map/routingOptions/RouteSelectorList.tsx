'use client';

import { formatDuration } from '../utils/routeUtils';
import type { FeatureCollection, Geometry } from 'geojson';


interface RouteSelectorListProps {
  routeData: FeatureCollection<Geometry> | null;
  selectedRouteIndex: number | null;
  setSelectedRouteIndex: (idx: number) => void;
}

export const RouteSelectorList = ({
  routeData,
  selectedRouteIndex,
  setSelectedRouteIndex
}: RouteSelectorListProps) => {
  if (!routeData || !routeData.features || routeData.features.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-col gap-1.5 mt-2 pt-2 border-t border-edge">
      <span className="text-[10px] font-bold uppercase tracking-wider text-ink-muted">
        Available Routes
      </span>
      {routeData.features.map((feature, idx) => {
        const properties = feature.properties;
        if (!properties) return null;

        const isBest = properties.route_type === 'best';
        const isSelected = idx === selectedRouteIndex;
        const tollCost = properties.cost;
        const distanceKm = properties.distance_meters 
          ? (properties.distance_meters / 1000).toFixed(1) 
          : null;

        // TODO: Determine label: "Recommended" for the best route, "Toll Route" if alternative has tolls, otherwise "Alternative Route"
        let routeLabel = 'Alternative Route';
        if (isBest) {
          routeLabel = 'Recommended';
        } else if (tollCost !== undefined && tollCost > 0) {
          routeLabel = 'Toll Route';
        }

        return (
          <div
            key={idx}
            onClick={() => setSelectedRouteIndex(idx)}
            className={`flex justify-between items-center p-2 rounded-lg border text-xs cursor-pointer transition-all duration-150 
              ${
                isSelected
                  ? 'bg-brand-soft border-brand shadow-sm'
                  : 'bg-surface-elevated border-edge hover:border-brand/50'
              }`}
          >
            <div className="flex flex-col">
              <span className={`font-bold ${isSelected ? 'text-brand-text' : 'text-ink'}`}>
                {routeLabel}
              </span>
              {distanceKm && (
                <span className="text-ink-muted text-[10px]">{distanceKm} km</span>
              )}
            </div>
            <div className="text-right flex flex-col">
              <span className="font-bold text-ink">
                {formatDuration(properties.duration || 0)}
              </span>
              <span className={`text-[10px] font-bold ${
                tollCost && tollCost > 0 
                  ? (isBest ? 'text-accent-text' : 'text-amber-600 dark:text-amber-400') 
                  : 'text-ink-muted'
              }`}>
                {tollCost && tollCost > 0 ? `$${(tollCost / 100).toFixed(2)}` : 'No Tolls'}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
};