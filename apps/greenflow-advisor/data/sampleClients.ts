/**
 * Clientes de ejemplo para el sistema
 * Diversos sectores, tamaños y países
 */

import { Case, ClientType, DealPurpose, ProductPreference, RecommendationType } from '../types';
import { Company, Opportunity, OpportunityStage, OpportunityStatus } from '../types/circular';
import { OpportunitySummary } from '../types/company';
import { getCompanyIdForCase } from './companyMappings';

export const SAMPLE_COMPANIES: Company[] = [
    // Grandes Corporaciones
    {
        id: 'COMP-001',
        legalName: 'SolarGen SA',
        tradingName: 'SolarGen',
        taxId: 'B12345678',
        country: 'Spain',
        sector: 'Energy (Renewables)',
        industry: 'Solar Energy',
        onboardingData: {
            annualRevenue: 250,
            employees: 450
        },
        headquarters: {
            street: 'Avenida de la Energía 15',
            city: 'Madrid',
            postalCode: '28001',
            country: 'Spain'
        },
        contactPersons: [{
            name: 'María González',
            role: 'CFO',
            email: 'maria.gonzalez@solargen.es',
            phone: '+34 91 123 4567',
            isPrimary: true
        }],
        createdAt: '2023-01-15T10:00:00Z',
        updatedAt: '2024-01-10T14:30:00Z'
    },
    {
        id: 'COMP-002',
        legalName: 'GreenBuild Properties SL',
        tradingName: 'GreenBuild',
        taxId: 'B87654321',
        country: 'Spain',
        sector: 'Real Estate',
        industry: 'Commercial Real Estate',
        onboardingData: {
            annualRevenue: 180,
            employees: 120
        },
        headquarters: {
            street: 'Calle Sostenibilidad 42',
            city: 'Barcelona',
            postalCode: '08001',
            country: 'Spain'
        },
        contactPersons: [{
            name: 'Carlos Martínez',
            role: 'CEO',
            email: 'carlos.martinez@greenbuild.es',
            isPrimary: true
        }],
        createdAt: '2023-03-20T09:00:00Z',
        updatedAt: '2024-01-05T11:20:00Z'
    },
    {
        id: 'COMP-003',
        legalName: 'AgroEco México SA de CV',
        tradingName: 'AgroEco',
        taxId: 'AME123456789',
        country: 'Mexico',
        sector: 'Agriculture',
        industry: 'Organic Agriculture',
        onboardingData: {
            annualRevenue: 85,
            employees: 320
        },
        headquarters: {
            street: 'Carretera Agrícola Km 12',
            city: 'Guadalajara',
            state: 'Jalisco',
            postalCode: '44100',
            country: 'Mexico'
        },
        contactPersons: [{
            name: 'Ana Rodríguez',
            role: 'Sustainability Director',
            email: 'ana.rodriguez@agroeco.mx',
            isPrimary: true
        }],
        createdAt: '2023-05-10T08:00:00Z',
        updatedAt: '2024-01-08T16:45:00Z'
    },
    {
        id: 'COMP-004',
        legalName: 'TechFlow Solutions Ltd',
        tradingName: 'TechFlow',
        taxId: 'TF987654321',
        country: 'Spain',
        sector: 'Technology',
        industry: 'Data Centers',
        onboardingData: {
            annualRevenue: 320,
            employees: 280
        },
        headquarters: {
            street: 'Parque Tecnológico, Edificio 5',
            city: 'Valencia',
            postalCode: '46013',
            country: 'Spain'
        },
        contactPersons: [{
            name: 'David López',
            role: 'CTO',
            email: 'david.lopez@techflow.es',
            isPrimary: true
        }],
        createdAt: '2023-02-14T10:30:00Z',
        updatedAt: '2024-01-12T09:15:00Z'
    },
    {
        id: 'COMP-005',
        legalName: 'EcoManufactura Industrial SA',
        tradingName: 'EcoManufactura',
        taxId: 'B45678912',
        country: 'Spain',
        sector: 'Manufacturing (General)',
        industry: 'Sustainable Manufacturing',
        onboardingData: {
            annualRevenue: 450,
            employees: 850
        },
        headquarters: {
            street: 'Polígono Industrial Norte',
            city: 'Bilbao',
            postalCode: '48003',
            country: 'Spain'
        },
        contactPersons: [{
            name: 'Elena Fernández',
            role: 'Operations Director',
            email: 'elena.fernandez@ecomanufactura.es',
            isPrimary: true
        }],
        createdAt: '2023-04-05T11:00:00Z',
        updatedAt: '2024-01-15T10:30:00Z'
    },
    {
        id: 'COMP-006',
        legalName: 'Transporte Verde Colombia SAS',
        tradingName: 'TransVerde',
        taxId: '900123456-1',
        country: 'Colombia',
        sector: 'Transportation',
        industry: 'Electric Mobility',
        onboardingData: {
            annualRevenue: 120,
            employees: 180
        },
        headquarters: {
            street: 'Carrera 15 # 45-20',
            city: 'Bogotá',
            postalCode: '110111',
            country: 'Colombia'
        },
        contactPersons: [{
            name: 'Roberto Silva',
            role: 'CEO',
            email: 'roberto.silva@transverde.co',
            isPrimary: true
        }],
        createdAt: '2023-06-18T09:30:00Z',
        updatedAt: '2024-01-10T14:00:00Z'
    },
    {
        id: 'COMP-007',
        legalName: 'Retail Sostenible SA',
        tradingName: 'EcoRetail',
        taxId: 'B78912345',
        country: 'Spain',
        sector: 'Retail',
        industry: 'Sustainable Retail',
        onboardingData: {
            annualRevenue: 280,
            employees: 450
        },
        headquarters: {
            street: 'Gran Vía 25',
            city: 'Madrid',
            postalCode: '28013',
            country: 'Spain'
        },
        contactPersons: [{
            name: 'Laura Sánchez',
            role: 'Sustainability Manager',
            email: 'laura.sanchez@ecoretail.es',
            isPrimary: true
        }],
        createdAt: '2023-07-22T10:00:00Z',
        updatedAt: '2024-01-11T11:45:00Z'
    },
    {
        id: 'COMP-008',
        legalName: 'Minería Responsable México SA',
        tradingName: 'MinRes',
        taxId: 'MRM987654321',
        country: 'Mexico',
        sector: 'Mining',
        industry: 'Sustainable Mining',
        onboardingData: {
            annualRevenue: 680,
            employees: 1200
        },
        headquarters: {
            street: 'Avenida Minera 100',
            city: 'Monterrey',
            state: 'Nuevo León',
            postalCode: '64000',
            country: 'Mexico'
        },
        contactPersons: [{
            name: 'Fernando Torres',
            role: 'ESG Director',
            email: 'fernando.torres@minres.mx',
            isPrimary: true
        }],
        createdAt: '2023-08-30T08:00:00Z',
        updatedAt: '2024-01-09T15:20:00Z'
    },
    {
        id: 'COMP-009',
        legalName: 'Petróleo Transición SA',
        tradingName: 'PetroTrans',
        taxId: 'PT123456789',
        country: 'Spain',
        sector: 'Oil & Gas',
        industry: 'Energy Transition',
        onboardingData: {
            annualRevenue: 1200,
            employees: 2500
        },
        headquarters: {
            street: 'Paseo de la Castellana 200',
            city: 'Madrid',
            postalCode: '28046',
            country: 'Spain'
        },
        contactPersons: [{
            name: 'Miguel Ángel Ruiz',
            role: 'Transition Director',
            email: 'miguel.ruiz@petrotrans.es',
            isPrimary: true
        }],
        createdAt: '2023-09-12T09:00:00Z',
        updatedAt: '2024-01-13T10:00:00Z'
    },
    {
        id: 'COMP-010',
        legalName: 'Agua Sostenible Colombia SAS',
        tradingName: 'AguaSust',
        taxId: '900987654-2',
        country: 'Colombia',
        sector: 'Manufacturing (General)',
        industry: 'Water Treatment',
        onboardingData: {
            annualRevenue: 95,
            employees: 150
        },
        headquarters: {
            street: 'Calle 72 # 10-15',
            city: 'Medellín',
            postalCode: '050021',
            country: 'Colombia'
        },
        contactPersons: [{
            name: 'Carmen Vargas',
            role: 'General Manager',
            email: 'carmen.vargas@aguasust.co',
            isPrimary: true
        }],
        createdAt: '2023-10-05T10:30:00Z',
        updatedAt: '2024-01-14T09:30:00Z'
    }
];

export const SAMPLE_CASES: Case[] = [
    {
        id: 'CS-2024-001',
        status: 'Evaluated',
        inputs: {
            clientName: 'SolarGen SA',
            clientType: ClientType.CORPORATE,
            sector: 'Energy (Renewables)',
            country: 'Spain',
            revenue: 250,
            amount: 45,
            purpose: DealPurpose.CAPEX,
            projectDescription: 'Expansión de capacidad solar: construcción de 3 nuevas plantas fotovoltaicas de 50MW cada una en Andalucía, con almacenamiento en baterías.',
            availableKPIs: ['kpi_ren_cap', 'kpi_ghg_abs'],
            preference: ProductPreference.MAX_SUSTAINABILITY,
            esgProfile: {
                transitionRisk: 2,
                physicalRisk: 3,
                natureRisk: 2,
                socialRisk: 2,
                governanceScore: 4
            }
        },
        recommendation: {
            primary: RecommendationType.GREEN_LOAN,
            alternatives: [RecommendationType.SLL],
            score: {
                uopScore: 85,
                sllScore: 45,
                uopSignals: ['Purpose is Capex', 'Project description contains Green Asset keywords', 'Renewable energy project'],
                sllSignals: [],
                eligibilityGate: true
            },
            rationale: 'Excelente ajuste para Green Loan debido a propósito CAPEX específico y proyecto claramente verde.',
            confidence: 'High',
            suggestedUoPCategories: ['Renewable Energy', 'Energy Storage'],
            generatedPitch: 'Para apoyar el objetivo estratégico de SolarGen SA de expandir su capacidad renovable...',
            channelingProduct: 'Préstamo Sindicado',
            financeablePurposes: ['Renewable Energy Infrastructure', 'Energy Storage Systems'],
            bbvaStandardsCodes: ['RBGR0101', 'RBGR0106']
        },
        auditTrail: [],
        createdAt: '2024-01-10T10:00:00Z',
        updatedAt: '2024-01-10T10:00:00Z'
    },
    {
        id: 'CS-2024-002',
        status: 'Evaluated',
        companyId: 'COMP-002',
        sector: 'Real Estate',
        inputs: {
            clientName: 'GreenBuild Properties SL',
            clientType: ClientType.CORPORATE,
            sector: 'Real Estate',
            country: 'Spain',
            revenue: 180,
            amount: 120,
            purpose: DealPurpose.CAPEX,
            projectDescription: 'Renovación profunda de portfolio de 15 edificios comerciales para alcanzar EPC A, incluyendo sistemas de eficiencia energética y certificación LEED.',
            availableKPIs: ['kpi_epc', 'kpi_energy_int'],
            preference: ProductPreference.SIMPLICITY,
            esgProfile: {
                transitionRisk: 4,
                physicalRisk: 3,
                natureRisk: 1,
                socialRisk: 2,
                governanceScore: 3
            }
        },
        recommendation: {
            primary: RecommendationType.GREEN_LOAN,
            alternatives: [RecommendationType.SLL],
            score: {
                uopScore: 90,
                sllScore: 35,
                uopSignals: ['Purpose is Capex', 'High Transition Risk implies need for Capex', 'Green Buildings project'],
                sllSignals: [],
                eligibilityGate: true
            },
            rationale: 'Proyecto de renovación con propósito específico, ideal para Green Loan.',
            confidence: 'High',
            suggestedUoPCategories: ['Green Buildings'],
            generatedPitch: 'Para apoyar el objetivo estratégico de GreenBuild Properties...',
            channelingProduct: 'Préstamo Sindicado',
            financeablePurposes: ['Building Renovation', 'Energy Efficiency'],
            bbvaStandardsCodes: ['RBGR0302']
        },
        auditTrail: [],
        createdAt: '2024-01-05T11:00:00Z',
        updatedAt: '2024-01-05T11:00:00Z'
    },
    {
        id: 'CS-2024-003',
        status: 'Evaluated',
        companyId: 'COMP-003',
        sector: 'Agriculture',
        inputs: {
            clientName: 'AgroEco México SA de CV',
            clientType: ClientType.SME,
            sector: 'Agriculture',
            country: 'Mexico',
            revenue: 85,
            amount: 8,
            purpose: DealPurpose.CAPEX,
            projectDescription: 'Conversión a agricultura orgánica certificada en 500 hectáreas, incluyendo sistemas de riego por goteo y gestión de agua.',
            availableKPIs: ['kpi_water', 'kpi_waste'],
            preference: ProductPreference.MAX_SUSTAINABILITY,
            esgProfile: {
                transitionRisk: 2,
                physicalRisk: 4,
                natureRisk: 4,
                socialRisk: 3,
                governanceScore: 3
            }
        },
        recommendation: {
            primary: RecommendationType.GREEN_LOAN,
            alternatives: [RecommendationType.SLL],
            score: {
                uopScore: 75,
                sllScore: 50,
                uopSignals: ['Purpose is Capex', 'Agriculture project with water focus'],
                sllSignals: ['Client has tracked ESG KPIs available'],
                eligibilityGate: true
            },
            rationale: 'Proyecto agrícola sostenible con propósito específico.',
            confidence: 'Medium',
            suggestedUoPCategories: ['Sustainable Water Management', 'Biodiversity Conservation'],
            generatedPitch: 'Para apoyar el objetivo estratégico de AgroEco México...',
            channelingProduct: 'Préstamo Bilateral (Personalizado)',
            financeablePurposes: ['Organic Agriculture', 'Water Efficiency'],
            bbvaStandardsCodes: ['RBGR0400']
        },
        auditTrail: [],
        createdAt: '2024-01-08T09:00:00Z',
        updatedAt: '2024-01-08T09:00:00Z'
    },
    {
        id: 'CS-2024-004',
        status: 'Draft',
        companyId: 'COMP-004',
        sector: 'Technology',
        inputs: {
            clientName: 'TechFlow Solutions Ltd',
            clientType: ClientType.CORPORATE,
            sector: 'Technology',
            country: 'Spain',
            revenue: 320,
            amount: 25,
            purpose: DealPurpose.GENERAL_CORPORATE,
            projectDescription: 'Mejora general de sostenibilidad operacional, incluyendo eficiencia energética en data centers y transición a energía renovable.',
            availableKPIs: ['kpi_pue', 'kpi_renewable_energy'],
            preference: ProductPreference.PRICING,
            esgProfile: {
                transitionRisk: 3,
                physicalRisk: 2,
                natureRisk: 1,
                socialRisk: 2,
                governanceScore: 4
            }
        },
        recommendation: undefined,
        auditTrail: [],
        createdAt: '2024-01-12T14:00:00Z',
        updatedAt: '2024-01-12T14:00:00Z'
    },
    {
        id: 'CS-2024-005',
        status: 'Evaluated',
        companyId: 'COMP-005',
        sector: 'Manufacturing (General)',
        inputs: {
            clientName: 'EcoManufactura Industrial SA',
            clientType: ClientType.CORPORATE,
            sector: 'Manufacturing (General)',
            country: 'Spain',
            revenue: 450,
            amount: 180,
            purpose: DealPurpose.GENERAL_CORPORATE,
            projectDescription: 'Estrategia general de sostenibilidad con objetivos de reducción de emisiones, mejora de circularidad y eficiencia energética.',
            availableKPIs: ['kpi_ghg_int', 'kpi_waste', 'kpi_energy_eff'],
            preference: ProductPreference.MAX_SUSTAINABILITY,
            esgProfile: {
                transitionRisk: 4,
                physicalRisk: 2,
                natureRisk: 2,
                socialRisk: 2,
                governanceScore: 4
            }
        },
        recommendation: {
            primary: RecommendationType.SLL,
            alternatives: [RecommendationType.GREEN_LOAN],
            score: {
                uopScore: 40,
                sllScore: 85,
                uopSignals: [],
                sllSignals: ['General Purpose / Opex favors SLL structure', 'Client has tracked ESG KPIs available', 'High Transition Risk'],
                eligibilityGate: true
            },
            rationale: 'Propósito general con KPIs disponibles hace ideal una estructura SLL.',
            confidence: 'High',
            suggestedKPIs: [{
                id: 'kpi_ghg_int',
                name: 'GHG Intensity per unit',
                unit: 'tCO2e/unit',
                category: 'Emissions',
                baseline: 'TBD (2023)',
                sptYear1: '-5%',
                sptYear2: '-10%',
                sptYear3: '-15%',
                materiality: 'Critical',
                alignment: 'SBTi',
                verificationRequired: true,
                verificationTier: 'Tier I'
            }],
            generatedPitch: 'Para apoyar el objetivo estratégico de EcoManufactura Industrial...',
            channelingProduct: 'Préstamo Sindicado',
            financeablePurposes: ['Energy Efficiency Retrofit', 'Circular Economy Transition'],
            bbvaStandardsCodes: ['RBGR0204']
        },
        auditTrail: [],
        createdAt: '2024-01-15T10:00:00Z',
        updatedAt: '2024-01-15T10:00:00Z'
    },
    {
        id: 'CS-2024-006',
        status: 'Evaluated',
        companyId: 'COMP-006',
        sector: 'Transportation',
        inputs: {
            clientName: 'Transporte Verde Colombia SAS',
            clientType: ClientType.SME,
            sector: 'Transportation',
            country: 'Colombia',
            revenue: 120,
            amount: 15,
            purpose: DealPurpose.CAPEX,
            projectDescription: 'Adquisición de flota de 50 vehículos eléctricos para servicio de transporte urbano y construcción de infraestructura de carga.',
            availableKPIs: ['kpi_fleet_ev', 'kpi_carbon_fleet'],
            preference: ProductPreference.MAX_SUSTAINABILITY,
            esgProfile: {
                transitionRisk: 3,
                physicalRisk: 2,
                natureRisk: 1,
                socialRisk: 2,
                governanceScore: 3
            }
        },
        recommendation: {
            primary: RecommendationType.GREEN_LOAN,
            alternatives: [RecommendationType.SLL],
            score: {
                uopScore: 80,
                sllScore: 40,
                uopSignals: ['Purpose is Capex', 'Clean Transportation project'],
                sllSignals: [],
                eligibilityGate: true
            },
            rationale: 'Proyecto de electrificación de flota con propósito específico.',
            confidence: 'High',
            suggestedUoPCategories: ['Clean Transportation'],
            generatedPitch: 'Para apoyar el objetivo estratégico de Transporte Verde Colombia...',
            channelingProduct: 'Préstamo Bilateral (Personalizado)',
            financeablePurposes: ['Electric Vehicle Fleet', 'Charging Infrastructure'],
            bbvaStandardsCodes: ['RBGR0216', 'RBGR0218']
        },
        auditTrail: [],
        createdAt: '2024-01-10T11:00:00Z',
        updatedAt: '2024-01-10T11:00:00Z'
    },
    {
        id: 'CS-2024-007',
        status: 'Draft',
        companyId: 'COMP-007',
        sector: 'Retail',
        inputs: {
            clientName: 'Retail Sostenible SA',
            clientType: ClientType.CORPORATE,
            sector: 'Retail',
            country: 'Spain',
            revenue: 280,
            amount: 35,
            purpose: DealPurpose.GENERAL_CORPORATE,
            projectDescription: 'Mejora de sostenibilidad en cadena de suministro y operaciones, incluyendo reducción de residuos y certificaciones.',
            availableKPIs: ['kpi_supply_chain_audit', 'kpi_waste_reduction'],
            preference: ProductPreference.SIMPLICITY,
            esgProfile: {
                transitionRisk: 2,
                physicalRisk: 2,
                natureRisk: 2,
                socialRisk: 4,
                governanceScore: 3
            }
        },
        recommendation: undefined,
        auditTrail: [],
        createdAt: '2024-01-11T15:00:00Z',
        updatedAt: '2024-01-11T15:00:00Z'
    },
    {
        id: 'CS-2024-008',
        status: 'Evaluated',
        companyId: 'COMP-008',
        sector: 'Mining',
        inputs: {
            clientName: 'Minería Responsable México SA',
            clientType: ClientType.CORPORATE,
            sector: 'Mining',
            country: 'Mexico',
            revenue: 680,
            amount: 250,
            purpose: DealPurpose.GENERAL_CORPORATE,
            projectDescription: 'Estrategia de transición sostenible con objetivos de reducción de impacto ambiental, mejora de gestión de agua y restauración de biodiversidad.',
            availableKPIs: ['kpi_water_reuse', 'kpi_biodiv_restoration'],
            preference: ProductPreference.MAX_SUSTAINABILITY,
            esgProfile: {
                transitionRisk: 4,
                physicalRisk: 3,
                natureRisk: 5,
                socialRisk: 4,
                governanceScore: 3
            }
        },
        recommendation: {
            primary: RecommendationType.SLL,
            alternatives: [RecommendationType.GREEN_LOAN],
            score: {
                uopScore: 30,
                sllScore: 80,
                uopSignals: [],
                sllSignals: ['General Purpose / Opex favors SLL structure', 'Client has tracked ESG KPIs available', 'Critical Social/Gov gaps'],
                eligibilityGate: true
            },
            rationale: 'Sector en transición con propósito general, ideal para SLL.',
            confidence: 'High',
            suggestedKPIs: [{
                id: 'kpi_water_reuse',
                name: 'Water Reuse Rate',
                unit: '%',
                category: 'Water',
                baseline: 'TBD (2023)',
                sptYear1: '+5%',
                sptYear2: '+10%',
                sptYear3: '+15%',
                materiality: 'High',
                alignment: 'EU Taxonomy',
                verificationRequired: true,
                verificationTier: 'Tier II'
            }],
            generatedPitch: 'Para apoyar el objetivo estratégico de Minería Responsable México...',
            channelingProduct: 'Préstamo Sindicado',
            financeablePurposes: ['Water Management', 'Biodiversity Restoration'],
            bbvaStandardsCodes: []
        },
        auditTrail: [],
        createdAt: '2024-01-09T10:00:00Z',
        updatedAt: '2024-01-09T10:00:00Z'
    },
    {
        id: 'CS-2024-009',
        status: 'Evaluated',
        companyId: 'COMP-009',
        sector: 'Oil & Gas',
        inputs: {
            clientName: 'Petróleo Transición SA',
            clientType: ClientType.CORPORATE,
            sector: 'Oil & Gas',
            country: 'Spain',
            revenue: 1200,
            amount: 500,
            purpose: DealPurpose.GENERAL_CORPORATE,
            projectDescription: 'Plan de transición energética con objetivos de reducción de emisiones, inversión en renovables y descarbonización de operaciones.',
            availableKPIs: ['kpi_ghg_abs', 'kpi_renewable_share'],
            preference: ProductPreference.MAX_SUSTAINABILITY,
            esgProfile: {
                transitionRisk: 5,
                physicalRisk: 2,
                natureRisk: 3,
                socialRisk: 3,
                governanceScore: 4
            }
        },
        recommendation: {
            primary: RecommendationType.SLL,
            alternatives: [RecommendationType.GREEN_LOAN],
            score: {
                uopScore: 25,
                sllScore: 90,
                uopSignals: [],
                sllSignals: ['General Purpose / Opex favors SLL structure', 'Client has tracked ESG KPIs available', 'Sector Oil & Gas transition logic'],
                eligibilityGate: true
            },
            rationale: 'Sector en transición crítica, SLL es la estructura recomendada.',
            confidence: 'High',
            suggestedKPIs: [{
                id: 'kpi_ghg_abs',
                name: 'Absolute GHG Emissions (Scope 1+2)',
                unit: 'tCO2e',
                category: 'Emissions',
                baseline: 'TBD (2023)',
                sptYear1: '-5%',
                sptYear2: '-10%',
                sptYear3: '-15%',
                materiality: 'Critical',
                alignment: 'SBTi',
                verificationRequired: true,
                verificationTier: 'Tier I'
            }],
            generatedPitch: 'Para apoyar el objetivo estratégico de Petróleo Transición...',
            channelingProduct: 'Bono Vinculado a la Sostenibilidad (Emisión Pública)',
            financeablePurposes: ['Energy Transition', 'Decarbonization'],
            bbvaStandardsCodes: []
        },
        auditTrail: [],
        createdAt: '2024-01-13T09:00:00Z',
        updatedAt: '2024-01-13T09:00:00Z'
    },
    {
        id: 'CS-2024-010',
        status: 'Draft',
        companyId: 'COMP-010',
        sector: 'Manufacturing (General)',
        inputs: {
            clientName: 'Agua Sostenible Colombia SAS',
            clientType: ClientType.SME,
            sector: 'Manufacturing (General)',
            country: 'Colombia',
            revenue: 95,
            amount: 12,
            purpose: DealPurpose.CAPEX,
            projectDescription: 'Expansión de planta de tratamiento de aguas residuales con tecnología avanzada de reciclaje.',
            availableKPIs: ['kpi_water'],
            preference: ProductPreference.SIMPLICITY,
            esgProfile: {
                transitionRisk: 2,
                physicalRisk: 3,
                natureRisk: 4,
                socialRisk: 2,
                governanceScore: 3
            }
        },
        recommendation: undefined,
        auditTrail: [],
        createdAt: '2024-01-14T10:00:00Z',
        updatedAt: '2024-01-14T10:00:00Z'
    }
];

// Helper para obtener tamaño de compañía
export function getCompanySize(revenue: number): 'Small' | 'Medium' | 'Large' | 'Enterprise' {
    if (revenue < 50) return 'Small';
    if (revenue < 200) return 'Medium';
    if (revenue < 500) return 'Large';
    return 'Enterprise';
}

// Helper para obtener países únicos
export function getUniqueCountries(): string[] {
    return Array.from(new Set(SAMPLE_CASES.map(c => c.inputs.country))).sort();
}

// Helper para obtener sectores únicos
export function getUniqueSectors(): string[] {
    return Array.from(new Set(SAMPLE_CASES.map(c => c.inputs.sector))).sort();
}
