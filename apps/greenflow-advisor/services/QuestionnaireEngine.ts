/**
 * Motor de Cuestionario/Adenda
 * Gestiona cuestionarios para rellenar temas ciegos
 * Soporta autocumplimentación desde URLs de informes públicos
 */

import { QuestionnaireResponse, PublicReport, OnboardingData, Company } from '../types/circular';

export interface QuestionnaireItem {
    id: string;
    category: 'Environmental' | 'Social' | 'Governance' | 'Financial';
    subcategory?: string;
    question: string;
    type: 'text' | 'number' | 'boolean' | 'select' | 'multiselect' | 'url';
    options?: { label: string; value: string | number }[];
    required: boolean;
    helpText?: string;
    autoFillable?: boolean; // Si puede ser autocumplimentado desde informes
    autoFillSource?: string; // Campo del informe que contiene la respuesta
    validation?: {
        min?: number;
        max?: number;
        pattern?: string;
    };
}

export interface Questionnaire {
    id: string;
    name: string;
    description: string;
    version: string;
    items: QuestionnaireItem[];
    applicableTo?: string[]; // Sectores o tipos de cliente
}

export class QuestionnaireEngine {
    
    /**
     * Genera cuestionario personalizado basado en gaps identificados
     */
    public generateCustomQuestionnaire(
        company: Company,
        gaps?: string[]
    ): Questionnaire {
        const baseItems = this.getBaseQuestionnaireItems(company.sector);
        const gapItems = gaps ? this.getGapSpecificItems(gaps) : [];
        
        return {
            id: `q-${company.id}-${Date.now()}`,
            name: `Cuestionario A&S - ${company.legalName}`,
            description: 'Cuestionario para completar información de sostenibilidad',
            version: '1.0',
            items: [...baseItems, ...gapItems],
            applicableTo: [company.sector]
        };
    }

    /**
     * Intenta autocumplimentar cuestionario desde informes públicos
     */
    public async autoFillFromReports(
        questionnaire: Questionnaire,
        reports: PublicReport[]
    ): Promise<Partial<Record<string, QuestionnaireResponse>>> {
        const responses: Partial<Record<string, QuestionnaireResponse>> = {};
        
        for (const item of questionnaire.items) {
            if (!item.autoFillable || !item.autoFillSource) continue;
            
            // Buscar en los informes
            for (const report of reports) {
                if (!report.extractedData) continue;
                
                const value = this.extractValueFromReport(
                    report.extractedData,
                    item.autoFillSource
                );
                
                if (value !== null && value !== undefined) {
                    responses[item.id] = {
                        questionId: item.id,
                        category: item.category,
                        answer: value,
                        confidence: 'High',
                        source: 'Public Report',
                        sourceUrl: report.url,
                        answeredAt: new Date().toISOString()
                    };
                    break; // Usar el primer informe que tenga el dato
                }
            }
        }
        
        return responses;
    }

    /**
     * Extrae valor de datos extraídos del informe
     */
    private extractValueFromReport(
        extractedData: Record<string, any>,
        sourcePath: string
    ): string | number | boolean | null {
        // sourcePath puede ser algo como "emissions.scope1" o "waterUsage.total"
        const parts = sourcePath.split('.');
        let value = extractedData;
        
        for (const part of parts) {
            if (value && typeof value === 'object' && part in value) {
                value = value[part];
            } else {
                return null;
            }
        }
        
        return value;
    }

    /**
     * Valida respuesta del cuestionario
     */
    public validateResponse(
        item: QuestionnaireItem,
        answer: string | number | boolean | string[] | null | undefined
    ): { valid: boolean; error?: string } {
        if (item.required && (answer === null || answer === undefined || answer === '')) {
            return { valid: false, error: 'Campo requerido' };
        }
        
        if (item.type === 'number' && item.validation) {
            const num = Number(answer);
            if (isNaN(num)) {
                return { valid: false, error: 'Debe ser un número' };
            }
            if (item.validation.min !== undefined && num < item.validation.min) {
                return { valid: false, error: `Mínimo: ${item.validation.min}` };
            }
            if (item.validation.max !== undefined && num > item.validation.max) {
                return { valid: false, error: `Máximo: ${item.validation.max}` };
            }
        }
        
        if (item.type === 'url' && answer) {
            try {
                new URL(answer);
            } catch {
                return { valid: false, error: 'URL inválida' };
            }
        }
        
        return { valid: true };
    }

    /**
     * Obtiene items base del cuestionario según sector
     */
    private getBaseQuestionnaireItems(sector: string): QuestionnaireItem[] {
        const base: QuestionnaireItem[] = [
            // Environmental
            {
                id: 'env_ghg_scope1',
                category: 'Environmental',
                subcategory: 'Emissions',
                question: 'Emisiones Scope 1 (tCO2e/año)',
                type: 'number',
                required: true,
                autoFillable: true,
                autoFillSource: 'emissions.scope1',
                validation: { min: 0 }
            },
            {
                id: 'env_ghg_scope2',
                category: 'Environmental',
                subcategory: 'Emissions',
                question: 'Emisiones Scope 2 (tCO2e/año)',
                type: 'number',
                required: true,
                autoFillable: true,
                autoFillSource: 'emissions.scope2',
                validation: { min: 0 }
            },
            {
                id: 'env_water_consumption',
                category: 'Environmental',
                subcategory: 'Water',
                question: 'Consumo de agua total (m3/año)',
                type: 'number',
                required: false,
                autoFillable: true,
                autoFillSource: 'waterUsage.total',
                validation: { min: 0 }
            },
            {
                id: 'env_water_recycled',
                category: 'Environmental',
                subcategory: 'Water',
                question: 'Agua reciclada/reutilizada (m3/año)',
                type: 'number',
                required: false,
                autoFillable: true,
                autoFillSource: 'waterUsage.recycled',
                validation: { min: 0 }
            },
            {
                id: 'env_waste_total',
                category: 'Environmental',
                subcategory: 'Waste',
                question: 'Residuos totales generados (toneladas/año)',
                type: 'number',
                required: false,
                autoFillable: true,
                autoFillSource: 'waste.total',
                validation: { min: 0 }
            },
            {
                id: 'env_waste_recycled',
                category: 'Environmental',
                subcategory: 'Waste',
                question: 'Residuos reciclados (toneladas/año)',
                type: 'number',
                required: false,
                autoFillable: true,
                autoFillSource: 'waste.recycled',
                validation: { min: 0 }
            },
            {
                id: 'env_energy_total',
                category: 'Environmental',
                subcategory: 'Energy',
                question: 'Consumo energético total (MWh/año)',
                type: 'number',
                required: false,
                autoFillable: true,
                autoFillSource: 'energy.total',
                validation: { min: 0 }
            },
            {
                id: 'env_energy_renewable',
                category: 'Environmental',
                subcategory: 'Energy',
                question: 'Energía renovable (% del total)',
                type: 'number',
                required: false,
                autoFillable: true,
                autoFillSource: 'energy.renewable',
                validation: { min: 0, max: 100 }
            },
            {
                id: 'env_net_zero_target',
                category: 'Environmental',
                subcategory: 'Targets',
                question: '¿Tiene objetivo Net Zero?',
                type: 'boolean',
                required: false,
                autoFillable: true,
                autoFillSource: 'targets.netZero'
            },
            {
                id: 'env_sbti_validated',
                category: 'Environmental',
                subcategory: 'Targets',
                question: '¿Tiene objetivos validados por SBTi?',
                type: 'boolean',
                required: false,
                autoFillable: true,
                autoFillSource: 'targets.sbti'
            },
            
            // Social
            {
                id: 'soc_employees',
                category: 'Social',
                subcategory: 'Workforce',
                question: 'Número total de empleados',
                type: 'number',
                required: false,
                validation: { min: 0 }
            },
            {
                id: 'soc_women_management',
                category: 'Social',
                subcategory: 'Diversity',
                question: 'Mujeres en puestos directivos (%)',
                type: 'number',
                required: false,
                validation: { min: 0, max: 100 }
            },
            {
                id: 'soc_supply_chain_audits',
                category: 'Social',
                subcategory: 'Supply Chain',
                question: '¿Realiza auditorías sociales en cadena de suministro?',
                type: 'boolean',
                required: false
            },
            
            // Governance
            {
                id: 'gov_esg_committee',
                category: 'Governance',
                subcategory: 'Structure',
                question: '¿Tiene comité ESG en el consejo?',
                type: 'boolean',
                required: false
            },
            {
                id: 'gov_sustainability_report',
                category: 'Governance',
                subcategory: 'Reporting',
                question: '¿Publica informe de sostenibilidad?',
                type: 'boolean',
                required: false
            },
            {
                id: 'gov_report_framework',
                category: 'Governance',
                subcategory: 'Reporting',
                question: 'Marco de reporting utilizado',
                type: 'multiselect',
                required: false,
                options: [
                    { label: 'GRI', value: 'GRI' },
                    { label: 'SASB', value: 'SASB' },
                    { label: 'TCFD', value: 'TCFD' },
                    { label: 'CSRD', value: 'CSRD' },
                    { label: 'Otro', value: 'Other' }
                ],
                autoFillable: true,
                autoFillSource: 'framework'
            }
        ];

        // Agregar items específicos por sector
        const sectorSpecific = this.getSectorSpecificItems(sector);
        return [...base, ...sectorSpecific];
    }

    /**
     * Items específicos por sector
     */
    private getSectorSpecificItems(sector: string): QuestionnaireItem[] {
        const sectorItems: Record<string, QuestionnaireItem[]> = {
            'Real Estate': [
                {
                    id: 're_epc_rating',
                    category: 'Environmental',
                    subcategory: 'Buildings',
                    question: 'Porcentaje de portfolio con EPC A o B',
                    type: 'number',
                    required: false,
                    validation: { min: 0, max: 100 }
                },
                {
                    id: 're_green_certifications',
                    category: 'Environmental',
                    subcategory: 'Buildings',
                    question: 'Certificaciones verdes utilizadas',
                    type: 'multiselect',
                    required: false,
                    options: [
                        { label: 'LEED', value: 'LEED' },
                        { label: 'BREEAM', value: 'BREEAM' },
                        { label: 'EDGE', value: 'EDGE' },
                        { label: 'Passivhaus', value: 'Passivhaus' }
                    ]
                }
            ],
            'Agriculture': [
                {
                    id: 'ag_organic_certified',
                    category: 'Environmental',
                    subcategory: 'Practices',
                    question: 'Porcentaje de producción orgánica certificada',
                    type: 'number',
                    required: false,
                    validation: { min: 0, max: 100 }
                },
                {
                    id: 'ag_water_efficiency',
                    category: 'Environmental',
                    subcategory: 'Water',
                    question: 'Sistema de riego utilizado',
                    type: 'select',
                    required: false,
                    options: [
                        { label: 'Inundación', value: 'Flood' },
                        { label: 'Goteo', value: 'Drip' },
                        { label: 'Aspersión', value: 'Sprinkler' },
                        { label: 'Precisión', value: 'Precision' }
                    ]
                }
            ],
            'Energy (Renewables)': [
                {
                    id: 'en_renewable_capacity',
                    category: 'Environmental',
                    subcategory: 'Capacity',
                    question: 'Capacidad renovable instalada (MW)',
                    type: 'number',
                    required: false,
                    validation: { min: 0 }
                },
                {
                    id: 'en_biodiversity_policy',
                    category: 'Environmental',
                    subcategory: 'Biodiversity',
                    question: '¿Tiene política de No Net Loss o Net Positive Impact?',
                    type: 'boolean',
                    required: false
                }
            ]
        };

        return sectorItems[sector] || [];
    }

    /**
     * Items específicos para gaps identificados
     */
    private getGapSpecificItems(gaps: string[]): QuestionnaireItem[] {
        // Mapear gaps a preguntas específicas
        const gapQuestions: Record<string, QuestionnaireItem> = {
            'transition_plan': {
                id: 'gap_transition_plan',
                category: 'Environmental',
                question: '¿Tiene un plan de transición financiado y con CapEx asignado?',
                type: 'boolean',
                required: true,
                helpText: 'Este gap requiere un plan de transición detallado'
            },
            'water_stress': {
                id: 'gap_water_stress',
                category: 'Environmental',
                question: '¿Qué porcentaje de activos están en áreas de alto estrés hídrico?',
                type: 'number',
                required: true,
                validation: { min: 0, max: 100 },
                helpText: 'Necesario para evaluar exposición a riesgo hídrico'
            },
            'waste_management': {
                id: 'gap_waste_management',
                category: 'Environmental',
                question: '¿Tiene objetivos de reducción de residuos y tasa de reciclaje?',
                type: 'boolean',
                required: true,
                helpText: 'Este gap requiere mejoras en gestión de residuos'
            }
        };

        return gaps
            .map(gap => gapQuestions[gap])
            .filter(item => item !== undefined);
    }

    /**
     * Calcula completitud del cuestionario
     */
    public calculateCompleteness(
        questionnaire: Questionnaire,
        responses: Record<string, QuestionnaireResponse>
    ): { percentage: number; missing: string[] } {
        const required = questionnaire.items.filter(item => item.required);
        const answered = required.filter(item => responses[item.id]?.answer !== null && responses[item.id]?.answer !== undefined);
        
        const percentage = required.length > 0 
            ? Math.round((answered.length / required.length) * 100)
            : 100;
        
        const missing = required
            .filter(item => !responses[item.id] || responses[item.id].answer === null || responses[item.id].answer === undefined)
            .map(item => item.question);
        
        return { percentage, missing };
    }
}

export const questionnaireEngine = new QuestionnaireEngine();
