import { StandardCriteria, MaturityQuestion } from '../types';

// Verificadores aceptados según documento BBVA
export const ACCEPTED_VERIFIERS = {
    'Tier I': [
        'DNV', 'ISS Corporate Solutions', 'Deloitte', 'EY', 'KPMG', 'PWC',
        'Sustainalytics', 'Moodys', 'RobecoSAM', 'SMS', 'S&P (includes CICERO Shades of Green)',
        'Sustainable Fitch', 'MSCI', 'Ecovadis', 'Achilles'
    ],
    'Tier II': [
        'AECOM', 'Anthesis Lavola', 'EQA', 'ERM CVS', 'G-Advisory', 'HR Ratings',
        'Valora', 'SGS', 'Impact HUB', 'Control Union', 'Minsait', 'Peterson',
        'Ethifinance', '3Sustainability', 'ERM'
    ],
    'Tier III': [
        'Proveedores Locales de alcance segmento Empresas con categoría PYME',
        'Sinnple'
    ]
};

export const BBVA_STANDARDS: StandardCriteria[] = [
    // --- ENERGY (RENEWABLE & TRANSITION) ---
    {
        id: 'env_renewable_energy',
        category: 'Energy',
        activity: 'Renewable Electricity Production (3.1)',
        bbvaLabel: 'RBGR0101',
        thresholds: [
            'Solar PV, Wind, Ocean, Hydropower (<100g CO2e/kWh).',
            'Bioenergy: Biomass must not come from high carbon stock land.',
            'Turkey Specific: Solar <1MW license-exempt included.'
        ],
        documentation: [
            'Proof of investment in the facility',
            'Technical specifications of equipment',
            'Grid connection agreement'
        ],
        taxonomyAlignment: ['EU Taxonomy', 'Mexico Taxonomy', 'Colombia Taxonomy'],
        applicableCountries: ['Spain', 'Mexico', 'Colombia', 'Turkey'],
        productTypes: ['UoP', 'Bond'],
        verificationLevel: 'SPO Required'
    },
    {
        id: 'env_hydrogen',
        category: 'Energy',
        activity: 'Green Hydrogen Production (3.10)',
        bbvaLabel: 'RBGR0105',
        thresholds: [
            'Production of Hydrogen via electrolysis using renewable energy.',
            'Lifecycle emissions < 3t CO2e/tH2.',
            'Dedicated renewable PPA or grid connection with low carbon intensity.'
        ],
        documentation: [
            'Electrolyzer technical specs',
            'Renewable energy sourcing agreement (PPA)',
            'Life-cycle assessment (LCA) estimate'
        ]
    },
    {
        id: 'env_transmission',
        category: 'Energy',
        activity: 'Transmission & Distribution of Electricity (4.9)',
        bbvaLabel: 'RBGR0104',
        thresholds: [
            'Infrastructure dedicated to connecting >50% renewable generation.',
            'Smart Grid technology for demand-side management.',
            'Interconnections between different bidding zones.'
        ],
        documentation: [
            'Network development plan',
            'Technical description of grid inputs'
        ]
    },
    {
        id: 'env_energy_storage',
        category: 'Energy',
        activity: 'Storage of Electricity (4.10)',
        bbvaLabel: 'RBGR0106',
        thresholds: [
            'Batteries, Pumped Hydro, Thermal Storage.',
            'Must enable integration of renewables.',
            'Pumped hydro must meet hydropower criteria (>5W/m2 power density).'
        ],
        documentation: [
            'Storage technology specs',
            'Grid integration study'
        ]
    },

    // --- REAL ESTATE & CONSTRUCTION ---
    {
        id: 'env_real_estate_new',
        category: 'Real Estate (Green)',
        activity: 'Construction of New Buildings (7.1)',
        bbvaLabel: 'RBGR0308',
        thresholds: [
            'Primary Energy Demand (PED) must be 10% lower than NZEB requirements.',
            'Certifications: LEED (Silver+), BREEAM (Good+), EDGE (20%+ savings), Passivhaus.',
            'Spain Specific: EPC Class A or B.'
        ],
        documentation: [
            'Energy Performance Certificate (EPC)',
            'Official Certification Document (LEED/BREEAM/EDGE)',
            'Technical project memorandum'
        ]
    },
    {
        id: 'env_real_estate_reno',
        category: 'Real Estate (Green)',
        activity: 'Renovation of Existing Buildings (7.2)',
        bbvaLabel: 'RBGR0302',
        thresholds: [
            'Renovation achieves >30% reduction in Primary Energy Demand (PED).',
            'Improvement of 2 letters in EPC rating (e.g., D to B).',
        ],
        documentation: [
            'Pre-works and Post-works Energy Performance Certificate',
            'Energy Audit Report'
        ]
    },

    // --- INDUSTRIAL EFFICIENCY & ICT ---
    {
        id: 'env_energy_efficiency',
        category: 'Energy Efficiency',
        activity: 'Energy Efficiency in Industry (3.5)',
        bbvaLabel: 'RBGR0204',
        thresholds: [
            'Improvement in energy efficiency > 30% compared to baseline.',
            'Waste heat recovery systems.',
            'Smart grids and energy storage within industrial parks.'
        ],
        documentation: [
            'Energy audit report',
            'Technical specifications showing % improvement'
        ]
    },
    {
        id: 'env_ict_datacenters',
        category: 'Technology (ICT)',
        activity: 'Data Processing & Hosting (8.1)',
        bbvaLabel: 'RBGR0220',
        thresholds: [
            'Power Usage Effectiveness (PUE) < 1.5.',
            'Implement "Expected Practices" of European Code of Conduct for Data Centre Energy Efficiency.',
            'Use of non-ozone depleting refrigerants (GWP < 150).'
        ],
        documentation: [
            'Design PUE calculation',
            'Cooling system specifications',
            'Code of Conduct compliance statement'
        ]
    },

    // --- TRANSPORT ---
    {
        id: 'env_transport_vehicles',
        category: 'Transport',
        activity: 'Acquisition of Passenger/Light Vehicles (6.5)',
        bbvaLabel: 'RBGR0216',
        thresholds: [
            'Zero Emissions (Electric/Hydrogen) = 0g CO2/km.',
            'Until 2025: Hybrid/Plug-in < 50g CO2/km.',
            'Turkey: Electric or Hybrid definition per Oct 2016 regulation.'
        ],
        documentation: [
            'Vehicle Technical Data Sheet',
            'Purchase Invoice',
            'Circulation Permit'
        ]
    },
    {
        id: 'env_transport_infra',
        category: 'Transport',
        activity: 'Infrastructure for Low Carbon Transport (6.16)',
        bbvaLabel: 'RBGR0218',
        thresholds: [
            'EV Charging Stations.',
            'Electrified railway infrastructure.',
            'Infrastructure dedicated to active mobility (bike lanes, pedestrian zones).'
        ],
        documentation: [
            'Project blueprint',
            'Technical description of charging points'
        ]
    },

    // --- WATER & WASTE ---
    {
        id: 'env_water_treatment',
        category: 'Water',
        activity: 'Sustainable Water & Wastewater Management (5.1)',
        bbvaLabel: 'RBGR0405',
        thresholds: [
            'Improvement of water quality / treatment efficiency > 20%.',
            'Construction/Upgrade of Wastewater Treatment Plants (WWTP).',
            'Water reuse projects for industrial or agricultural use.',
            'Desalination: Specific energy consumption < 3.5 kWh/m3.'
        ],
        documentation: [
            'Technical project specifications',
            'Expected efficiency/quality gains report'
        ]
    },
    {
        id: 'env_waste_mgmt',
        category: 'Waste Management',
        activity: 'Collection and Transport of Non-Hazardous Waste (5.5)',
        bbvaLabel: 'RBGR0501',
        thresholds: [
            'Source segregated waste collection vehicles.',
            'Material recovery facilities (sorting plants) > 50% recovery rate.',
            'Composting of bio-waste (anaerobic digestion).'
        ],
        documentation: [
            'Facility design capacity report',
            'Waste permit / license'
        ]
    },

    // --- AGRICULTURE & FORESTRY ---
    {
        id: 'env_agriculture',
        category: 'Agriculture',
        activity: 'Organic & Regenerative Agriculture (4.1)',
        bbvaLabel: 'RBGR0400',
        thresholds: [
            'EU Organic Regulations, USDA Organic, JAS.',
            'Regenerative stamps: ROC, Regenified.',
            'No land use change from high carbon stock land (wetlands, peatlands).'
        ],
        documentation: [
            'Valid Organic Certification',
            'Signed Sustainability Clause (No deforestation)',
            'Invoices of certified organic inputs'
        ]
    },
    {
        id: 'env_forestry',
        category: 'Forestry',
        activity: 'Afforestation & Forest Management (1.1)',
        bbvaLabel: 'RBGR0402',
        thresholds: [
            'FSC (Forest Stewardship Council) or PEFC Certification.',
            'Forest Management Plan in place.',
            'Native species usage preferred.'
        ],
        documentation: [
            'FSC/PEFC Certificate',
            'Forest Management Plan'
        ]
    },
    
    // --- CIRCULAR ECONOMY & POLLUTION ---
    {
        id: 'env_circular_prod',
        category: 'Circular Economy',
        activity: 'Production of Circular Goods (5.3)',
        bbvaLabel: 'RBGR0503',
        thresholds: [
            'Products with >85% recycled content.',
            'Bio-based products with sustainable sourcing certification (RSB, ISCC).',
            'Packaging: >95% recyclable/compostable.'
        ],
        documentation: [
            'Product composition datasheet',
            'Supplier certifications for bio-based materials'
        ]
    },
    {
        id: 'env_pollution',
        category: 'Pollution Prevention',
        activity: 'Pollution Prevention & Control (6.1)',
        bbvaLabel: 'RBGR0601',
        thresholds: [
            'Reduction of air emissions (NOx, SOx) below BREF standards.',
            'Installation of filters/scrubbers.',
            'Waste management facilities for hazardous waste.'
        ],
        documentation: [
            'Environmental Impact Assessment (EIA)',
            'Technical specs of abatement equipment'
        ]
    },

    // --- SOCIAL (INCLUSIVE GROWTH) ---
    {
        id: 'soc_housing',
        category: 'Social Housing',
        activity: 'Access to Affordable Housing',
        bbvaLabel: 'RBSO0107',
        thresholds: [
            'Spain: VPO (Vivienda Protección Oficial).',
            'Mexico: Value < 1.13M MXN (Infonavit programs).',
            'Colombia: VIS (Vivienda Interés Social) price caps (135/150 SMMLV).'
        ],
        documentation: [
            'Official protection qualification of the dwelling',
            'Proof of low-income beneficiary status'
        ]
    },
    {
        id: 'soc_health',
        category: 'Health',
        activity: 'Healthcare Infrastructure (3.2.3.1)',
        bbvaLabel: 'RBSO0218',
        thresholds: [
            'Public hospitals or private non-profit.',
            'Private facilities affiliated with public mutual societies.',
            'Mexico: Non-profit hospitals or clinics meeting NOM-197-SSA1-2000.'
        ],
        documentation: [
            'Proof of public/non-profit nature',
            'Affiliation agreement with public health system'
        ]
    },
    {
        id: 'soc_education',
        category: 'Education',
        activity: 'Access to Quality Education (3.2)',
        bbvaLabel: 'RBSO0301',
        thresholds: [
            'Public schools or private non-profit institutions.',
            'Vocational training aimed at vulnerable groups.',
            'Tuition < 50% of market average (for private).'
        ],
        documentation: [
            'Accreditation by Ministry of Education',
            'Tuition fee structure',
            'Target beneficiary report'
        ]
    },
    {
        id: 'soc_basic_infra',
        category: 'Infrastructure',
        activity: 'Affordable Basic Infrastructure (4.1)',
        bbvaLabel: 'RBSO0401',
        thresholds: [
            'Rural electrification.',
            'Sanitation in underserved areas.',
            'Digital connectivity (fiber/5G) in rural zones ("Empty Spain").'
        ],
        documentation: [
            'Project location map overlay with underserved areas',
            'Service impact report'
        ]
    },
    {
        id: 'soc_food_security',
        category: 'Food Security',
        activity: 'Sustainable Food Systems (2.5)',
        bbvaLabel: 'RBSO0601',
        thresholds: [
            'Projects improving availability/access to food in vulnerable areas.',
            'Reduction of food waste in logistics > 20%.',
            'Support to smallholder farmers (< 5ha).'
        ],
        documentation: [
            'Project impact study',
            'Smallholder definition compliance'
        ]
    },
    {
        id: 'soc_sme_finance',
        category: 'Financial Inclusion',
        activity: 'SME & Entrepreneurship Support',
        bbvaLabel: 'RBSO0700',
        thresholds: [
            'Entrepreneurs: Activity < 3.5 years.',
            'Spain: "Empty Spain" initiatives (Risk of depopulation).',
            'Mexico: Micro-business < 5M MXN annual sales.'
        ],
        documentation: [
            'Tax registry showing activity start date',
            'Location proof for depopulated areas'
        ]
    }
];

export const MATURITY_QUESTIONS: MaturityQuestion[] = [
    {
        id: 'env_target',
        category: 'Environmental',
        text: 'Does the company have a public Net Zero or Decarbonization target?',
        weight: 20,
        options: [
            { label: 'Yes, Science-Based (SBTi approved)', value: 100 },
            { label: 'Yes, self-declared', value: 70 },
            { label: 'In progress', value: 40 },
            { label: 'No', value: 0 }
        ]
    },
    {
        id: 'env_policy',
        category: 'Environmental',
        text: 'Is there a formal Environmental Policy covering energy, water, and waste?',
        weight: 15,
        options: [
            { label: 'Yes, audited ISO 14001', value: 100 },
            { label: 'Yes, internal policy', value: 60 },
            { label: 'No', value: 0 }
        ]
    },
    {
        id: 'soc_labor',
        category: 'Social',
        text: 'Does the company adhere to ILO Core Conventions and ensure Health & Safety?',
        weight: 20,
        options: [
            { label: 'Yes, with certifications (ISO 45001/SA8000)', value: 100 },
            { label: 'Yes, legally compliant', value: 50 },
            { label: 'Unknown', value: 0 }
        ]
    },
    {
        id: 'soc_diversity',
        category: 'Social',
        text: 'Is there a diversity and inclusion program with specific KPIs?',
        weight: 15,
        options: [
            { label: 'Yes, with clear targets and reporting', value: 100 },
            { label: 'Yes, policy only', value: 50 },
            { label: 'No', value: 0 }
        ]
    },
    {
        id: 'gov_reporting',
        category: 'Governance',
        text: 'Does the company publish a Sustainability/ESG Report?',
        weight: 15,
        options: [
            { label: 'Yes, Integrated Report (GRI/SASB) & Audited', value: 100 },
            { label: 'Yes, Non-financial statement', value: 70 },
            { label: 'No', value: 0 }
        ]
    },
    {
        id: 'gov_board',
        category: 'Governance',
        text: 'Is there specific board oversight for ESG topics?',
        weight: 15,
        options: [
            { label: 'Yes, dedicated ESG Committee', value: 100 },
            { label: 'Yes, discussed at Board level', value: 60 },
            { label: 'No', value: 0 }
        ]
    }
];