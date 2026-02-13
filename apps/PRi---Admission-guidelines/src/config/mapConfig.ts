/**
 * Configuración unificada de mapas.
 * Carto Voyager: CDN fiable, sin API key.
 * Docs: https://carto.com/help/building-maps/basemap-list/
 */
export const MAP_CONFIG = {
  /** Carto Voyager (labels under) - URL oficial */
  tileUrl: 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager_labels_under/{z}/{x}/{y}.png',
  tileSubdomains: 'abcd',
  tileAttribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
  defaultCenter: [40.4, -3.7] as [number, number],
  defaultZoom: 4,
} as const;
