/**
 * Materialidad Granular por País y Segmento
 * Top 5 temas materiales por exposición geográfica y sectorial
 */

import { MaterialTopic } from '../types';

export interface CountryMaterialityProfile {
    country: string;
    region?: string;
    top5Environmental: string[]; // ESRS codes
    top5Social: string[]; // ESRS codes
    top5Governance: string[]; // ESRS codes
    keyDrivers: {
        environmental: string[];
        social: string[];
        governance: string[];
    };
    regulatoryContext?: string[];
}

export interface SectorMaterialityProfile {
    sector: string;
    top5Environmental: string[]; // ESRS codes
    top5Social: string[]; // ESRS codes
    top5Governance: string[]; // ESRS codes
    keyDrivers: {
        environmental: string[];
        social: string[];
        governance: string[];
    };
    specificRisks?: string[];
}

// Materialidad por País (Top 5)
export const COUNTRY_MATERIALITY: Record<string, CountryMaterialityProfile> = {
    'Spain': {
        country: 'Spain',
        region: 'EU',
        top5Environmental: ['E1', 'E3', 'E5', 'E4', 'E2'], // Climate, Water, Circular, Biodiversity, Pollution
        top5Social: ['S1', 'S3', 'S4', 'S2', 'S3'], // Workforce, Communities, Consumers, Value Chain
        top5Governance: ['G1', 'G1', 'G1', 'G1', 'G1'], // Business Conduct
        keyDrivers: {
            environmental: [
                'CSRD compliance (2024)',
                'EU Taxonomy alignment',
                'Water stress in Mediterranean regions',
                'Energy transition targets',
                'Circular economy regulations'
            ],
            social: [
                'Labor market reforms',
                'Rural depopulation ("Empty Spain")',
                'Aging workforce',
                'Digital inclusion',
                'Affordable housing'
            ],
            governance: [
                'Anti-corruption framework',
                'Corporate governance codes',
                'Transparency requirements',
                'Stakeholder engagement'
            ]
        },
        regulatoryContext: ['CSRD', 'EU Taxonomy', 'SFDR', 'Spanish NFRD']
    },
    'Mexico': {
        country: 'Mexico',
        region: 'LATAM',
        top5Environmental: ['E1', 'E3', 'E4', 'E2', 'E5'],
        top5Social: ['S2', 'S3', 'S1', 'S4', 'S2'],
        top5Governance: ['G1', 'G1', 'G1', 'G1', 'G1'],
        keyDrivers: {
            environmental: [
                'Water scarcity (high stress regions)',
                'Deforestation and biodiversity loss',
                'Air pollution in urban areas',
                'Energy transition (renewables)',
                'Waste management'
            ],
            social: [
                'Supply chain labor rights',
                'Indigenous communities',
                'Income inequality',
                'Access to basic services',
                'Gender equality'
            ],
            governance: [
                'Anti-corruption (Ley 3de3)',
                'Transparency and accountability',
                'Business ethics'
            ]
        }
    },
    'Colombia': {
        country: 'Colombia',
        region: 'LATAM',
        top5Environmental: ['E4', 'E3', 'E1', 'E5', 'E2'],
        top5Social: ['S3', 'S2', 'S1', 'S4', 'S3'],
        top5Governance: ['G1', 'G1', 'G1', 'G1', 'G1'],
        keyDrivers: {
            environmental: [
                'Biodiversity conservation (megadiverse)',
                'Water resources management',
                'Deforestation (Amazon)',
                'Climate adaptation',
                'Mining impacts'
            ],
            social: [
                'Post-conflict communities',
                'Indigenous rights',
                'Rural development',
                'Labor formalization',
                'Access to education'
            ],
            governance: [
                'Peace process implementation',
                'Transparency',
                'Anti-corruption'
            ]
        }
    },
    'Turkey': {
        country: 'Turkey',
        region: 'EMEA',
        top5Environmental: ['E1', 'E3', 'E2', 'E5', 'E4'],
        top5Social: ['S1', 'S2', 'S3', 'S4', 'S1'],
        top5Governance: ['G1', 'G1', 'G1', 'G1', 'G1'],
        keyDrivers: {
            environmental: [
                'Energy security and transition',
                'Water stress',
                'Air pollution (Istanbul)',
                'Waste management',
                'Biodiversity'
            ],
            social: [
                'Refugee integration',
                'Labor rights',
                'Gender equality',
                'Rural-urban migration',
                'Youth employment'
            ],
            governance: [
                'Regulatory compliance',
                'Transparency',
                'Business ethics'
            ]
        }
    }
};

// Materialidad por Sector (Top 5)
export const SECTOR_MATERIALITY_GRANULAR: Record<string, SectorMaterialityProfile> = {
    'Energy (Renewables)': {
        sector: 'Energy (Renewables)',
        top5Environmental: ['E1', 'E4', 'E5', 'E3', 'E2'],
        top5Social: ['S3', 'S1', 'S2', 'S4', 'S3'],
        top5Governance: ['G1', 'G1', 'G1', 'G1', 'G1'],
        keyDrivers: {
            environmental: [
                'GHG emissions reduction',
                'Land use and biodiversity',
                'Panel/wind turbine recycling',
                'Water use in CSP',
                'Visual/noise impacts'
            ],
            social: [
                'Community acceptance (NIMBY)',
                'Workforce safety',
                'Supply chain (rare earths)',
                'Energy access',
                'Local employment'
            ],
            governance: [
                'Permitting and regulation',
                'Grid integration policies',
                'Subsidy frameworks',
                'Stakeholder engagement'
            ]
        },
        specificRisks: [
            'Policy changes (feed-in tariffs)',
            'Grid capacity constraints',
            'Technology disruption',
            'Resource availability (wind/sun)'
        ]
    },
    'Real Estate': {
        sector: 'Real Estate',
        top5Environmental: ['E1', 'E5', 'E3', 'E4', 'E2'],
        top5Social: ['S4', 'S1', 'S3', 'S2', 'S4'],
        top5Governance: ['G1', 'G1', 'G1', 'G1', 'G1'],
        keyDrivers: {
            environmental: [
                'Energy efficiency (EPC ratings)',
                'Circular materials',
                'Water consumption',
                'Green space/biodiversity',
                'Construction waste'
            ],
            social: [
                'Affordable housing',
                'Tenant well-being',
                'Construction worker safety',
                'Community integration',
                'Accessibility'
            ],
            governance: [
                'Building codes compliance',
                'Zoning regulations',
                'Transparency in transactions',
                'Stakeholder management'
            ]
        },
        specificRisks: [
            'Stranded assets (low EPC)',
            'Regulatory tightening',
            'Climate physical risks',
            'Tenant preferences shift'
        ]
    },
    'Manufacturing (General)': {
        sector: 'Manufacturing (General)',
        top5Environmental: ['E5', 'E1', 'E2', 'E3', 'E4'],
        top5Social: ['S1', 'S2', 'S4', 'S3', 'S1'],
        top5Governance: ['G1', 'G1', 'G1', 'G1', 'G1'],
        keyDrivers: {
            environmental: [
                'Circular economy transition',
                'Energy efficiency',
                'Emissions (Scope 1+2)',
                'Water consumption',
                'Waste reduction'
            ],
            social: [
                'Workplace safety',
                'Supply chain labor',
                'Product safety',
                'Community impacts',
                'Skills transition'
            ],
            governance: [
                'Regulatory compliance',
                'Quality management',
                'Supply chain due diligence',
                'Transparency'
            ]
        },
        specificRisks: [
            'Resource scarcity',
            'Regulatory changes',
            'Supply chain disruption',
            'Technology obsolescence'
        ]
    },
    'Agriculture': {
        sector: 'Agriculture',
        top5Environmental: ['E3', 'E4', 'E1', 'E2', 'E5'],
        top5Social: ['S2', 'S3', 'S1', 'S4', 'S2'],
        top5Governance: ['G1', 'G1', 'G1', 'G1', 'G1'],
        keyDrivers: {
            environmental: [
                'Water consumption and stress',
                'Biodiversity and soil health',
                'GHG emissions (livestock)',
                'Pesticide use',
                'Land use change'
            ],
            social: [
                'Seasonal workers rights',
                'Rural communities',
                'Food security',
                'Smallholder support',
                'Fair trade'
            ],
            governance: [
                'Certification compliance',
                'Traceability',
                'Transparency',
                'Stakeholder engagement'
            ]
        },
        specificRisks: [
            'Water scarcity',
            'Climate variability',
            'Price volatility',
            'Regulatory changes (pesticides)'
        ]
    },
    'Transportation': {
        sector: 'Transportation',
        top5Environmental: ['E1', 'E2', 'E5', 'E3', 'E4'],
        top5Social: ['S1', 'S4', 'S3', 'S2', 'S1'],
        top5Governance: ['G1', 'G1', 'G1', 'G1', 'G1'],
        keyDrivers: {
            environmental: [
                'GHG emissions (Scope 1)',
                'Air pollution (NOx, PM)',
                'Fleet electrification',
                'Fuel efficiency',
                'Infrastructure impacts'
            ],
            social: [
                'Driver safety',
                'Passenger safety',
                'Accessibility',
                'Noise impacts',
                'Employment transition'
            ],
            governance: [
                'Regulatory compliance',
                'Safety standards',
                'Transparency',
                'Stakeholder management'
            ]
        },
        specificRisks: [
            'Electrification transition',
            'Regulatory tightening (emissions)',
            'Infrastructure investment needs',
            'Technology disruption'
        ]
    }
};

/**
 * Genera materialidad granular combinando país y sector
 */
export function generateGranularMateriality(
    country: string,
    sector: string
): {
    environmental: string[];
    social: string[];
    governance: string[];
    combined: string[];
} {
    const countryProfile = COUNTRY_MATERIALITY[country];
    const sectorProfile = SECTOR_MATERIALITY_GRANULAR[sector];

    if (!countryProfile || !sectorProfile) {
        // Fallback a valores por defecto
        return {
            environmental: ['E1', 'E3', 'E5', 'E4', 'E2'],
            social: ['S1', 'S3', 'S4', 'S2', 'S1'],
            governance: ['G1', 'G1', 'G1', 'G1', 'G1'],
            combined: ['E1', 'S1', 'G1', 'E3', 'S3']
        };
    }

    // Combinar top 5 de país y sector, priorizando intersección
    const envCombined = [...new Set([...countryProfile.top5Environmental, ...sectorProfile.top5Environmental])].slice(0, 5);
    const socCombined = [...new Set([...countryProfile.top5Social, ...sectorProfile.top5Social])].slice(0, 5);
    const govCombined = [...new Set([...countryProfile.top5Governance, ...sectorProfile.top5Governance])].slice(0, 5);

    return {
        environmental: envCombined,
        social: socCombined,
        governance: govCombined,
        combined: [...envCombined, ...socCombined, ...govCombined].slice(0, 5)
    };
}
