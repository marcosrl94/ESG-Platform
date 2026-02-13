/**
 * Servicio preparado para conexión con PostGIS.
 * Cargará mallas de daño por hazard desde tablas/raster PostGIS.
 * Endpoints típicos: MVT (pg_tileserv, Martin, etc.) o API propia sobre PostGIS.
 *
 * Cuando se conecte:
 * - Configurar URL base en env (VITE_POSTGIS_API_URL)
 * - Implementar fetch de MVT/GeoJSON por hazard + escenario
 * - Los modelos GRM se cargan como capas raster o vector
 */
import type {
  DamageGridByHazard,
  DamageGridQuery,
  ClimateScenarioConfig,
  HazardType,
} from '../../domain/climateGridTypes';

export interface PostGISClimateConfig {
  /** URL base del API (MVT tileserver o API REST) */
  baseUrl: string;
  /** Escenarios disponibles */
  scenarios: ClimateScenarioConfig[];
  /** Hazards soportados */
  hazards: HazardType[];
}

/** Configuración por defecto - sustituir por env en producción */
const DEFAULT_CONFIG: PostGISClimateConfig = {
  baseUrl: import.meta.env.VITE_POSTGIS_API_URL || '',
  scenarios: [
    { scenarioId: 'rcp45', label: 'RCP 4.5', timeHorizon: '2050', resolution: '1km' },
    { scenarioId: 'rcp85', label: 'RCP 8.5', timeHorizon: '2050', resolution: '1km' },
  ],
  hazards: ['Fluvial Flood', 'Coastal Flood', 'Heat Stress', 'Drought', 'Wildfire'],
};

/**
 * Obtiene la URL de tiles MVT para un hazard y escenario.
 * Formato típico PostGIS: /public.damage_grid_{hazard}_{scenario}/{z}/{x}/{y}.pbf
 */
/** URL plantilla MVT para MapLibre. Ej: .../tiles/fluvial_flood_rcp45_2050/{z}/{x}/{y}.pbf */
export function getDamageGridMvtUrl(
  query: DamageGridQuery,
  config: PostGISClimateConfig = DEFAULT_CONFIG
): string {
  if (!config.baseUrl) return '';
  const slug = `${query.hazard.toLowerCase().replace(/\s+/g, '_')}_${query.scenarioId}_${query.timeHorizon}`;
  return `${config.baseUrl.replace(/\/$/, '')}/rpc/tiles/${slug}/{z}/{x}/{y}.pbf`;
}

/**
 * Fetch de malla de daño - stub para integración PostGIS.
 * Cuando exista backend: GET /api/damage-grid?hazard=...&scenario=...&bbox=...
 */
export async function fetchDamageGrid(
  query: DamageGridQuery,
  config: PostGISClimateConfig = DEFAULT_CONFIG
): Promise<DamageGridByHazard | null> {
  // Sin PostGIS conectado: devolver null (UI mostrará mensaje)
  if (!config.baseUrl) return null;

  try {
    const params = new URLSearchParams({
      hazard: query.hazard,
      scenario: query.scenarioId,
      horizon: query.timeHorizon,
    });
    if (query.bbox) {
      params.set('bbox', `${query.bbox.minX},${query.bbox.minY},${query.bbox.maxX},${query.bbox.maxY}`);
    }
    const res = await fetch(`${config.baseUrl}/api/damage-grid?${params}`);
    if (!res.ok) throw new Error(`PostGIS: ${res.status}`);
    const data = await res.json();
    return data as DamageGridByHazard;
  } catch (e) {
    console.warn('PostGIS fetchDamageGrid:', e);
    return null;
  }
}

/**
 * Lista escenarios disponibles (desde config o API).
 */
export function getAvailableScenarios(config: PostGISClimateConfig = DEFAULT_CONFIG): ClimateScenarioConfig[] {
  return config.scenarios;
}

export function getPostGISConfig(): PostGISClimateConfig {
  return { ...DEFAULT_CONFIG };
}
