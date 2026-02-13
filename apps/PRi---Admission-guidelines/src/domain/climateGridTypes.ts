/**
 * Tipos para mallas de daño climático (damage grids).
 * Preparado para integración con PostGIS y modelos GRM.
 * Las mallas se sirven típicamente como MVT, GeoTIFF o GeoJSON desde PostGIS.
 */
export type HazardType = 
  | 'Fluvial Flood'
  | 'Coastal Flood'
  | 'Heat Stress'
  | 'Drought'
  | 'Wildfire'
  | 'Wind'
  | string;

export interface ClimateScenarioConfig {
  /** Ej: RCP 4.5, RCP 8.5, SSP2-4.5 */
  scenarioId: string;
  label: string;
  /** Ej: 2030, 2050, 2080 */
  timeHorizon: string;
  /** Resolución del modelo */
  resolution?: string;
}

/** Rango de daño en una celda de la malla (0-100 o valores monetarios) */
export interface DamageCell {
  x: number;
  y: number;
  /** ID de celda en la grilla */
  cellId: string;
  /** Latitud del centro de celda */
  lat: number;
  /** Longitud del centro de celda */
  lng: number;
  /** Intensidad de daño (0-100) o valor monetario */
  damageValue: number;
  /** AAL, EAD, etc. si aplica */
  metricType?: 'AAL' | 'EAD' | 'DamageRate' | 'Exposure';
  /** Probabilidad anual si aplica */
  probability?: number;
}

/** Malla de daño por hazard - compatible con salida PostGIS/GRM */
export interface DamageGridByHazard {
  hazard: HazardType;
  scenario: ClimateScenarioConfig;
  /** GeoTIFF URL, MVT endpoint, o GeoJSON según backend */
  sourceType: 'MVT' | 'GeoJSON' | 'GeoTIFF';
  /** Endpoint o URL del recurso */
  sourceUrl: string;
  /** Parámetros de estilo para el mapa */
  style: DamageGridStyle;
  /** Celdas pre-agregadas (fallback cuando no hay tiles) */
  cells?: DamageCell[];
  /** Metadatos del modelo GRM */
  modelInfo?: {
    provider: string;
    model: string;
    version?: string;
  };
}

export interface DamageGridStyle {
  /** Rampa de colores: valor bajo -> alto */
  colorRamp: string[];
  /** Valores de clasificación para la rampa */
  classBreaks?: number[];
  /** Opacidad de relleno */
  fillOpacity: number;
  /** Borde */
  strokeColor?: string;
  strokeWidth?: number;
}

/** Filtros para consultar mallas desde PostGIS */
export interface DamageGridQuery {
  hazard: HazardType;
  scenarioId: string;
  timeHorizon: string;
  /** Bbox opcional para clip espacial */
  bbox?: { minX: number; minY: number; maxX: number; maxY: number };
  /** Zoom level para MVT */
  zoom?: number;
}
