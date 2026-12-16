export interface MapThemeConfig {
  mapStyle: string;
  loadingOverlayColor: string;
  routeSelectedColor: string;
  routeUnselectedColor: string;
}

const DARK_MAP_THEME: MapThemeConfig = {
  mapStyle: 'mapbox://styles/mapbox/dark-v11',
  loadingOverlayColor: '#0b101b',
  routeSelectedColor: '#3b82f6',
  routeUnselectedColor: '#64748b',
};

const LIGHT_MAP_THEME: MapThemeConfig = {
  mapStyle: 'mapbox://styles/mapbox/streets-v12',
  loadingOverlayColor: '#f6f4ef',
  routeSelectedColor: '#1546a0',
  routeUnselectedColor: '#94a3b8',
};

export const getMapTheme = (isDark: boolean): MapThemeConfig => {
  return isDark ? DARK_MAP_THEME : LIGHT_MAP_THEME;
};
