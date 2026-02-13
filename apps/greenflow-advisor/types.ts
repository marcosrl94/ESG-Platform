// Domain Models

export enum ClientType {
  RETAIL = 'Retail',
  SME = 'SME',
  CORPORATE = 'Corporate',
}

export enum DealPurpose {
  CAPEX = 'Capex (Specific Project)',
  OPEX = 'Opex (Operational)',
  REFINANCING = 'Refinancing',
  GENERAL_CORPORATE = 'General Corporate Purposes',
}

export enum ProductPreference {
  MAX_SUSTAINABILITY = 'Max Sustainability Impact',
  SIMPLICITY = 'Simplicity & Speed',
  PRICING = 'Best Pricing',
}

export enum RecommendationType {
  GREEN_LOAN = 'Green Loan (UoP)',
  SLL = 'Sustainability Linked Loan (KPI-linked)',
  SOCIAL_LOAN = 'Social Loan (UoP)',
  SUSTAINABILITY_LOAN = 'Sustainability Loan (UoP)',
  SLL_BOND = 'Sustainability-Linked Bond (KPI-linked)',
  SUPPLY_CHAIN_FINANCE = 'Supply Chain Finance (Sustainability-linked)',
  INVESTMENT_PRODUCT = 'Investment Product (Sustainability-promoting)',
  NOT_ELIGIBLE = 'Not Eligible',
  AMBIGUOUS = 'Ambiguous / Needs Review',
}

// --- Materiality & Maturity Types ---

export type MaterialityLevel = 'Critical' | 'High' | 'Medium' | 'Low';

export interface MaterialTopic {
    id: string;
    esrsCode: string; // E.g., E1, S2
    name: string;
    description: string;
    dimension: 'Environmental' | 'Social' | 'Governance';
}

export interface MaterialityAssessment {
    topicId: string;
    level: MaterialityLevel;
    impactScore: number; // 1-5 (Y Axis)
    financialScore: number; // 1-5 (X Axis)
    reasoning: string; 
}

export interface MaturityGap {
    topicId: string;
    gapDescription: string;
    severity: 'Critical' | 'Major' | 'Minor';
    suggestedPurposeCode: string; // Links to BBVA Standard (e.g. RBGR0101)
    suggestedProductType: 'UoP' | 'SLL' | 'Advisory';
}

export interface ESGRiskProfile {
  transitionRisk: number; // 1-5 
  physicalRisk: number;   // 1-5 
  natureRisk: number;     // 1-5 
  socialRisk: number;     // 1-5 
  governanceScore: number; // 1-5 
  
  // New Calculated Fields
  overallMaturityScore?: number;
  maturityScore?: number; // Alias for overallMaturityScore
  materialityMatrix?: MaterialityAssessment[];
  identifiedGaps?: MaturityGap[];
}

export interface CaseInput {
  clientName: string;
  clientType: ClientType;
  sector: string;
  country: string;
  revenue: number; // in millions
  amount: number; // in millions
  purpose: DealPurpose;
  projectDescription: string;
  availableKPIs: string[]; // KPI IDs
  preference: ProductPreference;
  esgProfile: ESGRiskProfile; 
}

export interface ScoreBreakdown {
  uopScore: number;
  sllScore: number;
  uopSignals: string[];
  sllSignals: string[];
  eligibilityGate: boolean;
  gateReason?: string;
}

export interface ProposedKPI {
  id: string;
  name: string;
  unit: string;
  category: string;
  baseline: string;
  sptYear1: string;
  sptYear2: string;
  sptYear3: string;
  materiality?: 'Critical' | 'High' | 'Medium' | 'Low';
  alignment?: 'EU Taxonomy' | 'SDG' | 'SBTi' | 'Other';
  verificationRequired?: boolean;
  verificationTier?: 'Tier I' | 'Tier II' | 'Tier III';
}

export interface Recommendation {
  primary: RecommendationType;
  alternatives: RecommendationType[];
  score: ScoreBreakdown;
  rationale: string;
  suggestedKPIs?: ProposedKPI[]; 
  suggestedUoPCategories?: string[]; 
  confidence: 'High' | 'Medium' | 'Low';
  
  // Enhanced Commercial Outputs
  generatedPitch: string;
  channelingProduct: string; 
  financeablePurposes: string[]; // Descriptions mapped from Gaps
  bbvaStandardsCodes: string[]; // e.g. ["RBGR0101", "RBSO0301"]
  
  // Enhanced BBVA Compliance Fields
  eligibilityCriteria?: EligibilityCriteria;
  verificationRequirements?: VerificationRequirement[];
  pricingMechanism?: PricingMechanism;
  documentationRequirements?: string[];
}

export interface EligibilityCriteria {
  useOfFunds?: boolean;
  kpiLinked?: boolean;
  clientSustainable?: boolean;
  complianceNotes?: string[];
}

export interface VerificationRequirement {
  type: 'SPO' | 'Internal' | 'Third-party';
  tier?: 'Tier I' | 'Tier II' | 'Tier III';
  provider?: string;
  scope: string;
  timing: 'Pre-issuance' | 'Annual' | 'Ongoing';
}

export interface PricingMechanism {
  baseMargin: number;
  adjustmentType: 'Symmetric' | 'Asymmetric' | 'Neutral';
  adjustmentPercentage: number; // e.g., 2% = 2 bps
  floor?: number; // Minimum interest rate
  observationFrequency: 'Annual' | 'Semi-annual' | 'Quarterly';
  triggerConditions: string[];
}

export interface AuditEntry {
  timestamp: string;
  user: string;
  action: string; 
  details: string;
}

export interface Case {
  id: string;
  inputs: CaseInput;
  status: 'Draft' | 'Evaluated' | 'Approved';
  recommendation?: Recommendation;
  auditTrail: AuditEntry[];
  createdAt: string;
  updatedAt: string;
  // Vinculación a Company y Opportunity (para flujo circular)
  companyId?: string; // ID de la compañía/filial
  opportunityId?: string; // ID de la oportunidad si existe
  sector?: string; // Sector específico de esta oportunidad (puede diferir del sector principal de la compañía)
}

export interface StandardCriteria {
    id: string;
    bbvaLabel: string; 
    category: string;
    activity: string;
    thresholds: string[];
    documentation: string[];
    taxonomyAlignment?: string[]; // EU Taxonomy, Mexico, Colombia, etc.
    applicableCountries?: string[];
    productTypes?: ('UoP' | 'SLL' | 'Bond' | 'Supply Chain')[];
    verificationLevel?: 'SPO Required' | 'Internal Validation' | 'Self-certification';
}

export interface QuestionnaireItem {
    id: string;
    topicId: string; // Links to MaterialTopic
    text: string;
    weight: number;
    options: {
        label: string;
        score: number; // 0-100
        gapTrigger?: {
            description: string;
            linkedStandardId?: string; // Links to BBVA_STANDARDS
        }
    }[];
}

// Added missing interfaces

export interface KPI {
  id: string;
  name: string;
  unit: string;
  category: string;
}

export interface MaturityQuestion {
    id: string;
    category: string;
    text: string;
    weight: number;
    options: {
        label: string;
        value: number;
    }[];
}

export interface SectorMaturityModel {
    sectorId: string;
    questions: {
        id: string;
        category: string;
        text: string;
        description?: string;
        weight: number;
        options: {
            label: string;
            value: number;
            triggerGap?: string;
        }[];
    }[];
}