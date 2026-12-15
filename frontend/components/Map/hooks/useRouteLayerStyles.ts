import { useMemo } from 'react';
import type { LayerProps } from 'react-map-gl/mapbox';

export const useRouteLayerStyles = (
  selectedRouteIndex: number | null,
  isDark: boolean = true
): LayerProps => {
  const selectedColor = isDark ? '#3b82f6' : '#1546a0';
  const unselectedColor = isDark ? '#64748b' : '#94a3b8';

  return useMemo<LayerProps>(() => ({
    id: 'route-line',
    type: 'line',
    layout: {
      'line-join': 'round',
      'line-cap': 'round',
      'line-sort-key': [
        'case',
        ['==', ['get', 'route_index'], selectedRouteIndex],
        2, // Render selected route on top
        1  // Render others underneath
      ]
    },
    paint: {
      'line-color': [
        'case',
        ['==', ['get', 'route_index'], selectedRouteIndex],
        selectedColor,
        unselectedColor
      ],
      'line-width': [
        'case',
        ['==', ['get', 'route_index'], selectedRouteIndex],
        8, // Selected: Thicker
        5  // Unselected: Thinner
      ],
      'line-opacity': [
        'case',
        ['==', ['get', 'route_index'], selectedRouteIndex],
        1.0,
        0.8
      ]
    }
  }), [selectedRouteIndex, selectedColor, unselectedColor]);
};