import { SectorMaturityModel } from '../types';

export const GENERAL_MATURITY_MODEL: SectorMaturityModel = {
    sectorId: 'General',
    questions: [
        {
            id: 'g_strategy',
            category: 'Strategy',
            text: 'Does the company have a defined Sustainability Strategy aligned with international standards?',
            description: 'Refers to UN SDGs, Paris Agreement, or Science Based Targets (SBTi).',
            weight: 20,
            options: [
                { label: 'No formal strategy', value: 0, triggerGap: 'Lack of strategic ESG alignment' },
                { label: 'Internal policy only', value: 40, triggerGap: 'Strategy not externally validated' },
                { label: 'Public strategy with qualitative goals', value: 70 },
                { label: 'SBTi validated targets (Net Zero)', value: 100 }
            ]
        },
        {
            id: 'g_reporting',
            category: 'Governance',
            text: 'What is the level of non-financial reporting (NFR)?',
            description: 'Aligned with EU CSRD/NFRD or local equivalents.',
            weight: 15,
            options: [
                { label: 'No reporting', value: 0, triggerGap: 'Missing transparency framework' },
                { label: 'Annual CSR report (self-declared)', value: 50 },
                { label: 'GRI/SASB aligned & Audited', value: 100 }
            ]
        },
        {
            id: 's_diversity',
            category: 'Social',
            text: 'Diversity & Inclusion policies implementation',
            description: 'Focus on gender equality (WOE definition) and vulnerable groups.',
            weight: 10,
            options: [
                { label: 'Compliance with minimum legal requirements', value: 20 },
                { label: 'Active policy for >30% women in management', value: 80 },
                { label: 'Certified (e.g., EDGE, Eq. Gender label)', value: 100 }
            ]
        }
    ]
};

export const REAL_ESTATE_MATURITY_MODEL: SectorMaturityModel = {
    sectorId: 'Real Estate',
    questions: [
        {
            id: 're_energy_cert',
            category: 'Environmental',
            text: 'Percentage of portfolio with EPC Rating A or B (or equivalent)?',
            description: 'Based on BBVA Standard 1.5 Acquisition of Efficient Buildings.',
            weight: 30,
            options: [
                { label: '< 10%', value: 10, triggerGap: 'Portfolio requires deep renovation' },
                { label: '10% - 50%', value: 50, triggerGap: 'Moderate efficiency performance' },
                { label: '> 50% or NZEB commitment', value: 100 }
            ]
        },
        {
            id: 're_certification',
            category: 'Environmental',
            text: 'Use of Green Building Certifications (LEED, BREEAM, EDGE)?',
            description: 'Standard 1.3 Construction of New Buildings.',
            weight: 20,
            options: [
                { label: 'None', value: 0 },
                { label: 'Some pilot projects', value: 50 },
                { label: 'Standard practice (Silver/Good+)', value: 100 }
            ]
        },
        {
            id: 're_renovation',
            category: 'Strategy',
            text: 'Decarbonization / Retrofit Plan',
            description: 'Standard 1.4 Renovation. Aiming for >30% PED reduction.',
            weight: 20,
            options: [
                { label: 'No plan', value: 0, triggerGap: 'High transition risk (Stranded Assets)' },
                { label: 'Plan for <30% reduction', value: 50 },
                { label: 'Plan for >30% reduction (Taxonomy aligned)', value: 100 }
            ]
        }
    ]
};

export const AGRI_MATURITY_MODEL: SectorMaturityModel = {
    sectorId: 'Agriculture',
    questions: [
        {
            id: 'ag_organic',
            category: 'Environmental',
            text: 'Adoption of Organic/Regenerative Practices',
            description: 'BBVA Standard 4.1. EU Organic, USDA, Regenerative (ROC).',
            weight: 30,
            options: [
                { label: 'Conventional farming only', value: 20, triggerGap: 'Transition to sustainable farming needed' },
                { label: 'Integrated Pest Management (IPM)', value: 60 },
                { label: 'Certified Organic / Regenerative', value: 100 }
            ]
        },
        {
            id: 'ag_water',
            category: 'Environmental',
            text: 'Water Management Efficiency',
            description: 'BBVA Standard 4.2. Drip irrigation, automation.',
            weight: 25,
            options: [
                { label: 'Flood irrigation / Rainfed', value: 30, triggerGap: 'High water risk exposure' },
                { label: 'Efficient systems (Drip)', value: 80 },
                { label: 'Tech-enabled precision irrigation', value: 100 }
            ]
        },
         {
            id: 'ag_social',
            category: 'Social',
            text: 'Supply Chain Social Compliance',
            description: 'Fairtrade, SMETA, SA8000.',
            weight: 15,
            options: [
                { label: 'No specific audit', value: 0 },
                { label: 'Internal code of conduct', value: 50 },
                { label: 'Third-party social audit (Fairtrade/SMETA)', value: 100 }
            ]
        }
    ]
};

export const ENERGY_MATURITY_MODEL: SectorMaturityModel = {
    sectorId: 'Energy (Renewables)',
    questions: [
        {
            id: 'en_mix',
            category: 'Environmental',
            text: 'Renewable Energy Mix',
            description: 'Percentage of generation from renewable sources (Solar, Wind, Hydro <100gCO2).',
            weight: 40,
            options: [
                { label: '< 20%', value: 20 },
                { label: '20% - 80%', value: 70 },
                { label: '> 80%', value: 100 }
            ]
        },
        {
            id: 'en_biodiv',
            category: 'Environmental',
            text: 'Biodiversity Management in Projects',
            description: 'Avoiding high carbon stock land, EIA assessments.',
            weight: 20,
            options: [
                { label: 'Legal compliance only', value: 40 },
                { label: 'No Net Loss / Net Positive Impact policy', value: 100 }
            ]
        }
    ]
};

// Helper to get the right model based on sector
export const getMaturityModel = (sector: string): SectorMaturityModel => {
    switch (sector) {
        case 'Real Estate': return { 
            sectorId: sector, 
            questions: [...GENERAL_MATURITY_MODEL.questions.slice(0,2), ...REAL_ESTATE_MATURITY_MODEL.questions] 
        };
        case 'Agriculture': return {
            sectorId: sector,
            questions: [...GENERAL_MATURITY_MODEL.questions.slice(0,2), ...AGRI_MATURITY_MODEL.questions]
        };
        case 'Energy (Renewables)': return {
            sectorId: sector,
            questions: [...GENERAL_MATURITY_MODEL.questions.slice(0,2), ...ENERGY_MATURITY_MODEL.questions]
        };
        default: return {
            sectorId: 'General Corporate',
            // Default generic questions for other sectors + 1 specific placeholder
            questions: [
                ...GENERAL_MATURITY_MODEL.questions,
                {
                    id: 'gen_emissions',
                    category: 'Environmental',
                    text: 'Scope 1 & 2 Emission Reduction Targets',
                    weight: 25,
                    options: [
                        { label: 'No targets', value: 0 },
                        { label: 'Targets defined', value: 60 },
                        { label: 'SBTi validated', value: 100 }
                    ]
                }
            ]
        };
    }
};