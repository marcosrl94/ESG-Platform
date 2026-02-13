import { KPI } from '../types';

export const SECTORS = [
  'Energy (Renewables)',
  'Manufacturing (General)',
  'Real Estate',
  'Agriculture',
  'Transportation',
  'Oil & Gas',
  'Mining',
  'Technology',
  'Retail'
];

export const EXCLUDED_SECTORS = [
  'Defense',
  'Tobacco',
  'Gambling',
  'Adult Entertainment'
];

export const COUNTRIES = ['Spain', 'Mexico', 'Colombia', 'Turkey', 'Peru', 'Argentina'];

export const KPI_CATALOG: Record<string, KPI[]> = {
  'Energy (Renewables)': [
    { id: 'kpi_ren_cap', name: 'Renewable Energy Capacity Installed', unit: 'MW', category: 'Energy' },
    { id: 'kpi_ghg_abs', name: 'Absolute GHG Emissions (Scope 1+2)', unit: 'tCO2e', category: 'Emissions' },
    { id: 'kpi_ren_share', name: 'Share of Renewable Energy in Generation Mix', unit: '%', category: 'Energy' },
    { id: 'kpi_biodiv_impact', name: 'Biodiversity Net Impact (No Net Loss)', unit: 'Score', category: 'Biodiversity' },
  ],
  'Manufacturing (General)': [
    { id: 'kpi_ghg_int', name: 'GHG Intensity per unit', unit: 'tCO2e/unit', category: 'Emissions' },
    { id: 'kpi_water', name: 'Water Consumption Intensity', unit: 'm3/unit', category: 'Water' },
    { id: 'kpi_waste', name: '% Waste Recycled', unit: '%', category: 'Circular Economy' },
    { id: 'kpi_energy_eff', name: 'Energy Efficiency Improvement', unit: '%', category: 'Energy Efficiency' },
    { id: 'kpi_circular_input', name: '% Renewable/Recycled Material Input', unit: '%', category: 'Circular Economy' },
  ],
  'Real Estate': [
    { id: 'kpi_epc', name: 'Buildings with EPC Label A or B', unit: '% of portfolio', category: 'Energy Efficiency' },
    { id: 'kpi_energy_int', name: 'Energy Intensity', unit: 'kWh/m2', category: 'Energy' },
    { id: 'kpi_renovation', name: 'Buildings Renovated (>30% PED reduction)', unit: '% of portfolio', category: 'Energy Efficiency' },
    { id: 'kpi_green_cert', name: 'Buildings with Green Certifications (LEED/BREEAM)', unit: '% of portfolio', category: 'Energy Efficiency' },
  ],
  'Transportation': [
    { id: 'kpi_fleet_ev', name: 'Share of Electric Vehicles in Fleet', unit: '%', category: 'Transport' },
    { id: 'kpi_carbon_fleet', name: 'Average Fleet Emissions', unit: 'gCO2/km', category: 'Emissions' },
    { id: 'kpi_charging_infra', name: 'EV Charging Infrastructure Installed', unit: 'Units', category: 'Infrastructure' },
  ],
  'Oil & Gas': [
    { id: 'kpi_ghg_abs', name: 'Absolute GHG Emissions (Scope 1+2)', unit: 'tCO2e', category: 'Emissions' },
    { id: 'kpi_ghg_int', name: 'GHG Intensity per unit of production', unit: 'tCO2e/boe', category: 'Emissions' },
    { id: 'kpi_renewable_share', name: 'Share of Renewable Energy in Operations', unit: '%', category: 'Energy' },
    { id: 'kpi_flaring_reduction', name: 'Gas Flaring Reduction', unit: '%', category: 'Emissions' },
  ],
  'Mining': [
    { id: 'kpi_water_reuse', name: 'Water Reuse Rate', unit: '%', category: 'Water' },
    { id: 'kpi_biodiv_restoration', name: 'Biodiversity Restoration Area', unit: 'Hectares', category: 'Biodiversity' },
    { id: 'kpi_tailings_safety', name: 'Tailings Management Compliance Score', unit: 'Score', category: 'Governance' },
    { id: 'kpi_ghg_int', name: 'GHG Intensity per ton extracted', unit: 'tCO2e/ton', category: 'Emissions' },
  ],
  'Technology': [
    { id: 'kpi_pue', name: 'Power Usage Effectiveness (PUE)', unit: 'Ratio', category: 'Energy Efficiency' },
    { id: 'kpi_renewable_energy', name: 'Share of Renewable Energy in Data Centers', unit: '%', category: 'Energy' },
    { id: 'kpi_e_waste', name: 'E-waste Recycling Rate', unit: '%', category: 'Circular Economy' },
    { id: 'kpi_ghg_abs', name: 'Absolute GHG Emissions (Scope 1+2)', unit: 'tCO2e', category: 'Emissions' },
  ],
  'Retail': [
    { id: 'kpi_supply_chain_audit', name: '% Suppliers with Social Audits (SMETA)', unit: '%', category: 'Social' },
    { id: 'kpi_sustainable_sourcing', name: '% Products with Sustainable Sourcing Certification', unit: '%', category: 'Circular Economy' },
    { id: 'kpi_waste_reduction', name: 'Waste Reduction in Operations', unit: '%', category: 'Circular Economy' },
    { id: 'kpi_logistics_emissions', name: 'Logistics Emissions Reduction', unit: '%', category: 'Emissions' },
  ]
};

// Generic KPIs available to all if not specific
export const GENERIC_KPIS: KPI[] = [
    { id: 'kpi_esg_rating', name: 'ESG Rating Improvement', unit: 'Score', category: 'General' },
    { id: 'kpi_women_board', name: 'Women on Board', unit: '%', category: 'Social' },
];

export const UOP_TAXONOMY = [
    'Renewable Energy',
    'Green Hydrogen',
    'Energy Transmission',
    'Energy Storage',
    'Green Buildings',
    'Clean Transportation',
    'Sustainable Water Management',
    'Circular Economy',
    'Waste Management',
    'Forestry',
    'ICT / Data Centers',
    'Affordable Housing (Social)',
    'Biodiversity Conservation',
    'Food Security'
];

export const RISK_TO_PURPOSE_MAP: Record<string, string[]> = {
    'transition': ['Energy Efficiency Retrofit', 'Electrification of Processes', 'Low-Carbon R&D', 'Green Hydrogen Switch'],
    'physical': ['Infrastructure Resilience', 'Water Efficiency Systems', 'Flood Protection Assets', 'Cooling Systems'],
    'nature': ['Sustainable Land Use', 'Reforestation', 'Pollution Control', 'Regenerative Agriculture'],
    'social': ['Affordable Housing', 'Access to Essential Services', 'Employment Generation', 'Digital Inclusion']
};