import { MaterialTopic, MaterialityAssessment, QuestionnaireItem } from '../types';

// ESRS Aligned Topics
export const MATERIAL_TOPICS: Record<string, MaterialTopic> = {
    // Environmental
    'E1': { id: 'E1', esrsCode: 'E1', name: 'Climate Change', description: 'Adaptation & Mitigation, Energy.', dimension: 'Environmental' },
    'E2': { id: 'E2', esrsCode: 'E2', name: 'Pollution', description: 'Air, Water, Soil pollution.', dimension: 'Environmental' },
    'E3': { id: 'E3', esrsCode: 'E3', name: 'Water & Marine Resources', description: 'Water consumption & withdrawal.', dimension: 'Environmental' },
    'E4': { id: 'E4', esrsCode: 'E4', name: 'Biodiversity & Ecosystems', description: 'Direct impact drivers on biodiversity loss.', dimension: 'Environmental' },
    'E5': { id: 'E5', esrsCode: 'E5', name: 'Resource Use & Circular Economy', description: 'Inflows, outflows and waste.', dimension: 'Environmental' },
    
    // Social
    'S1': { id: 'S1', esrsCode: 'S1', name: 'Own Workforce', description: 'Working conditions, equal treatment.', dimension: 'Social' },
    'S2': { id: 'S2', esrsCode: 'S2', name: 'Workers in Value Chain', description: 'Upstream/downstream labor rights.', dimension: 'Social' },
    'S3': { id: 'S3', esrsCode: 'S3', name: 'Affected Communities', description: 'Impact on local communities.', dimension: 'Social' },
    'S4': { id: 'S4', esrsCode: 'S4', name: 'Consumers & End-users', description: 'Product safety and privacy.', dimension: 'Social' },

    // Governance
    'G1': { id: 'G1', esrsCode: 'G1', name: 'Business Conduct', description: 'Corporate culture, anti-bribery, lobbying.', dimension: 'Governance' },
};

// Maps Sector -> Double Materiality Scores (Impact vs Financial)
// Scale 1 (Low) to 5 (Critical)
export const SECTOR_MATERIALITY: Record<string, { topic: string; impact: number; financial: number }[]> = {
    'Energy (Renewables)': [
        { topic: 'E1', impact: 5, financial: 5 }, // Climate Critical
        { topic: 'E4', impact: 4, financial: 3 }, // Biodiversity (Land use)
        { topic: 'S3', impact: 3, financial: 2 }, // Communities (NIMBY)
        { topic: 'G1', impact: 4, financial: 4 }, // Regulation
        { topic: 'E5', impact: 2, financial: 3 }  // Circularity (Panel recycling)
    ],
    'Manufacturing (General)': [
        { topic: 'E5', impact: 5, financial: 4 }, // Circularity Critical
        { topic: 'E1', impact: 4, financial: 5 }, // Energy cost risk
        { topic: 'S1', impact: 4, financial: 3 }, // Safety
        { topic: 'E2', impact: 3, financial: 3 }  // Pollution
    ],
    'Real Estate': [
        { topic: 'E1', impact: 5, financial: 5 }, // Energy Efficiency / Stranded Assets
        { topic: 'E5', impact: 4, financial: 3 }, // Materials
        { topic: 'S4', impact: 3, financial: 3 }, // Well-being of tenants
        { topic: 'E3', impact: 2, financial: 2 }
    ],
    'Agriculture': [
        { topic: 'E3', impact: 5, financial: 5 }, // Water Critical
        { topic: 'E4', impact: 5, financial: 4 }, // Biodiversity / Soil health
        { topic: 'E1', impact: 4, financial: 5 }, // Climate physical risk
        { topic: 'S2', impact: 4, financial: 3 }  // Seasonal workers
    ],
    'Transportation': [
        { topic: 'E1', impact: 5, financial: 5 }, // Emissions
        { topic: 'E2', impact: 4, financial: 3 }, // Pollution (NOx)
        { topic: 'S1', impact: 3, financial: 3 }
    ],
    'Oil & Gas': [
        { topic: 'E1', impact: 5, financial: 5 }, // Transition Risk Critical
        { topic: 'E2', impact: 5, financial: 4 }, // Pollution
        { topic: 'E4', impact: 4, financial: 3 }, // Biodiversity (Drilling)
        { topic: 'G1', impact: 4, financial: 5 }, // Regulatory compliance
        { topic: 'S3', impact: 3, financial: 3 }  // Community impact
    ],
    'Mining': [
        { topic: 'E4', impact: 5, financial: 5 }, // Biodiversity Critical
        { topic: 'E3', impact: 5, financial: 4 }, // Water stress
        { topic: 'E2', impact: 4, financial: 4 }, // Pollution
        { topic: 'S3', impact: 4, financial: 3 }, // Community relations
        { topic: 'S2', impact: 3, financial: 3 }  // Supply chain
    ],
    'Technology': [
        { topic: 'E1', impact: 4, financial: 4 }, // Data center energy
        { topic: 'E5', impact: 4, financial: 3 }, // E-waste
        { topic: 'S4', impact: 4, financial: 4 }, // Data privacy
        { topic: 'G1', impact: 3, financial: 3 }  // Business conduct
    ],
    'Retail': [
        { topic: 'E5', impact: 4, financial: 4 }, // Circular economy
        { topic: 'S2', impact: 5, financial: 4 }, // Supply chain workers
        { topic: 'S4', impact: 3, financial: 3 }, // Consumer safety
        { topic: 'E1', impact: 3, financial: 3 }  // Logistics emissions
    ]
};

// Deep Assessment Questions mapped to ESRS Topics
export const QUESTION_REPOSITORY: QuestionnaireItem[] = [
    // --- E1 Climate Change ---
    {
        id: 'q_e1_targets',
        topicId: 'E1',
        text: 'E1-4: Does the undertaking have GHG emission reduction targets approved by SBTi?',
        weight: 30,
        options: [
            { label: 'Yes, SBTi Net-Zero Standard (1.5°C)', score: 100 },
            { label: 'Yes, Near-term targets (Well below 2°C)', score: 75 },
            { label: 'Self-declared targets (not validated)', score: 40, gapTrigger: { description: 'Lack of externally validated transition plan', linkedStandardId: 'env_renewable_energy' } },
            { label: 'No quantitative targets', score: 0, gapTrigger: { description: 'High Transition Risk exposure', linkedStandardId: 'env_renewable_energy' } }
        ]
    },
    {
        id: 'q_e1_plan',
        topicId: 'E1',
        text: 'E1-1: Is there a funded Transition Plan with CapEx allocated for decarbonization?',
        weight: 30,
        options: [
            { label: 'Yes, fully costed and disclosed', score: 100 },
            { label: 'Plan exists but CapEx not explicitly ring-fenced', score: 50, gapTrigger: { description: 'Unfunded transition plan', linkedStandardId: 'env_energy_efficiency' } },
            { label: 'No formal transition plan', score: 0 }
        ]
    },
    
    // --- E3 Water ---
    {
        id: 'q_e3_stress',
        topicId: 'E3',
        text: 'E3-1: What % of assets are located in areas of High Water Stress?',
        weight: 30,
        options: [
            { label: '0% or Low', score: 100 },
            { label: '< 20% with mitigation plan', score: 60 },
            { label: '> 20% without specific water CapEx', score: 10, gapTrigger: { description: 'Critical operational risk due to water stress', linkedStandardId: 'env_water_treatment' } }
        ]
    },

    // --- E5 Circular Economy ---
    {
        id: 'q_e5_design',
        topicId: 'E5',
        text: 'E5-4: Resource Inflows - What % of material input is renewable or recycled?',
        weight: 25,
        options: [
            { label: '> 50% Circular inflow', score: 100 },
            { label: '10% - 50%', score: 60 },
            { label: '< 10% (Linear model)', score: 20, gapTrigger: { description: 'High exposure to raw material price volatility', linkedStandardId: 'env_circular_prod' } }
        ]
    },

    // --- S1 Own Workforce ---
    {
        id: 'q_s1_gap',
        topicId: 'S1',
        text: 'S1-16: Is there a disclosed Gender Pay Gap analysis and remediation plan?',
        weight: 25,
        options: [
            { label: 'Yes, gap < 5% and public', score: 100 },
            { label: 'Analysis done, gap > 5% but plan in place', score: 60 },
            { label: 'No data available', score: 0, gapTrigger: { description: 'Social Governance Gap (Pay Equity)', linkedStandardId: 'soc_diversity' } }
        ]
    },

    // --- S2 Workers in Value Chain ---
    {
        id: 'q_s2_audit',
        topicId: 'S2',
        text: 'S2-1: Due diligence process for upstream workers (Supply Chain)?',
        weight: 30,
        options: [
            { label: 'Full traceability & Third-party audits (SMETA)', score: 100 },
            { label: 'Tier 1 Supplier Code of Conduct signed', score: 50 },
            { label: 'No specific due diligence', score: 0, gapTrigger: { description: 'Supply Chain Human Rights Risk', linkedStandardId: 'soc_sme_finance' } }
        ]
    },

    // --- G1 Business Conduct ---
    {
        id: 'q_g1_corruption',
        topicId: 'G1',
        text: 'G1-1: Corporate culture and anti-corruption training coverage?',
        weight: 20,
        options: [
            { label: '100% employees + suppliers trained', score: 100 },
            { label: 'Employees only', score: 60 },
            { label: 'Ad-hoc / Policy only', score: 20 }
        ]
    },
    
    // --- E2 Pollution ---
    {
        id: 'q_e2_emissions',
        topicId: 'E2',
        text: 'E2-1: Air emissions (NOx, SOx, PM) reduction targets vs BREF standards?',
        weight: 25,
        options: [
            { label: 'Below BREF standards with abatement technology', score: 100 },
            { label: 'Compliant with BREF standards', score: 60 },
            { label: 'No specific targets or abatement', score: 10, gapTrigger: { description: 'Pollution control infrastructure needed', linkedStandardId: 'env_pollution' } }
        ]
    },
    
    // --- E4 Biodiversity ---
    {
        id: 'q_e4_biodiversity',
        topicId: 'E4',
        text: 'E4-1: Biodiversity impact assessment and No Net Loss commitment?',
        weight: 30,
        options: [
            { label: 'Net Positive Impact policy with monitoring', score: 100 },
            { label: 'No Net Loss commitment', score: 70 },
            { label: 'EIA compliance only', score: 40, gapTrigger: { description: 'Biodiversity management strategy needed', linkedStandardId: 'env_forestry' } },
            { label: 'No assessment', score: 0 }
        ]
    },
    
    // --- S3 Affected Communities ---
    {
        id: 'q_s3_communities',
        topicId: 'S3',
        text: 'S3-1: Community engagement and grievance mechanism?',
        weight: 25,
        options: [
            { label: 'Structured engagement + IFC Performance Standards', score: 100 },
            { label: 'Regular consultation meetings', score: 60 },
            { label: 'Ad-hoc engagement', score: 20, gapTrigger: { description: 'Community relations framework needed', linkedStandardId: 'soc_basic_infra' } }
        ]
    },
    
    // --- E5 Circular Economy (Enhanced) ---
    {
        id: 'q_e5_waste',
        topicId: 'E5',
        text: 'E5-5: Waste reduction and recycling rate targets?',
        weight: 25,
        options: [
            { label: '> 80% recycling rate with circular design', score: 100 },
            { label: '50-80% recycling rate', score: 70 },
            { label: '< 50% recycling, linear model', score: 30, gapTrigger: { description: 'Circular economy transition needed', linkedStandardId: 'env_circular_prod' } }
        ]
    }
];
