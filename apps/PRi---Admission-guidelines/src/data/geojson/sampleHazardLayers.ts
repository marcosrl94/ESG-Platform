import type { GeoJsonObject } from 'geojson';

/**
 * Generate a simple circular polygon around a point (approximates hazard zone).
 * Used as sample GeoJSON when no real data is available.
 */
function circleToPolygon(lat: number, lng: number, radiusKm: number, points = 32): GeoJsonObject {
  const coords: [number, number][] = [];
  for (let i = 0; i <= points; i++) {
    const angle = (i / points) * 2 * Math.PI;
    const dx = (radiusKm / 111.32) * Math.cos(angle);
    const dy = (radiusKm / (111.32 * Math.cos((lat * Math.PI) / 180))) * Math.sin(angle);
    coords.push([lng + dy, lat + dx]);
  }
  return {
    type: 'Feature',
    properties: { name: 'Hazard Zone' },
    geometry: {
      type: 'Polygon',
      coordinates: [coords],
    },
  };
}

/**
 * Sample GeoJSON layers for demo. In production, fetch from WRI Aqueduct, JRC, etc.
 */
export function getSampleHazardLayers(
  centerLat: number,
  centerLng: number
): Array<{ id: string; name: string; data: GeoJsonObject; color: string }> {
  return [
    {
      id: 'flood',
      name: 'Flood Risk (100yr)',
      data: {
        type: 'FeatureCollection',
        features: [
          circleToPolygon(centerLat, centerLng, 5),
          circleToPolygon(centerLat + 0.02, centerLng - 0.01, 3),
        ],
      },
      color: '#3b82f6',
    },
    {
      id: 'heat',
      name: 'Heat Stress Zone',
      data: {
        type: 'FeatureCollection',
        features: [circleToPolygon(centerLat, centerLng, 8)],
      },
      color: '#ef4444',
    },
    {
      id: 'drought',
      name: 'Water Stress',
      data: {
        type: 'FeatureCollection',
        features: [circleToPolygon(centerLat - 0.01, centerLng + 0.02, 6)],
      },
      color: '#f97316',
    },
  ];
}
