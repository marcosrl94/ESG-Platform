/**
 * Tipos para el flujo circular del sistema
 * Pitch Lane → Oportunidades → Contrato → Advisory Recurrente → Pitch Lane
 */

export enum OpportunityStage {
    PITCH_LANE = 'Pitch Lane',
    OPPORTUNITY = 'Opportunity',
    CONTRACT = 'Contract',
    ADVISORY = 'Advisory',
    RECURRENT_PITCH = 'Recurrent Pitch'
}

export enum OpportunityStatus {
    DRAFT = 'Draft',
    ACTIVE = 'Active',
    IN_NEGOTIATION = 'In Negotiation',
    CLOSED = 'Closed',
    ONGOING = 'Ongoing',
    ARCHIVED = 'Archived'
}

export interface Company {
    id: string;
    legalName: string;
    tradingName?: string;
    taxId: string;
    country: string;
    sector: string;
    industry?: string;
    
    // Estructura corporativa
    parentCompany?: string; // ID de la matriz si es filial
    subsidiaries?: string[]; // IDs de filiales
    groupStructure?: GroupStructure;
    
    // Información de contacto
    headquarters?: Address;
    contactPersons?: ContactPerson[];
    
    // Onboarding A&S
    onboardingData?: OnboardingData;
    complianceStatus?: ComplianceStatus;
    
    createdAt: string;
    updatedAt: string;
}

export interface GroupStructure {
    parentId?: string;
    level: 'Parent' | 'Subsidiary' | 'Joint Venture';
    ownershipPercentage?: number;
    consolidationMethod?: 'Full' | 'Proportional' | 'Equity';
}

export interface Address {
    street: string;
    city: string;
    state?: string;
    postalCode: string;
    country: string;
}

export interface ContactPerson {
    name: string;
    role: string;
    email: string;
    phone?: string;
    isPrimary: boolean;
}

export interface OnboardingData {
    // Información financiera
    annualRevenue?: number; // en millones
    employees?: number;
    fiscalYearEnd?: string;
    
    // Informes públicos
    publicReports?: PublicReport[];
    
    // Cuestionario A&S
    questionnaireResponses?: QuestionnaireResponse[];
    
    // Documentos facilitados
    providedDocuments?: ProvidedDocument[];
    
    completedAt?: string;
    completedBy?: string;
}

export interface PublicReport {
    id: string;
    type: 'Annual Report' | 'Sustainability Report' | 'ESG Report' | 'Integrated Report' | 'Other';
    year: number;
    url: string;
    language: string;
    framework?: string[]; // GRI, SASB, TCFD, CSRD, etc.
    verified?: boolean;
    verifiedBy?: string;
    lastScraped?: string;
    extractedData?: ExtractedReportData;
}

export interface ExtractedReportData {
    // Datos extraídos automáticamente
    emissions?: {
        scope1?: number;
        scope2?: number;
        scope3?: number;
        unit: string;
    };
    waterUsage?: {
        total?: number;
        recycled?: number;
        unit: string;
    };
    waste?: {
        total?: number;
        recycled?: number;
        hazardous?: number;
        unit: string;
    };
    energy?: {
        total?: number;
        renewable?: number;
        unit: string;
    };
    targets?: {
        netZero?: string; // fecha
        sbti?: boolean;
        other?: string[];
    };
    certifications?: string[];
    risks?: string[];
}

export interface QuestionnaireResponse {
    questionId: string;
    category: string; // 'Environmental' | 'Social' | 'Governance' | 'Financial'
    answer: string | number | boolean | string[];
    confidence: 'High' | 'Medium' | 'Low';
    source?: 'Manual' | 'Public Report' | 'Client Provided';
    sourceUrl?: string;
    answeredAt: string;
    answeredBy?: string;
}

export interface ProvidedDocument {
    id: string;
    name: string;
    type: string;
    url?: string;
    filePath?: string;
    uploadedAt: string;
    uploadedBy?: string;
    extracted?: boolean;
    extractedData?: any;
}

export interface ComplianceStatus {
    aAndSCompliant: boolean;
    lastReview?: string;
    nextReview?: string;
    gaps?: ComplianceGap[];
    notes?: string;
}

export interface ComplianceGap {
    id: string;
    category: string;
    description: string;
    severity: 'Critical' | 'Major' | 'Minor';
    remediationPlan?: string;
    targetDate?: string;
}

export interface Opportunity {
    id: string;
    companyId: string;
    stage: OpportunityStage;
    status: OpportunityStatus;
    
    // Información del deal
    title: string;
    description: string;
    amount?: number;
    currency: string;
    purpose: string;
    
    // Evaluación
    evaluation?: OpportunityEvaluation;
    
    // Timeline
    createdAt: string;
    updatedAt: string;
    closedAt?: string;
    
    // Relaciones
    parentOpportunityId?: string; // Si viene de un pitch lane
    childOpportunities?: string[]; // Oportunidades derivadas
    contractId?: string; // Si se convierte en contrato
    advisoryId?: string; // Si genera advisory
    
    // Metadata
    assignedTo?: string;
    tags?: string[];
    notes?: string[];
}

export interface OpportunityEvaluation {
    // Overlay ESG Granular
    esgOverlay?: ESGOverlay;
    
    // Materialidad
    materialityAssessment?: GranularMaterialityAssessment;
    
    // Recomendación
    recommendation?: OpportunityRecommendation;
    
    // Score
    overallScore?: number;
    confidence?: 'High' | 'Medium' | 'Low';
    
    evaluatedAt: string;
    evaluatedBy?: string;
}

export interface ESGOverlay {
    // Transition Risk - Granular
    transitionRisk: {
        overall: number; // 1-5
        breakdown: {
            policy: number; // Políticas regulatorias
            technology: number; // Disrupción tecnológica
            market: number; // Cambios en demanda
            reputation: number; // Riesgo reputacional
            legal: number; // Litigios climáticos
        };
        sectors?: string[]; // Sectores más expuestos
        geographies?: string[]; // Países más expuestos
        timeline?: string; // Horizonte temporal esperado
    };
    
    // Physical Risk - Granular
    physicalRisk: {
        overall: number; // 1-5
        breakdown: {
            acute: {
                floods: number;
                storms: number;
                wildfires: number;
                heatwaves: number;
            };
            chronic: {
                seaLevel: number;
                temperature: number;
                precipitation: number;
                waterStress: number;
            };
        };
        geographies?: PhysicalRiskGeography[];
        assets?: PhysicalRiskAsset[];
    };
    
    // Natural Capital - Empezando con Agua y Waste
    naturalCapital: {
        overall: number; // 1-5
        water: {
            exposure: number; // 1-5
            stressLevel: number; // 1-5
            consumption?: number; // m3/año
            sources?: WaterSource[];
            risks?: WaterRisk[];
            dependencies?: string[];
            impacts?: string[];
        };
        waste: {
            exposure: number; // 1-5
            generation?: number; // toneladas/año
            types?: WasteType[];
            management?: WasteManagement;
            circularity?: number; // % circular
            risks?: WasteRisk[];
        };
        // Futuro: biodiversidad, suelo, aire, etc.
        biodiversity?: {
            exposure: number;
            impacts?: string[];
            dependencies?: string[];
        };
    };
    
    // Resumen ejecutivo
    summary?: {
        topRisks: string[];
        topOpportunities: string[];
        recommendedActions: string[];
    };
}

export interface PhysicalRiskGeography {
    country: string;
    region?: string;
    riskLevel: number; // 1-5
    riskType: 'Acute' | 'Chronic' | 'Both';
    assets?: string[];
    percentageOfOperations?: number;
}

export interface PhysicalRiskAsset {
    id: string;
    type: string;
    location: string;
    riskLevel: number;
    riskType: 'Acute' | 'Chronic';
    value?: number;
    insured?: boolean;
}

export interface WaterSource {
    type: 'Surface' | 'Groundwater' | 'Municipal' | 'Recycled' | 'Rainwater';
    percentage?: number;
    location?: string;
    quality?: 'High' | 'Medium' | 'Low';
}

export interface WaterRisk {
    type: 'Scarcity' | 'Quality' | 'Regulatory' | 'Reputational' | 'Operational';
    severity: number; // 1-5
    description: string;
    geographies?: string[];
    timeline?: string;
}

export interface WasteType {
    type: string; // 'Hazardous' | 'Non-Hazardous' | 'E-Waste' | 'Plastic' | etc.
    amount?: number;
    unit: string;
    treatment?: string;
    disposal?: string;
}

export interface WasteManagement {
    reductionTarget?: number; // %
    recyclingRate?: number; // %
    circularityInitiatives?: string[];
    certifications?: string[];
}

export interface WasteRisk {
    type: 'Regulatory' | 'Environmental' | 'Reputational' | 'Cost' | 'Operational';
    severity: number; // 1-5
    description: string;
    geographies?: string[];
}

export interface GranularMaterialityAssessment {
    // Top 5 temas materiales por dimensión
    environmental: MaterialTopic[];
    social: MaterialTopic[];
    governance: MaterialTopic[];
    
    // Basado en exposición geográfica
    byGeography: Record<string, MaterialTopic[]>; // país -> temas
    
    // Basado en segmento/sector
    bySegment: Record<string, MaterialTopic[]>; // sector -> temas
    
    // Método de evaluación
    methodology: 'Double Materiality' | 'Impact Materiality' | 'Financial Materiality';
    evaluatedAt: string;
    evaluatedBy?: string;
}

export interface MaterialTopic {
    id: string;
    esrsCode: string;
    name: string;
    dimension: 'Environmental' | 'Social' | 'Governance';
    
    // Scores
    impactScore: number; // 1-5
    financialScore: number; // 1-5
    overallScore: number; // Calculado
    
    // Exposición
    exposure: {
        geographies: string[]; // Países donde es material
        segments: string[]; // Segmentos donde es material
        percentageOfOperations?: number;
    };
    
    // Contexto
    reasoning: string;
    evidence?: string[];
    sources?: string[];
}

export interface OpportunityRecommendation {
    primary: string;
    alternatives?: string[];
    rationale: string;
    productStructure?: string;
    conditions?: string[];
    nextSteps?: string[];
}

export interface Contract {
    id: string;
    opportunityId: string;
    companyId: string;
    
    // Detalles del contrato
    type: 'Green Loan' | 'SLL' | 'Bond' | 'Advisory' | 'Other';
    amount: number;
    currency: string;
    startDate: string;
    endDate?: string;
    status: 'Active' | 'Completed' | 'Terminated';
    
    // Términos
    terms?: ContractTerms;
    
    // Seguimiento
    monitoring?: ContractMonitoring;
    
    createdAt: string;
    updatedAt: string;
}

export interface ContractTerms {
    interestRate?: number;
    margin?: number;
    sustainabilityAdjustment?: number;
    kpis?: KPITerm[];
    useOfProceeds?: string[];
    covenants?: string[];
}

export interface KPITerm {
    id: string;
    name: string;
    baseline: number;
    targets: {
        year: number;
        value: number;
    }[];
    verification?: string;
    adjustment?: number; // % de ajuste de margen
}

export interface ContractMonitoring {
    lastReview?: string;
    nextReview?: string;
    kpiStatus?: Record<string, 'On Track' | 'At Risk' | 'Off Track'>;
    complianceStatus?: 'Compliant' | 'Non-Compliant' | 'Under Review';
    reports?: MonitoringReport[];
}

export interface MonitoringReport {
    id: string;
    period: string;
    type: 'KPI Review' | 'Compliance' | 'Annual';
    status: 'Draft' | 'Submitted' | 'Approved';
    url?: string;
    submittedAt?: string;
}

export interface Advisory {
    id: string;
    contractId?: string;
    opportunityId?: string;
    companyId: string;
    
    type: 'Transition Planning' | 'ESG Strategy' | 'Reporting' | 'Risk Assessment' | 'Other';
    title: string;
    description: string;
    
    status: 'Active' | 'Completed' | 'On Hold';
    
    deliverables?: AdvisoryDeliverable[];
    sessions?: AdvisorySession[];
    
    startDate: string;
    endDate?: string;
    
    createdAt: string;
    updatedAt: string;
}

export interface AdvisoryDeliverable {
    id: string;
    name: string;
    type: string;
    status: 'Pending' | 'In Progress' | 'Completed';
    dueDate?: string;
    completedDate?: string;
    url?: string;
}

export interface AdvisorySession {
    id: string;
    date: string;
    type: 'Meeting' | 'Workshop' | 'Review' | 'Other';
    participants?: string[];
    notes?: string;
    outcomes?: string[];
    nextSteps?: string[];
}
