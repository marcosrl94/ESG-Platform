/**
 * Criterios de Elegibilidad para Productos KPI-Linked
 * Basado en: Norma de criterios de elegibilidad de soluciones sostenibles 2.0 BBVA
 */

import { ProposedKPI, VerificationRequirement, PricingMechanism } from '../types';
import { ACCEPTED_VERIFIERS } from './bbva_standards';

export interface KPILinkedCriteria {
    // Requisitos según Principios ICMA/LMA
    icmaCompliant: boolean;
    lmaCompliant: boolean;
    
    // KPIs requeridos
    kpiRequirements: {
        minKPIs: number;
        maxKPIs: number;
        materialityRequired: boolean;
        alignmentRequired: ('EU Taxonomy' | 'SDG' | 'SBTi' | 'Paris Agreement')[];
    };
    
    // SPTs (Sustainability Performance Targets)
    sptRequirements: {
        baselineRequired: boolean;
        referenceScenarios: string[]; // e.g., "1.5°C Paris", "IEA Sustainable Development Scenario"
        ambitionLevel: 'High' | 'Medium' | 'Low';
    };
    
    // Mecanismo de penalización
    penaltyMechanism: {
        required: boolean;
        type: 'Coupon Increase' | 'Redemption Price Increase' | 'Margin Adjustment';
        minimumAdjustment: number; // percentage
    };
    
    // Verificación
    verification: {
        preIssuanceRequired: boolean;
        ongoingRequired: boolean;
        frequency: 'Annual' | 'Semi-annual';
        acceptedTiers: ('Tier I' | 'Tier II' | 'Tier III')[];
    };
    
    // Cláusulas contractuales
    contractualRequirements: {
        modificationClause: boolean; // Para eventos que afecten KPIs/SPTs
        declassificationMechanism: boolean;
        disclosureRestrictions: boolean;
    };
}

// Criterios para Bonos KPI-Linked
export const BOND_KPI_CRITERIA: KPILinkedCriteria = {
    icmaCompliant: true,
    lmaCompliant: false,
    kpiRequirements: {
        minKPIs: 1,
        maxKPIs: 5,
        materialityRequired: true,
        alignmentRequired: ['EU Taxonomy', 'SDG', 'SBTi', 'Paris Agreement']
    },
    sptRequirements: {
        baselineRequired: true,
        referenceScenarios: [
            '1.5°C Paris Agreement',
            'IEA Sustainable Development Scenario',
            'Sectoral Decarbonization Approach',
            'Science Based Targets'
        ],
        ambitionLevel: 'High'
    },
    penaltyMechanism: {
        required: true,
        type: 'Coupon Increase',
        minimumAdjustment: 0 // Se define según marco del cliente
    },
    verification: {
        preIssuanceRequired: true,
        ongoingRequired: true,
        frequency: 'Annual',
        acceptedTiers: ['Tier I', 'Tier II', 'Tier III']
    },
    contractualRequirements: {
        modificationClause: true,
        declassificationMechanism: true,
        disclosureRestrictions: true
    }
};

// Criterios para Préstamos KPI-Linked
export const LOAN_KPI_CRITERIA: KPILinkedCriteria = {
    icmaCompliant: false,
    lmaCompliant: true,
    kpiRequirements: {
        minKPIs: 1,
        maxKPIs: 5,
        materialityRequired: true,
        alignmentRequired: ['EU Taxonomy', 'SDG', 'SBTi']
    },
    sptRequirements: {
        baselineRequired: true,
        referenceScenarios: [
            '1.5°C Paris Agreement',
            'IEA Sustainable Development Scenario',
            'Sectoral Decarbonization Approach',
            'Science Based Targets'
        ],
        ambitionLevel: 'High'
    },
    penaltyMechanism: {
        required: true,
        type: 'Margin Adjustment',
        minimumAdjustment: 2 // Mínimo 2% según documento BBVA
    },
    verification: {
        preIssuanceRequired: true, // SPO recomendada
        ongoingRequired: true,
        frequency: 'Annual',
        acceptedTiers: ['Tier I', 'Tier II', 'Tier III']
    },
    contractualRequirements: {
        modificationClause: true,
        declassificationMechanism: true,
        disclosureRestrictions: true
    }
};

// Criterios para Derivados KPI-Linked
export const DERIVATIVE_KPI_CRITERIA: KPILinkedCriteria = {
    icmaCompliant: false,
    lmaCompliant: false,
    kpiRequirements: {
        minKPIs: 1,
        maxKPIs: 3,
        materialityRequired: true,
        alignmentRequired: ['EU Taxonomy', 'SDG']
    },
    sptRequirements: {
        baselineRequired: true,
        referenceScenarios: ['1.5°C Paris Agreement'],
        ambitionLevel: 'Medium'
    },
    penaltyMechanism: {
        required: false,
        type: 'Margin Adjustment',
        minimumAdjustment: 0
    },
    verification: {
        preIssuanceRequired: false,
        ongoingRequired: false,
        frequency: 'Annual',
        acceptedTiers: ['Tier I', 'Tier II']
    },
    contractualRequirements: {
        modificationClause: false,
        declassificationMechanism: false,
        disclosureRestrictions: false
    }
};

// Guía para generar Pricing Mechanism según documento BBVA
export function generatePricingMechanism(
    productType: 'Loan' | 'Bond' | 'Derivative',
    amount: number,
    maturity: number
): PricingMechanism {
    const base = productType === 'Loan' ? LOAN_KPI_CRITERIA : BOND_KPI_CRITERIA;
    
    return {
        baseMargin: 0, // Se calcula según perfil crediticio
        adjustmentType: 'Symmetric', // Recomendado por SLLP
        adjustmentPercentage: base.penaltyMechanism.minimumAdjustment || 2,
        floor: 0, // "Suelo 0" según documento
        observationFrequency: base.verification.frequency === 'Annual' ? 'Annual' : 'Semi-annual',
        triggerConditions: [
            'KPI performance vs SPT',
            'Annual verification report',
            'Compliance with sustainability framework'
        ]
    };
}

// Generar requisitos de verificación según producto y tamaño
export function generateVerificationRequirements(
    productType: 'Loan' | 'Bond' | 'Derivative',
    amount: number,
    clientType: 'Retail' | 'SME' | 'Corporate'
): VerificationRequirement[] {
    const criteria = productType === 'Loan' ? LOAN_KPI_CRITERIA : 
                     productType === 'Bond' ? BOND_KPI_CRITERIA : 
                     DERIVATIVE_KPI_CRITERIA;
    
    const requirements: VerificationRequirement[] = [];
    
    // Pre-issuance SPO recomendada para préstamos
    if (criteria.verification.preIssuanceRequired && productType === 'Loan') {
        const tier = amount > 100 ? 'Tier I' : amount > 50 ? 'Tier II' : 'Tier III';
        requirements.push({
            type: 'SPO',
            tier: tier,
            provider: ACCEPTED_VERIFIERS[tier][0], // Ejemplo
            scope: 'Materiality of KPIs, ambition level of SPTs, alignment with SLLPs',
            timing: 'Pre-issuance'
        });
    }
    
    // Verificación continua anual
    if (criteria.verification.ongoingRequired) {
        requirements.push({
            type: 'Third-party',
            tier: 'Tier II',
            scope: 'Annual KPI observation and SPT compliance',
            timing: 'Annual'
        });
    }
    
    return requirements;
}

// Validar KPIs propuestos contra criterios
export function validateKPIs(
    kpis: ProposedKPI[],
    productType: 'Loan' | 'Bond' | 'Derivative'
): { valid: boolean; errors: string[] } {
    const criteria = productType === 'Loan' ? LOAN_KPI_CRITERIA : 
                     productType === 'Bond' ? BOND_KPI_CRITERIA : 
                     DERIVATIVE_KPI_CRITERIA;
    
    const errors: string[] = [];
    
    // Validar número de KPIs
    if (kpis.length < criteria.kpiRequirements.minKPIs) {
        errors.push(`Mínimo ${criteria.kpiRequirements.minKPIs} KPI(s) requerido(s)`);
    }
    if (kpis.length > criteria.kpiRequirements.maxKPIs) {
        errors.push(`Máximo ${criteria.kpiRequirements.maxKPIs} KPI(s) permitido(s)`);
    }
    
    // Validar materialidad
    if (criteria.kpiRequirements.materialityRequired) {
        const withoutMateriality = kpis.filter(k => !k.materiality);
        if (withoutMateriality.length > 0) {
            errors.push('Todos los KPIs deben tener nivel de materialidad definido');
        }
    }
    
    // Validar alineación
    if (criteria.kpiRequirements.alignmentRequired.length > 0) {
        const withoutAlignment = kpis.filter(k => !k.alignment);
        if (withoutAlignment.length > 0) {
            errors.push(`KPIs deben estar alineados con: ${criteria.kpiRequirements.alignmentRequired.join(', ')}`);
        }
    }
    
    return {
        valid: errors.length === 0,
        errors
    };
}
