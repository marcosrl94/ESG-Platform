/**
 * Repositorio de escenarios climáticos por hazard.
 * Primera peinada: EUROCORDEX, CMIP6, WRI, JRC y otras fuentes.
 */

export interface ScenarioFileEntry {
  id: string;
  hazardType: string;
  provider: string;
  /** Ej. EUROCORDEX, CMIP6, WRI Aqueduct */
  source: string;
  /** Escenarios disponibles (RCP/SSP) */
  scenarios: string[];
  /** Resolución típica */
  resolution: string;
  /** Períodos de retorno o horizontes */
  returnPeriods: string[];
  /** Estado: loaded, planned, deprecated */
  status: 'loaded' | 'planned' | 'deprecated';
  /** URL o referencia */
  reference?: string;
  notes?: string;
}

export const SCENARIO_REPOSITORY: ScenarioFileEntry[] = [
  // === FLOOD ===
  {
    id: 'flood-wri',
    hazardType: 'Flood (riverine, pluvial)',
    provider: 'WRI Aqueduct',
    source: 'WRI Aqueduct Floods v2',
    scenarios: ['SSP1-2.6', 'SSP2-4.5', 'SSP5-8.5'],
    resolution: '90m',
    returnPeriods: ['10yr', '25yr', '50yr', '100yr', '500yr'],
    status: 'loaded',
    reference: 'https://www.wri.org/aqueduct',
    notes: 'Riverine + pluvial. Proyecciones hasta 2080. Google Earth Engine.',
  },
  {
    id: 'flood-eurocordex',
    hazardType: 'Flood (riverine, pluvial)',
    provider: 'EUROCORDEX',
    source: 'EURO-CORDEX (CMIP5/6 downscaling)',
    scenarios: ['RCP 4.5', 'RCP 8.5', 'SSP2-4.5', 'SSP5-8.5'],
    resolution: '12km / 0.11°',
    returnPeriods: ['2030', '2050', '2080'],
    status: 'planned',
    reference: 'https://www.euro-cordex.net',
    notes: 'Downscaling regional Europa. Runoff, precipitation extremes.',
  },
  {
    id: 'flood-cmip6',
    hazardType: 'Flood (riverine, pluvial)',
    provider: 'CMIP6',
    source: 'CMIP6 Ensembles (ISIMIP, PCR-GLOBWB)',
    scenarios: ['SSP1-2.6', 'SSP2-4.5', 'SSP3-7.0', 'SSP5-8.5'],
    resolution: '50km global',
    returnPeriods: ['2030', '2050', '2080'],
    status: 'planned',
    notes: 'Forzamiento hidrológico para modelos de inundación.',
  },

  // === COASTAL FLOOD ===
  {
    id: 'coastal-jrc',
    hazardType: 'Coastal Flood / Sea level rise',
    provider: 'JRC LISCOAST',
    source: 'LISCOAST / Coastal hazard',
    scenarios: ['RCP 4.5', 'RCP 8.5'],
    resolution: '1km',
    returnPeriods: ['100yr', '500yr'],
    status: 'loaded',
    notes: 'Inundación costera, subida del nivel del mar.',
  },
  {
    id: 'coastal-eurocordex',
    hazardType: 'Coastal Flood / Sea level rise',
    provider: 'EUROCORDEX',
    source: 'EURO-CORDEX + storm surge',
    scenarios: ['RCP 4.5', 'RCP 8.5'],
    resolution: '12km',
    returnPeriods: ['2030', '2050'],
    status: 'planned',
    notes: 'Eventos extremos costeros, oleaje.',
  },

  // === HEAT STRESS ===
  {
    id: 'heat-copernicus',
    hazardType: 'Heat stress / Extreme temperature',
    provider: 'Copernicus C3S',
    source: 'ERA5-Land / bias-corrected CMIP6',
    scenarios: ['Historical', 'SSP2-4.5', 'SSP5-8.5'],
    resolution: '9km (ERA5)',
    returnPeriods: ['Annual', 'Summer'],
    status: 'loaded',
  },
  {
    id: 'heat-eurocordex',
    hazardType: 'Heat stress / Extreme temperature',
    provider: 'EUROCORDEX',
    source: 'EURO-CORDEX temperature extremes',
    scenarios: ['RCP 4.5', 'RCP 8.5', 'SSP2-4.5', 'SSP5-8.5'],
    resolution: '12km',
    returnPeriods: ['2030', '2050', '2080'],
    status: 'planned',
    notes: 'Tx, Tn, heat waves, WBGT proxy.',
  },
  {
    id: 'heat-cmip6',
    hazardType: 'Heat stress / Extreme temperature',
    provider: 'CMIP6',
    source: 'CMIP6 Global (tas, tasmax, etc.)',
    scenarios: ['SSP1-2.6', 'SSP2-4.5', 'SSP5-8.5'],
    resolution: '100km',
    returnPeriods: ['2030', '2050', '2100'],
    status: 'planned',
  },

  // === DROUGHT / WATER STRESS ===
  {
    id: 'drought-wri',
    hazardType: 'Drought / Water scarcity',
    provider: 'WRI Aqueduct',
    source: 'Aqueduct Water Risk v4',
    scenarios: ['SSP1 (RCP2.6)', 'SSP3 (RCP7.0)', 'SSP5 (RCP8.5)'],
    resolution: '1km',
    returnPeriods: ['2030', '2050', '2080'],
    status: 'loaded',
    notes: '13 indicadores de riesgo hídrico. PCR-GLOBWB2 + CMIP6.',
  },
  {
    id: 'drought-spei',
    hazardType: 'Drought / Water scarcity',
    provider: 'SPEI Global',
    source: 'SPEI / Standardized Precipitation Evapotranspiration Index',
    scenarios: ['CMIP6 Ensemble'],
    resolution: '50km',
    returnPeriods: ['3mo', '6mo', '12mo'],
    status: 'loaded',
  },
  {
    id: 'drought-eurocordex',
    hazardType: 'Drought / Water scarcity',
    provider: 'EUROCORDEX',
    source: 'EURO-CORDEX precipitation / soil moisture',
    scenarios: ['RCP 4.5', 'RCP 8.5'],
    resolution: '12km',
    returnPeriods: ['2030', '2050'],
    status: 'planned',
  },

  // === WILDFIRE ===
  {
    id: 'wildfire-nasa',
    hazardType: 'Wildfire',
    provider: 'NASA FIRMS',
    source: 'Fire Weather Index (FWI)',
    scenarios: ['Historical + trend'],
    resolution: '1km',
    returnPeriods: ['Annual'],
    status: 'loaded',
    notes: 'Índice meteorológico de riesgo de incendio.',
  },
  {
    id: 'wildfire-cmip6',
    hazardType: 'Wildfire',
    provider: 'CMIP6 / JRC',
    source: 'FWI derivado de CMIP6',
    scenarios: ['SSP2-4.5', 'SSP5-8.5'],
    resolution: '25km',
    returnPeriods: ['2030', '2050'],
    status: 'planned',
    notes: 'Proyección de condiciones favorables a incendios.',
  },
];

/** Agrupa por hazard para vista */
export function groupByHazard(entries: ScenarioFileEntry[]): Map<string, ScenarioFileEntry[]> {
  const map = new Map<string, ScenarioFileEntry[]>();
  for (const e of entries) {
    const list = map.get(e.hazardType) ?? [];
    list.push(e);
    map.set(e.hazardType, list);
  }
  return map;
}
