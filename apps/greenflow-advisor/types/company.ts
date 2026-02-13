/**
 * Tipos extendidos para el perfil maestro de Cliente/Filial
 * Información centralizada de sostenibilidad y exposición por sectores
 */

import { Company, Opportunity, ESGOverlay, GranularMaterialityAssessment } from './circular';
import { ESGRiskProfile, MaterialityAssessment } from './index';

/**
 * Perfil maestro extendido de compañía con toda la información de sostenibilidad
 */
export interface CompanyMasterProfile extends Company {
    // Información financiera consolidada
    financials: CompanyFinancials;
    
    // Perfil ESG consolidado (a nivel de compañía)
    esgProfile: CompanyESGProfile;
    
    // Exposición por sectores (permite múltiples líneas de negocio)
    sectorExposure: SectorExposure[];
    
    // Oportunidades vinculadas
    opportunities: string[]; // IDs de oportunidades
    
    // Contratos activos
    activeContracts: string[]; // IDs de contratos
    
    // Advisory activos
    activeAdvisory: string[]; // IDs de advisory
    
    // Historial completo
    history: CompanyHistoryEntry[];
    
    // Metadata
    lastESGReview?: string;
    nextESGReview?: string;
    riskRating?: 'Low' | 'Medium' | 'High' | 'Very High';
    sustainabilityRating?: 'A+' | 'A' | 'B+' | 'B' | 'C+' | 'C' | 'D';
}

export interface CompanyFinancials {
    annualRevenue: number; // en millones
    employees: number;
    fiscalYearEnd: string;
    currency: string;
    
    // Por filiales (si aplica)
    consolidatedRevenue?: number;
    revenueBySubsidiary?: Record<string, number>;
    
    // Métricas clave
    ebitda?: number;
    netDebt?: number;
    creditRating?: string;
    lastUpdated: string;
}

export interface CompanyESGProfile {
    // Perfil de riesgo consolidado
    riskProfile: ESGRiskProfile;
    
    // Overlay ESG granular (consolidado de todas las oportunidades)
    esgOverlay?: ESGOverlay;
    
    // Materialidad consolidada
    materialityMatrix: MaterialityAssessment[];
    granularMateriality?: GranularMaterialityAssessment;
    
    // Maturity score
    maturityScore?: number;
    maturityLevel?: 'Beginner' | 'Developing' | 'Advanced' | 'Leading';
    
    // Gaps identificados
    identifiedGaps?: ESG Gap[];
    
    // Certificaciones y compromisos
    certifications?: Certification[];
    commitments?: Commitment[];
    
    // Objetivos y targets
    targets?: ESGTarget[];
    
    // Última actualización
    lastUpdated: string;
    lastUpdatedBy?: string;
}

export interface ESG Gap {
    id: string;
    category: 'Environmental' | 'Social' | 'Governance' | 'Risk Management';
    dimension: string; // ej: 'Transition Risk', 'Water Management'
    severity: 'Critical' | 'High' | 'Medium' | 'Low';
    description: string;
    impact: string;
    remediationPlan?: string;
    targetDate?: string;
    status: 'Open' | 'In Progress' | 'Resolved' | 'Deferred';
    identifiedAt: string;
    identifiedBy?: string;
}

export interface Certification {
    id: string;
    name: string;
    type: 'ISO' | 'Industry' | 'Sustainability' | 'Other';
    issuer: string;
    issuedDate: string;
    expiryDate?: string;
    scope: string; // Alcance de la certificación
    status: 'Active' | 'Expired' | 'Pending';
    certificateUrl?: string;
}

export interface Commitment {
    id: string;
    name: string;
    type: 'Net Zero' | 'SBTi' | 'RE100' | 'EP100' | 'Other';
    targetDate?: string;
    baselineYear?: number;
    baselineValue?: number;
    targetValue?: number;
    progress?: number; // %
    status: 'Committed' | 'On Track' | 'At Risk' | 'Achieved';
    verified?: boolean;
    verificationBody?: string;
}

export interface ESGTarget {
    id: string;
    name: string;
    category: 'Emissions' | 'Energy' | 'Water' | 'Waste' | 'Biodiversity' | 'Social' | 'Governance';
    baselineYear: number;
    baselineValue: number;
    targetYear: number;
    targetValue: number;
    unit: string;
    progress?: number; // %
    status: 'On Track' | 'At Risk' | 'Off Track' | 'Achieved';
    lastUpdated: string;
}

/**
 * Exposición por sectores - permite múltiples líneas de negocio
 */
export interface SectorExposure {
    id: string;
    sector: string;
    industry?: string;
    
    // Porcentaje de exposición
    revenuePercentage: number; // % del revenue total
    employeePercentage?: number;
    assetPercentage?: number;
    
    // Geografías donde opera en este sector
    geographies: string[];
    
    // Perfil ESG específico del sector
    sectorESGProfile?: {
        transitionRisk: number;
        physicalRisk: number;
        natureRisk: number;
        socialRisk: number;
        governanceScore: number;
    };
    
    // Materialidad específica del sector
    materialityTopics?: string[]; // IDs de temas materiales
    
    // Oportunidades vinculadas a este sector
    opportunities: string[]; // IDs de oportunidades
    
    // Estado
    status: 'Active' | 'Dormant' | 'Exiting';
    notes?: string;
    
    lastUpdated: string;
}

/**
 * Entrada de historial de la compañía
 */
export interface CompanyHistoryEntry {
    id: string;
    date: string;
    type: 'Opportunity Created' | 'Contract Signed' | 'Advisory Started' | 'ESG Review' | 'Compliance Update' | 'Other';
    title: string;
    description: string;
    relatedId?: string; // ID de oportunidad, contrato, etc.
    relatedType?: 'Opportunity' | 'Contract' | 'Advisory';
    user?: string;
    metadata?: Record<string, any>;
}

/**
 * Vista resumida de oportunidad para mostrar en el perfil del cliente
 */
export interface OpportunitySummary {
    id: string;
    title: string;
    stage: string;
    status: string;
    amount?: number;
    currency: string;
    sector: string;
    createdAt: string;
    updatedAt: string;
    recommendation?: {
        primary: string;
        confidence?: string;
    };
}

/**
 * Estadísticas consolidadas del cliente
 */
export interface CompanyStatistics {
    totalOpportunities: number;
    activeOpportunities: number;
    closedOpportunities: number;
    totalVolume: number;
    activeContracts: number;
    activeAdvisory: number;
    
    // Por sector
    opportunitiesBySector: Record<string, number>;
    volumeBySector: Record<string, number>;
    
    // Por tipo de producto
    opportunitiesByProduct: Record<string, number>;
    
    // Timeline
    firstOpportunityDate?: string;
    lastOpportunityDate?: string;
    averageDealSize?: number;
}
