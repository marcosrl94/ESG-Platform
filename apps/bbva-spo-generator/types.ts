export enum ProductType {
  KPI_LINKED = 'KPI-Linked',
  GREEN_LOAN = 'Green Loan',
  SOCIAL_LOAN = 'Social Loan',
  TRANSITION_LOAN = 'Transition Loan'
}

export enum SustainabilityLabel {
  GREEN = 'Green (Dark)',
  AMBER = 'Amber (Transition)',
  SOCIAL = 'Social',
}

export enum AgentType {
  COMPLIANCE = 'Compliance (Equator/TDD)',
  TECHNICAL = 'Technical (BREEAM/LEED)',
  FINANCIAL = 'Financial Materiality'
}

export enum BankSegment {
  CIB = 'CIB',
  ENTERPRISE = 'Enterprise/Commercial',
  RETAIL = 'Retail'
}

export enum DocumentType {
  STRATEGY = 'Corporate Sustainability Strategy',
  TECHNICAL = 'Technical Report (TDD/Eng)',
  LEGAL = 'Legal Framework / Term Sheet',
  CERTIFICATE = 'Certificate (BREEAM/ISO)',
  OTHER = 'Other'
}

export interface SPT {
  year: number;
  value: number;
  ambition: 'No Alineado' | 'Poco Ambicioso' | 'Alineado' | 'Ambicioso' | 'Muy Ambicioso';
  cumulativeReduction?: number; // Absolute or percentage
  cumulativeReductionUnit?: string; // l/kg, %, etc.
}

export interface SPTStrategy {
  actionPlan: string[]; // Detailed actions
  investments?: string; // Planned investments
  technicalMeasures: string[]; // Specific technical measures
  timeline?: string; // Implementation timeline
}

export interface SPTODSContribution {
  ods: number; // SDG number
  target: string; // Specific SDG target (e.g., "6.4", "12.2")
  explanation: string; // How it contributes
}

export interface SPTPeerComparison {
  company: string;
  sector: string;
  commitment: string;
  metric: string;
  baseYear: number;
  targetYear: number;
  targetValue?: string;
}

export interface SPTEvaluation {
  baseline: {
    year: number;
    value: number;
    historicalData?: Array<{ year: number; value: number }>;
  };
  ambition: {
    level: 'No Alineado' | 'Poco Ambicioso' | 'Alineado' | 'Ambicioso' | 'Muy Ambicioso';
    justification: string;
    comparisonWithPeers: string;
    comparisonWithHistory: string;
  };
  strategy: SPTStrategy;
  odsContribution: SPTODSContribution[];
  peerComparison?: SPTPeerComparison[];
  nworldEvaluation: {
    level: 'No Alineado' | 'Poco Ambicioso' | 'Alineado' | 'Ambicioso' | 'Muy Ambicioso';
    justification: string;
    strengths: string[];
    limitations: string[];
  };
}

export interface KPIHistoricalData {
  year: number;
  value: number;
  notes?: string;
}

export interface KPIPeerComparison {
  company: string;
  sector: string;
  commitment: string;
  metric: string;
  baseYear: number;
  targetYear: number;
}

export interface KPIMaterialityAssessment {
  score: number; // 1-5
  sources: string[]; // GRI, SASB, MSCI, etc.
  relevance: 'Muy Baja' | 'Baja' | 'Media' | 'Alta' | 'Muy Alta';
  businessRelevance: string; // Explanation
  sectorAlignment: string; // Explanation
}

export interface DetailedKPI {
  id: string;
  name: string;
  unit: string;
  rationale: string; // Relevance & Materiality justification
  baselineYear: number;
  baselineValue: number;
  spts: SPT[]; // Trajectory targets
  
  // New fields from SPO example
  scope?: string; // Geographic/operational scope
  methodology?: string; // Calculation methodology
  dataSources?: string[]; // Sources of data
  measurementSystems?: string; // Description of measurement systems
  verification?: {
    internal: boolean;
    external: boolean;
    externalProvider?: string;
    scope: 'Limitada' | 'Razonable' | 'Completa';
    linkedToEINF?: boolean;
  };
  historicalData?: KPIHistoricalData[]; // Historical values
  materialityAssessment?: KPIMaterialityAssessment;
  peerComparison?: KPIPeerComparison[];
  nworldEvaluation?: {
    level: 'Muy Baja' | 'Baja' | 'Media' | 'Alta' | 'Muy Alta';
    strengths: string[];
    limitations: string[];
    recommendations: string[];
  };
}

export interface MaterialityPoint {
  topic: string;
  impactScore: number;
  financialScore: number;
}

export interface SPODocument {
  id: string;
  name: string;
  type: DocumentType;
  content: string; // Extracted text
  uploadDate: string;
}

export interface CompanyBrand {
  name: string;
  description: string;
  market: string; // Target market
  positioning: string;
}

export interface CompanyFacility {
  location: string; // City, Country
  type: string; // Production plant, office, etc.
  capacity?: string; // Production capacity
  certifications?: string[];
}

export interface SustainabilityAxis {
  name: string; // e.g., "Eficiencia energética"
  description: string;
  initiatives: string[];
}

export interface CompanyProfile {
  id?: string; // Unique identifier
  name: string;
  description: string; // History, activities
  sector: string;
  subsector?: string; // More specific classification
  industryContext: string; // Context regarding sector challenges
  sustainabilityStrategy: string; // Internal ESG policies, specific measures
  
  // Corporate Structure (from SPO example)
  corporateStructure?: string; // e.g., "Grupo Empresarial HERVAZ"
  history?: string; // Detailed company history
  mergers?: Array<{ year: number; description: string }>;
  acquisitions?: Array<{ year: number; company: string; description: string }>;
  ownership?: string; // Current ownership structure
  brands?: CompanyBrand[]; // Different brands/divisions
  facilities?: CompanyFacility[]; // Production facilities
  
  // Operational Information
  dailyCapacity?: string; // e.g., "800 toneladas diarias"
  distributionChannels?: string[]; // e.g., ["Retail", "HORECA"]
  operationalModel?: string;
  
  // Financial Information
  revenue?: number; // Annual revenue in EUR
  employees?: number;
  headquarters?: string; // Country/City
  establishedYear?: number;
  website?: string;
  
  // ESG Ratings & Certifications
  esgRating?: string; // e.g., "AA", "A+"
  esgProvider?: string; // e.g., "MSCI", "Sustainalytics"
  certifications?: string[]; // e.g., ["ISO 14001", "BREEAM Excellent"]
  carbonNeutral?: boolean;
  netZeroTarget?: number; // Target year
  
  // Sustainability Axes (from SPO example)
  sustainabilityAxes?: SustainabilityAxis[];
  
  // Risk Profile
  riskLevel?: 'Low' | 'Medium' | 'High';
  creditRating?: string; // e.g., "BBB+"
  
  // Additional Metadata
  tags?: string[]; // For search/filtering
  notes?: string; // Internal notes
  createdAt?: string;
  updatedAt?: string;
}

export interface FinancialMechanism {
  type: 'Margin Adjustment' | 'Interest Rate Adjustment' | 'Other';
  adjustmentRange: string; // e.g., "±5 puntos básicos"
  levels: Array<{
    condition: string; // e.g., "Ambos KPIs cumplidos", "½ de los KPIs cumplidos"
    adjustment: string; // e.g., "- 0,05", "+ 0,05"
    description: string; // e.g., "Reducción del interés en 5 puntos básicos"
  }>;
}

export interface DealStructure {
  id?: string; // Unique identifier
  segment: BankSegment;
  productType: ProductType;
  bankingProduct: string;
  sustainabilityLabel: SustainabilityLabel;
  taxonomyAlignment: number;
  greenium: number;
  principles: string[]; // e.g. "SLLP 2023", "LMA Green Loan Principles"
  financialCharacteristics: string; // Margin ratchet details
  sdgs: number[]; // e.g. [9, 12, 13]
  
  // Financial Details
  amount?: number; // Deal amount in EUR
  currency?: string; // Default: EUR
  tenor?: number; // Maturity in years
  interestRate?: number; // Base interest rate
  margin?: number; // Spread in bps
  
  // Financial Mechanism (from SPO example)
  financialMechanism?: FinancialMechanism;
  
  // Dates
  signingDate?: string; // ISO date
  maturityDate?: string; // ISO date
  firstDrawdownDate?: string; // ISO date
  
  // Deal Status
  dealStatus?: 'Pipeline' | 'Signed' | 'Active' | 'Matured' | 'Cancelled';
  dealStage?: string; // e.g., "Term Sheet", "Due Diligence", "Execution"
  dealType?: string; // e.g., "Novación", "Refinanciación", "Nuevo préstamo"
  
  // Relationship Info
  relationshipManager?: string;
  dealTeam?: string[];
  syndicateMembers?: string[]; // Other banks in syndication
  
  // Additional Metadata
  dealCode?: string; // Internal deal code
  tags?: string[];
  notes?: string;
  createdAt?: string;
  updatedAt?: string;
}

// --- NEW TYPES FOR STRUCTURED COMPLIANCE ---

export enum ComplianceStatus {
  ALIGNED = 'Aligned',
  PARTIAL = 'Partial / Watchlist',
  GAP = 'Gap Identified',
  NOT_APPLICABLE = 'N/A'
}

export enum AssessmentScope {
  COMPANY = 'Company Level (Entity)',
  INSTRUMENT = 'Instrument Level (Use of Proceeds)'
}

export interface ComplianceItem {
  id: string;
  standard: string; // e.g., "LMA Principle 1: Use of Proceeds" or "EU Taxonomy: DNSH"
  scope: AssessmentScope;
  status: ComplianceStatus;
  assessment: string; // AI reasoning
  evidenceRef: string; // Citation of which document proves this (e.g. "TDD pg 4")
}

export interface SPOAnalysis {
  lastUpdated: string;
  items: ComplianceItem[];
  executiveSummary: string;
}

export interface MaterialityMatrix {
  items: Array<{
    topic: string;
    environmentalScore: number; // 1-5
    socialScore: number; // 1-5
    governanceScore: number; // 1-5
    overallScore: number; // Calculated
    sources: string[]; // GRI, SASB, MSCI, etc.
  }>;
  sources: string[]; // GRI, Sustainalytics, S&P, SASB, MSCI, ICMA
}

export interface SPOReporting {
  frequency: string; // e.g., "Anual"
  content: string[]; // What will be reported
  methodology: boolean; // Whether methodology will be included
  modifications: string; // How modifications will be communicated
}

export interface SPOVerification {
  internal: boolean;
  external: boolean;
  externalProvider?: string;
  scope: 'Limitada' | 'Razonable' | 'Completa';
  linkedToEINF?: boolean; // Linked to Estado de Información No Financiera
  frequency?: string; // e.g., "Anual"
}

export interface SPOExecutiveSummary {
  overallAlignment: 'Alineado' | 'Parcialmente Alineado' | 'No Alineado';
  kpiSummary: Array<{
    kpiId: string;
    evaluation: 'Muy Baja' | 'Baja' | 'Media' | 'Alta' | 'Muy Alta';
  }>;
  sptSummary: Array<{
    sptId: string;
    evaluation: 'No Alineado' | 'Poco Ambicioso' | 'Alineado' | 'Ambicioso' | 'Muy Ambicioso';
  }>;
}

export interface SPORequest {
  id: string;
  company: CompanyProfile;
  deal: DealStructure;
  
  kpis: DetailedKPI[];
  materiality: MaterialityPoint[];
  materialityMatrix?: MaterialityMatrix; // Detailed materiality analysis
  documents: SPODocument[]; 
  
  // SPT Evaluations (linked to KPIs)
  sptEvaluations?: Map<string, SPTEvaluation>; // Key: KPI ID
  
  // Reporting and Verification
  reporting?: SPOReporting;
  verification?: SPOVerification;
  
  // Generated Content
  analysis?: SPOAnalysis; // Structured AI analysis
  generatedOpinion?: string; // Full SPO text
  executiveSummary?: SPOExecutiveSummary;
  
  // Status
  status: 'Draft' | 'Analyzing' | 'Completed';
  
  // Metadata
  opinionProvider?: string; // e.g., "NWorld", "BBVA"
  issueDate?: string;
  version?: string;
}

export interface AnalysisResult {
  summary: string;
  detectedRisks: string[];
  complianceScore: number;
  financialMaterialityAssessment: string;
}