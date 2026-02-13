import type { PhysicalRiskFactorsConfig } from '../../domain/types';

export const DEFAULT_PHYSICAL_RISK_FACTORS: PhysicalRiskFactorsConfig = {
  version: '1.0',
  lastModified: new Date().toISOString(),
  anchorVariables: [
    { id: 'mat_threshold', name: 'Materiality Threshold', description: '% EBITDA impact to flag material risk', unit: '%', defaultValue: 5, min: 1, max: 20 },
    { id: 'ltv_red', name: 'Red Lane LTV', description: 'LTV above which asset is Red Lane', unit: '%', defaultValue: 75, min: 50, max: 100 },
    { id: 'return_period', name: 'Design Return Period', description: 'Standard return period for screening', unit: 'yr', defaultValue: 100 },
  ],
  hazards: [
    { id: 'flood', hazardType: 'Fluvial Flood', enabled: true, screeningWeight: 0.25, returnPeriods: ['100yr', '500yr'], downscaleResolutions: ['30m', '90m', '1km'] },
    { id: 'coastal', hazardType: 'Coastal Flood', enabled: true, screeningWeight: 0.2, returnPeriods: ['100yr'], downscaleResolutions: ['1km', '5km'] },
    { id: 'heat', hazardType: 'Heat Stress', enabled: true, screeningWeight: 0.2, returnPeriods: ['Annual'], downscaleResolutions: ['9km', '25km'] },
    { id: 'drought', hazardType: 'Drought', enabled: true, screeningWeight: 0.2, returnPeriods: ['10yr', '50yr'], downscaleResolutions: ['50km', '25km'] },
    { id: 'wildfire', hazardType: 'Wildfire', enabled: true, screeningWeight: 0.15, returnPeriods: ['Annual'], downscaleResolutions: ['1km', '9km'] },
  ],
  damageFunctions: [
    { hazardId: 'flood', formula: 'linear', params: { slope: 0.02, intercept: 0 }, exposureVariable: 'AssetValue' },
    { hazardId: 'coastal', formula: 'threshold', params: { threshold: 0.5, severity: 1.2 }, exposureVariable: 'AssetValue' },
    { hazardId: 'heat', formula: 'log', params: { base: 1.5, scale: 10 }, exposureVariable: 'EBITDA' },
    { hazardId: 'drought', formula: 'linear', params: { slope: 0.015, intercept: 0.01 }, exposureVariable: 'EBITDA' },
    { hazardId: 'wildfire', formula: 'threshold', params: { threshold: 0.3, severity: 1.5 }, exposureVariable: 'AssetValue' },
  ],
  perspectives: [
    { id: 'Risk', label: 'Risk Control', description: 'Audit & compliance view', hazardWeights: { flood: 0.25, coastal: 0.2, heat: 0.2, drought: 0.2, wildfire: 0.15 }, defaultDownscale: '1km', kpis: ['PD Impact', 'LTV Stressed', 'Documentation Gaps'] },
    { id: 'CIB', label: 'Corporate & Investment Banking', description: 'Structured finance, large tickets', hazardWeights: { flood: 0.3, coastal: 0.25, heat: 0.15, drought: 0.2, wildfire: 0.1 }, defaultDownscale: '90m', kpis: ['Facility Rating', 'Covenant Compliance', 'KPI Tracking'] },
    { id: 'Commercial', label: 'Commercial Banking', description: 'Mid-market, portfolio view', hazardWeights: { flood: 0.25, coastal: 0.15, heat: 0.25, drought: 0.25, wildfire: 0.1 }, defaultDownscale: '25km', kpis: ['Portfolio Exposure', 'Sector Concentration', 'NPE Risk'] },
    { id: 'Retail', label: 'Retail / Mortgages', description: 'Consumer, collateral-focused', hazardWeights: { flood: 0.35, coastal: 0.3, heat: 0.1, drought: 0.1, wildfire: 0.15 }, defaultDownscale: '30m', kpis: ['LTV Distribution', 'Geographic Concentration', 'Insurance Coverage'] },
  ],
  dataMeshSources: ['WRI Aqueduct', 'Copernicus C3S', 'JRC LISCOAST', 'SPEI Global', 'NASA FIRMS'],
};
