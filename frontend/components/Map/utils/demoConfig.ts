// Toggle Demo Mode startup behavior (no runtime UI toggle)
export const DEMO_MODE = true;

export const DEMO_ORIGIN_LABEL = 'Hamilton Public Library';
export const DEMO_DESTINATION_LABEL =
  'Markham Public Library - Thornhill Community Centre Branch';

// [longitude, latitude] in Mapbox/GeoJSON order (flipped to [lat, lng] in useRouteFetch)
export const DEMO_ORIGIN_COORDS: [number, number] = [-79.87042282, 43.25923426];
export const DEMO_DESTINATION_COORDS: [number, number] = [-79.40029542, 43.8197574];

// Commute Budget in dollars (converted to 4000 cents in useRouteFetch)
export const DEMO_BUDGET_DOLLARS = 40;
