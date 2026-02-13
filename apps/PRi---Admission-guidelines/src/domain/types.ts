export interface AssetData {
  companyName: string;
  sector: string;
  location: string;
  assetType: string;
  loanAmount: number;
  currentEbitda: number; // In Millions
  currentDebt: number; // In Millions
  // New: Optional Real Estate specific fields
  propertyValue?: number; // Market Value of the asset
}

export enum RiskLane {
  GREEN = "Green Lane",
  ORANGE = "Orange Lane",
  RED = "Red Lane",
  PENDING = "Pending" // For operations not yet analyzed
}

export interface HazardDetail {
  name: string;
  status: "In-Scope" | "Out-of-Scope";
  justification: string;
  severity: "Low" | "Medium" | "High";
}

export interface EvidenceDocument {
  name: string;
  type: "Report" | "Certificate" | "Plan" | "Data";
  status: "Attached" | "Missing" | "Pending Review";
}

export interface TaxonomyAssessment {
  // NEW: Primary Objective distinction
  environmentalObjective: "Climate Change Mitigation" | "Climate Change Adaptation";
  
  alignmentStatus: "Aligned" | "Not Aligned" | "Partially Aligned";
  activityType: "Adapted Activity" | "Enabling Activity" | "Transitional Activity";
  /** Use of proceeds sujeto al factor de apoyo de infraestructura (ISF): requiere conexión DNSH Evaluator */
  useOfProceedsInfrastructureSupport?: boolean;

  // PILLAR 1: Climate Scenarios
  climateScenarios: {
    scenariosUsed: string[]; // e.g., ["IPCC RCP 4.5", "IPCC RCP 8.5"]
    timeHorizons: string[]; // e.g., ["2030", "2050"]
    dataResolution: string; // e.g., "High Resolution (<10km)"
    justification: string;
  };

  // PILLAR 2: Physical Risk Screening & CRVA
  riskScreening: {
    methodology: string; // fallback por compatibilidad
    methodologyByHazard?: Record<string, string>; // metodología por hazard/riesgo material
    materialRisks: string[]; // Appendix A list
    isProportionate: boolean;
  };

  // PILLAR 3: Adaptation Solutions / Safeguards
  // If Mitigation: These are safeguards to protect the asset.
  // If Adaptation: This is the core purpose of the loan.
  adaptationSolutions: {
    planDescription: string;
    substantiallyReducesRisk: boolean;
    natureBasedSolution: boolean;
    dnshCompliant: boolean;
    // New fields for details
    estimatedCost?: number; // In Millions or k
    implementationTimeline?: string; // e.g. "12 Months"
    insuranceCoverage?: {
        hasCoverage: boolean;
        details: string; // e.g. "Policy covers fire but excludes flood"
        recommendedAction: string; // e.g. "Parametric Insurance required"
    };
  };

  // PILLAR 4: Evidence & Proofs
  evidence: {
    documents: EvidenceDocument[];
    gapAnalysis: string;
  };
}

export interface TransmissionChannel {
  hazard: string; // The origin (must match a HazardDetail name)
  mechanism: string; // The business impact description
  financialImpact: string; // The quantitative result (e.g. "-10% Revenue")
}

export interface FinancingTerms {
  productType: "SLL (Sustainability Linked Loan)" | "Green Loan" | "Transition Loan" | "Standard Loan";
  baseRate: string; // e.g. "Euribor + 2.5%"
  sllDiscount: string; // e.g. "-15 bps"
  maturity: string; // e.g. "7 Years"
  covenants: string[]; // List of specific covenants e.g. "Water usage < 500m3"
  kpis: string[]; // List of KPIs to measure success
}

export interface RiskAnalysisResult {
  riskLane: RiskLane;
  vulnerabilityFactor: string;
  climateThreat: string;
  // Geospatial Data
  geoCoordinates: {
    lat: number;
    lng: number;
  };
  hazards: HazardDetail[];
  
  // EU Taxonomy Integration
  taxonomyAssessment: TaxonomyAssessment;
  
  financialImpact: {
    // Scenario A: Do Nothing (Stressed)
    stressedRevenueDropPercentage: number;
    stressedEbitda: number;
    initialLeverage: number; // Debt / EBITDA
    stressedLeverage: number;
    shadowPdIncrease: string; // e.g., "Low" | "Medium" | "High"
    
    // Real Estate Specifics (Optional)
    initialLtv?: number; // Loan to Value
    stressedAssetValueDrop?: number; // % drop in property value
    stressedLtv?: number; 

    // Scenario B: With Adaptation (Mitigated)
    postAdaptationRevenueDropPercentage: number; // Should be lower than stressed
    postAdaptationEbitda: number; // Should be higher than stressed
    postAdaptationLeverage: number;
    postAdaptationShadowPd: string; // e.g. "Stable" or "Low"
    postAdaptationLtv?: number;

    transmissionChannels: TransmissionChannel[]; 
  };
  technicalAlert: string; // Rich Markdown: Full Credit Risk Memo
  commercialPitch: string; // Rich Markdown: Full Adaptation Term Sheet
  financingProposal: FinancingTerms; // Structured data for the Term Sheet
}

export interface ScenarioPreset {
  id: string;
  label: string;
  data: AssetData;
}

// New Types for Business Logic
export type OperationStatus = 'Pending' | 'In Progress' | 'Evaluated' | 'Approved' | 'Denied';

/** Business line / division for exposure filtering */
export type BusinessLine = 'CIB' | 'Commercial' | 'Retail';

export interface Operation {
  id: string;
  contractId: string;
  clientName: string;
  assetName: string;
  sector: string;
  location: string;
  amount: number;
  status: OperationStatus;
  lastUpdated: string;
  data: AssetData;
  analysis?: RiskAnalysisResult; // Optional, present only if evaluated
  /** Business line for dashboard filtering */
  businessLine?: BusinessLine;
  /** Geo coords for map (fallback when analysis missing) */
  geoCoordinates?: { lat: number; lng: number };
}

/** Exposure proxy by country/region para evaluación de clientes sin activo vinculado */
export interface CountryExposure {
  country: string;
  /** Región opcional para más granularidad (ej. "Andalucía", "California") */
  region?: string;
  /** % de exposición del cliente en ese país/región (0-100) */
  exposurePct: number;
    /** Monto expuesto en M€ (opcional, para ponderar) */
    amountMeur?: number;
}

/** Cliente sin activo vinculado: evaluación por proxy país/región */
export interface Client {
  id: string;
  clientName: string;
  sector: string;
  /** Exposición por país/región. Suma debe ser ~100%. */
  countryExposure: CountryExposure[];
  /** Exposición total en M€ */
  totalExposure: number;
  /** Operaciones vinculadas (si existen) para referencia */
  linkedOperationIds?: string[];
  lastUpdated: string;
}

/** Riesgo ponderado por hazard para un cliente */
export interface ClientHazardWeight {
  hazardId: string;
  hazardLabel: string;
  /** Puntuación ponderada 0-100 */
  weightedScore: number;
  /** Contribución por país (% del score) - usado en modo proxy */
  byCountry: { country: string; score: number; exposurePct: number; contribution: number }[];
  /** Contribución por localización - usado en modo bottom-up */
  byLocation?: { location: string; assetName: string; ead: number; severityScore: number; contribution: number }[];
}

/** Origen del assessment: bottom-up desde ops evaluadas, proxy país/región, o híbrido */
export type ClientAssessmentSource = 'bottom-up' | 'proxy' | 'hybrid';

/** Resultado de evaluación a nivel cliente */
export interface ClientRiskAssessment {
  clientId: string;
  clientName: string;
  hazardWeights: ClientHazardWeight[];
  /** Risk lane sintético (basado en score agregado) */
  syntheticRiskLane: RiskLane;
  /** Score agregado 0-100 */
  overallScore: number;
  /** Origen: bottom-up (ops), proxy, o híbrido */
  source: ClientAssessmentSource;
  /** Detalle de composición bottom-up */
  compositionDetails?: {
    /** Localizaciones evaluadas que contribuyen */
    locations: { location: string; assetName: string; ead: number; riskLane: RiskLane }[];
    /** EAD total evaluado vs EAD total conocido (para detectar brecha) */
    evaluatedEad: number;
    totalEad: number;
    coveragePct: number;
  };
}

/** Historical snapshot of an analysis for audit trail / versioning */
export interface AnalysisVersion {
  id: string;
  operationId: string;
  version: number;
  createdAt: string; // ISO 8601
  assetData: AssetData;
  analysis: RiskAnalysisResult;
  changeReason?: string; // Optional note when re-running analysis
}

// CONFIGURATION TYPES
export interface DatasetConfig {
  id: string;
  hazardType: string;
  provider: string; // e.g. "Copernicus", "WRI Aqueduct", "JRC", "NASA"
  model: string; // e.g. "CMIP6 Ensembles", "ERA5"
  resolution: string; // e.g. "30m", "1km", "25km"
  returnPeriods: string[]; // e.g. ["100yr", "500yr"]
}

export type DataSourceType = 'api' | 'aws' | 'postgis';

export interface DataSourceConnection {
  type: DataSourceType;
  connected: boolean;
  endpoint?: string; // e.g. AWS region URI, PostGIS connection string
}

export interface SystemConfig {
  scenarios: {
    rcp26: boolean;
    rcp45: boolean;
    rcp85: boolean;
    ssp119: boolean;
    ssp245: boolean;
    ssp585: boolean;
  };
  timeHorizons: {
    y2030: boolean;
    y2050: boolean;
    y2100: boolean;
  };
  dataSource: DataSourceConnection;
  datasets: DatasetConfig[];
  thresholds: {
    materiality: number; // % of EBITDA impact to be considered material
    highRiskLtv: number; // LTV % to flag Red Lane
  }
}

// ========== MONITORING & PHYSICAL RISK METRICS ==========

export type UserPerspective = 'Risk' | 'CIB' | 'Commercial' | 'Retail';

/** Anchor variable for screening - used across all hazard screening */
export interface AnchorVariable {
  id: string;
  name: string;
  description: string;
  unit: string;
  defaultValue: number;
  min?: number;
  max?: number;
}

/** Damage function configuration per hazard type */
export interface DamageFunctionConfig {
  hazardId: string;
  formula: string; // e.g. "linear", "log", "threshold"
  params: Record<string, number>;
  exposureVariable: string; // e.g. "EBITDA", "AssetValue"
}

/** Single hazard in the physical risk factors config */
export interface HazardFactorConfig {
  id: string;
  hazardType: string;
  enabled: boolean;
  screeningWeight: number; // 0-1, relative importance for screening
  returnPeriods: string[];
  damageFunctionId?: string;
  downscaleResolutions: string[]; // e.g. ["30m", "1km", "25km"]
}

/** Perspective-specific view on the same georeferenced mesh */
export interface PerspectiveConfig {
  id: UserPerspective;
  label: string;
  description: string;
  hazardWeights: Record<string, number>; // hazardId -> weight
  defaultDownscale: string;
  kpis: string[];
}

/** Master factors file - editable config for climate scope */
export interface PhysicalRiskFactorsConfig {
  version: string;
  lastModified: string;
  anchorVariables: AnchorVariable[];
  hazards: HazardFactorConfig[];
  damageFunctions: DamageFunctionConfig[];
  perspectives: PerspectiveConfig[];
  dataMeshSources: string[]; // e.g. ["WRI Aqueduct", "Copernicus"]
}
