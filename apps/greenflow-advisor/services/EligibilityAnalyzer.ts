/**
 * Motor Exhaustivo de Evaluación de Elegibilidad
 * Analiza todos los estándares BBVA y determina elegibilidad con racional detallado
 */

import { CaseInput, StandardCriteria, RecommendationType } from '../types';
import { BBVA_STANDARDS } from '../data/bbva_standards';
import { SECTORS } from '../data/catalogs';

export interface EligibilityAnalysis {
    standard: StandardCriteria;
    status: 'IN' | 'OUT' | 'POTENTIAL';
    confidence: 'High' | 'Medium' | 'Low';
    rationale: string;
    reasons: string[];
    recommendedProductType: RecommendationType;
    conditions?: string[]; // Condiciones que deben cumplirse
    alternativeApproach?: string; // Si está OUT, cómo podría hacerse elegible
}

export interface SegmentedUseOfProceeds {
    activity: string;
    standards: EligibilityAnalysis[];
    totalEligible: number;
    totalPotential: number;
    totalExcluded: number;
    recommendedStructure: RecommendationType;
    rationale: string;
}

export class EligibilityAnalyzer {
    
    /**
     * Analiza exhaustivamente todos los estándares BBVA para un caso dado
     */
    public analyzeAllStandards(input: CaseInput): EligibilityAnalysis[] {
        return BBVA_STANDARDS.map(standard => 
            this.evaluateStandard(standard, input)
        );
    }

    /**
     * Evalúa un estándar específico contra el caso
     */
    private evaluateStandard(
        standard: StandardCriteria, 
        input: CaseInput
    ): EligibilityAnalysis {
        const reasons: string[] = [];
        const conditions: string[] = [];
        let status: 'IN' | 'OUT' | 'POTENTIAL' = 'OUT';
        let confidence: 'High' | 'Medium' | 'Low' = 'Low';
        let recommendedProductType: RecommendationType = RecommendationType.GREEN_LOAN;
        let alternativeApproach: string | undefined;

        // 1. Verificar país aplicable
        if (standard.applicableCountries && standard.applicableCountries.length > 0) {
            if (!standard.applicableCountries.includes(input.country)) {
                reasons.push(`Estándar no aplicable en ${input.country}. Países válidos: ${standard.applicableCountries.join(', ')}`);
                status = 'OUT';
                confidence = 'High';
                return this.buildAnalysis(standard, status, confidence, reasons, recommendedProductType, conditions, alternativeApproach);
            }
        }

        // 2. Análisis por categoría y sector
        const sectorMatch = this.analyzeSectorMatch(standard, input.sector, input.projectDescription);
        if (sectorMatch.match) {
            reasons.push(...sectorMatch.reasons);
            if (sectorMatch.confidence === 'High') {
                status = 'IN';
                confidence = 'High';
            } else {
                status = 'POTENTIAL';
                confidence = sectorMatch.confidence;
            }
        } else {
            reasons.push(...sectorMatch.reasons);
            status = 'OUT';
            confidence = sectorMatch.confidence;
        }

        // 3. Análisis de propósito del deal
        const purposeMatch = this.analyzePurposeMatch(standard, input.purpose, input.projectDescription);
        if (purposeMatch.match !== 'None' && status !== 'OUT') {
            reasons.push(...purposeMatch.reasons);
            if (purposeMatch.match === 'Strong') {
                status = 'IN';
                confidence = 'High';
            } else if (purposeMatch.match === 'Weak' && status === 'OUT') {
                status = 'POTENTIAL';
                confidence = 'Medium';
            }
        } else if (purposeMatch.match === 'None' && status === 'IN') {
            reasons.push(...purposeMatch.reasons);
            status = 'POTENTIAL';
            confidence = 'Medium';
        }

        // 4. Análisis de monto y tipo de cliente
        const sizeMatch = this.analyzeSizeMatch(standard, input.amount, input.clientType);
        reasons.push(...sizeMatch.reasons);
        if (sizeMatch.recommendedProduct) {
            recommendedProductType = sizeMatch.recommendedProduct;
        }

        // 5. Análisis de perfil ESG
        const esgMatch = this.analyzeESGMatch(standard, input.esgProfile);
        if (esgMatch.matched) {
            reasons.push(...esgMatch.reasons);
            if (status === 'POTENTIAL' && esgMatch.matchLevel === 'Strong') {
                status = 'IN';
                confidence = 'High';
            }
        } else if (status === 'IN') {
            reasons.push(...esgMatch.reasons);
            conditions.push(...esgMatch.conditions);
        }

        // 6. Determinar formato de producto recomendado
        recommendedProductType = this.determineProductType(standard, input, status);

        // 7. Generar alternativa si está OUT
        if (status === 'OUT') {
            alternativeApproach = this.generateAlternativeApproach(standard, input, reasons);
        }

        return this.buildAnalysis(
            standard, 
            status, 
            confidence, 
            reasons, 
            recommendedProductType, 
            conditions, 
            alternativeApproach
        );
    }

    /**
     * Analiza si el estándar coincide con el sector del cliente
     */
    private analyzeSectorMatch(
        standard: StandardCriteria,
        sector: string,
        projectDescription: string
    ): { match: boolean; reasons: string[]; confidence: 'High' | 'Medium' | 'Low' } {
        const reasons: string[] = [];
        const desc = projectDescription.toLowerCase();
        const category = standard.category.toLowerCase();
        const activity = standard.activity.toLowerCase();

        // Mapeo de sectores a categorías de estándares
        const sectorCategoryMap: Record<string, string[]> = {
            'Energy (Renewables)': ['energy', 'renewable', 'solar', 'wind', 'hydro', 'hydrogen', 'transmission', 'storage'],
            'Real Estate': ['real estate', 'building', 'construction', 'renovation', 'housing'],
            'Manufacturing (General)': ['energy efficiency', 'circular', 'pollution', 'industrial'],
            'Transportation': ['transport', 'vehicle', 'infrastructure', 'ev', 'electric'],
            'Agriculture': ['agriculture', 'organic', 'water', 'forestry', 'biodiversity'],
            'Technology': ['ict', 'data', 'datacenter', 'hosting'],
            'Oil & Gas': ['energy', 'pollution', 'transition'],
            'Mining': ['pollution', 'water', 'biodiversity'],
            'Retail': ['circular', 'supply chain', 'social']
        };

        const sectorKeywords = sectorCategoryMap[sector] || [];
        let matchScore = 0;
        let match = false;

        // Verificar coincidencia directa de categoría
        if (sectorKeywords.some(kw => category.includes(kw) || activity.includes(kw))) {
            match = true;
            matchScore += 2;
            reasons.push(`✓ Coincidencia directa: Sector "${sector}" alineado con categoría "${standard.category}"`);
        }

        // Verificar keywords en descripción del proyecto
        const projectKeywords = this.extractKeywords(desc);
        const standardKeywords = this.extractKeywords(activity + ' ' + category);
        const keywordMatches = projectKeywords.filter(kw => standardKeywords.includes(kw));
        
        if (keywordMatches.length > 0) {
            match = true;
            matchScore += keywordMatches.length;
            reasons.push(`✓ Keywords encontradas en proyecto: ${keywordMatches.join(', ')}`);
        }

        // Verificar si es un estándar genérico que aplica a múltiples sectores
        const genericCategories = ['energy efficiency', 'circular economy', 'pollution prevention'];
        if (genericCategories.some(gc => category.includes(gc))) {
            match = true;
            matchScore += 1;
            reasons.push(`✓ Estándar genérico aplicable a múltiples sectores`);
        }

        if (!match) {
            reasons.push(`✗ No hay coincidencia clara entre sector "${sector}" y categoría "${standard.category}"`);
        }

        const confidence: 'High' | 'Medium' | 'Low' = 
            matchScore >= 3 ? 'High' : matchScore >= 1 ? 'Medium' : 'Low';

        return { match, reasons, confidence };
    }

    /**
     * Analiza si el propósito del deal coincide con el estándar
     */
    private analyzePurposeMatch(
        standard: StandardCriteria,
        purpose: string,
        projectDescription: string
    ): { match: 'Strong' | 'Weak' | 'None'; reasons: string[] } {
        const reasons: string[] = [];
        const desc = projectDescription.toLowerCase();
        const activity = standard.activity.toLowerCase();

        // CAPEX generalmente favorece UoP
        const isCapex = purpose.includes('Capex') || purpose.includes('Specific Project');
        const isOpex = purpose.includes('Opex') || purpose.includes('Operational');
        const isGeneral = purpose.includes('General Corporate');

        let match: 'Strong' | 'Weak' | 'None' = 'None';

        if (isCapex) {
            // CAPEX con proyecto específico descrito → Strong match para UoP
            if (desc.length > 20 && this.hasProjectKeywords(desc, activity)) {
                match = 'Strong';
                reasons.push(`✓ Propósito CAPEX con proyecto específico descrito alineado con "${standard.activity}"`);
            } else if (desc.length > 10) {
                match = 'Weak';
                reasons.push(`⚠ Propósito CAPEX pero descripción del proyecto es genérica`);
            } else {
                reasons.push(`✗ Propósito CAPEX pero falta descripción detallada del proyecto`);
            }
        } else if (isOpex) {
            // OPEX generalmente no es elegible para UoP, pero puede ser para SLL
            reasons.push(`⚠ Propósito OPEX: No elegible para UoP, considerar SLL para mejoras operacionales`);
            match = 'Weak';
        } else if (isGeneral) {
            // General Corporate Purpose → SLL es más apropiado
            reasons.push(`⚠ Propósito General Corporate: Más apropiado para SLL que UoP`);
            match = 'Weak';
        }

        return { match, reasons };
    }

    /**
     * Analiza si el tamaño del deal es apropiado
     */
    private analyzeSizeMatch(
        standard: StandardCriteria,
        amount: number,
        clientType: string
    ): { reasons: string[]; recommendedProduct?: RecommendationType } {
        const reasons: string[] = [];
        let recommendedProduct: RecommendationType | undefined;

        if (clientType === 'Retail') {
            reasons.push(`Cliente Retail: Productos estándar (hipotecas/préstamos personales)`);
            recommendedProduct = RecommendationType.GREEN_LOAN;
        } else if (clientType === 'SME') {
            if (amount < 5) {
                reasons.push(`Monto < €5M: Préstamo Bilateral Estandarizado`);
                recommendedProduct = RecommendationType.GREEN_LOAN;
            } else if (amount < 50) {
                reasons.push(`Monto €5-50M: Préstamo Bilateral Personalizado o Club Deal`);
                recommendedProduct = RecommendationType.GREEN_LOAN;
            } else {
                reasons.push(`Monto > €50M: Considerar Sindicación o Club Deal`);
                recommendedProduct = RecommendationType.SLL;
            }
        } else {
            // Corporate
            if (amount > 500) {
                reasons.push(`Monto > €500M: Bono Verde/Sostenible (Emisión Pública) recomendado`);
                recommendedProduct = RecommendationType.SLL_BOND;
            } else if (amount > 100) {
                reasons.push(`Monto €100-500M: Préstamo Sindicado`);
                recommendedProduct = RecommendationType.SLL;
            } else if (amount > 50) {
                reasons.push(`Monto €50-100M: Club Deal / Colocación Privada`);
                recommendedProduct = RecommendationType.GREEN_LOAN;
            } else {
                reasons.push(`Monto < €50M: Préstamo Corporativo Bilateral`);
                recommendedProduct = RecommendationType.GREEN_LOAN;
            }
        }

        return { reasons, recommendedProduct };
    }

    /**
     * Analiza si el perfil ESG es compatible
     */
    private analyzeESGMatch(
        standard: StandardCriteria,
        esgProfile: { transitionRisk?: number; physicalRisk?: number; natureRisk?: number; socialRisk?: number; governanceScore?: number }
    ): { matched: boolean; matchLevel: 'Strong' | 'Weak' | 'None'; reasons: string[]; conditions: string[] } {
        const reasons: string[] = [];
        const conditions: string[] = [];
        let match: 'Strong' | 'Weak' | 'None' = 'None';

        // Análisis según categoría del estándar
        if (standard.category.includes('Energy') || standard.category.includes('Renewable')) {
            if (esgProfile.transitionRisk >= 4) {
                match = 'Strong';
                reasons.push(`✓ Alto riesgo de transición (${esgProfile.transitionRisk}/5) hace este estándar muy relevante`);
            } else if (esgProfile.transitionRisk >= 3) {
                match = 'Weak';
                reasons.push(`⚠ Riesgo de transición moderado (${esgProfile.transitionRisk}/5)`);
            }
        }

        if (standard.category.includes('Water') || standard.category.includes('Waste')) {
            if (esgProfile.physicalRisk >= 4 || esgProfile.natureRisk >= 4) {
                match = 'Strong';
                reasons.push(`✓ Alto riesgo físico/naturaleza hace este estándar relevante`);
            }
        }

        if (standard.category.includes('Social') || standard.category.includes('Housing')) {
            if (esgProfile.socialRisk >= 4) {
                match = 'Strong';
                reasons.push(`✓ Alto riesgo social hace este estándar relevante`);
            }
        }

        // Condiciones adicionales
        if (standard.verificationLevel === 'SPO Required' && match === 'Strong') {
            conditions.push('Requiere Second Party Opinion (SPO) para validación');
        }

        return { matched: match !== 'None', matchLevel: match, reasons, conditions };
    }

    /**
     * Determina el tipo de producto recomendado
     */
    private determineProductType(
        standard: StandardCriteria,
        input: CaseInput,
        status: 'IN' | 'OUT' | 'POTENTIAL'
    ): RecommendationType {
        if (status === 'OUT') {
            return RecommendationType.NOT_ELIGIBLE;
        }

        // Si el estándar tiene tipos de producto definidos, usar el primero
        if (standard.productTypes && standard.productTypes.length > 0) {
            const productType = standard.productTypes[0];
            if (productType === 'UoP') return RecommendationType.GREEN_LOAN;
            if (productType === 'SLL') return RecommendationType.SLL;
            if (productType === 'Bond') return input.amount > 500 
                ? RecommendationType.SLL_BOND 
                : RecommendationType.GREEN_LOAN;
        }

        // Lógica por defecto según propósito
        if (input.purpose.includes('Capex') || input.purpose.includes('Specific Project')) {
            return RecommendationType.GREEN_LOAN;
        }

        return RecommendationType.SLL;
    }

    /**
     * Genera segmentación por actividad
     */
    public segmentByActivity(
        analyses: EligibilityAnalysis[]
    ): SegmentedUseOfProceeds[] {
        const segments = new Map<string, EligibilityAnalysis[]>();

        analyses.forEach(analysis => {
            const category = analysis.standard.category;
            if (!segments.has(category)) {
                segments.set(category, []);
            }
            segments.get(category)!.push(analysis);
        });

        return Array.from(segments.entries()).map(([activity, standards]) => {
            const eligible = standards.filter(s => s.status === 'IN').length;
            const potential = standards.filter(s => s.status === 'POTENTIAL').length;
            const excluded = standards.filter(s => s.status === 'OUT').length;

            // Determinar estructura recomendada para esta actividad
            const recommendedStructure = this.getRecommendedStructureForActivity(standards);
            const rationale = this.generateActivityRationale(activity, standards, eligible, potential, excluded);

            return {
                activity,
                standards,
                totalEligible: eligible,
                totalPotential: potential,
                totalExcluded: excluded,
                recommendedStructure,
                rationale
            };
        });
    }

    private getRecommendedStructureForActivity(standards: EligibilityAnalysis[]): RecommendationType {
        const inStandards = standards.filter(s => s.status === 'IN');
        if (inStandards.length === 0) return RecommendationType.NOT_ELIGIBLE;

        // Contar tipos de producto recomendados
        const productCounts = new Map<RecommendationType, number>();
        inStandards.forEach(s => {
            const count = productCounts.get(s.recommendedProductType) || 0;
            productCounts.set(s.recommendedProductType, count + 1);
        });

        // Retornar el más común
        let maxCount = 0;
        let recommended: RecommendationType = RecommendationType.GREEN_LOAN;
        productCounts.forEach((count, product) => {
            if (count > maxCount) {
                maxCount = count;
                recommended = product;
            }
        });

        return recommended;
    }

    private generateActivityRationale(
        activity: string,
        standards: EligibilityAnalysis[],
        eligible: number,
        potential: number,
        excluded: number
    ): string {
        const total = standards.length;
        const eligiblePct = Math.round((eligible / total) * 100);

        if (eligiblePct >= 70) {
            return `Actividad altamente elegible: ${eligible} de ${total} estándares son elegibles. Esta actividad tiene excelente alineación con los criterios BBVA.`;
        } else if (eligiblePct >= 40) {
            return `Actividad parcialmente elegible: ${eligible} elegibles, ${potential} potenciales. Requiere validación adicional y posiblemente ajustes en el proyecto.`;
        } else if (potential > 0) {
            return `Actividad con potencial: Solo ${eligible} elegibles directamente, pero ${potential} pueden ser elegibles con modificaciones al proyecto o estructura.`;
        } else {
            return `Actividad con limitaciones: ${excluded} de ${total} estándares no son aplicables. Considerar enfoque alternativo o estructura SLL.`;
        }
    }

    /**
     * Genera enfoque alternativo si está OUT
     */
    private generateAlternativeApproach(
        standard: StandardCriteria,
        input: CaseInput,
        reasons: string[]
    ): string {
        const mainReason = reasons.find(r => r.startsWith('✗')) || reasons[0] || 'No aplicable';

        if (mainReason.includes('país')) {
            return `Considerar estándar equivalente para ${input.country} o estructura SLL con KPIs alineados a objetivos similares.`;
        }

        if (mainReason.includes('sector')) {
            return `Aunque el estándar no es directamente aplicable, considerar estructura SLL con KPIs que capturen objetivos similares de sostenibilidad.`;
        }

        if (mainReason.includes('propósito')) {
            return `Para propósito General Corporate u OPEX, considerar Sustainability-Linked Loan (SLL) que permita vincular margen a mejoras en métricas relacionadas con "${standard.activity}".`;
        }

        return `Revisar si el proyecto puede ser ajustado para cumplir con los umbrales del estándar, o considerar estructura alternativa con objetivos similares.`;
    }

    // Helpers
    private extractKeywords(text: string): string[] {
        const commonWords = ['the', 'of', 'and', 'a', 'an', 'in', 'on', 'at', 'to', 'for', 'with', 'by'];
        return text
            .toLowerCase()
            .split(/\W+/)
            .filter(word => word.length > 3 && !commonWords.includes(word));
    }

    private hasProjectKeywords(description: string, activity: string): boolean {
        const descWords = this.extractKeywords(description);
        const activityWords = this.extractKeywords(activity);
        return descWords.some(word => activityWords.includes(word));
    }

    private buildAnalysis(
        standard: StandardCriteria,
        status: 'IN' | 'OUT' | 'POTENTIAL',
        confidence: 'High' | 'Medium' | 'Low',
        reasons: string[],
        recommendedProductType: RecommendationType,
        conditions?: string[],
        alternativeApproach?: string
    ): EligibilityAnalysis {
        return {
            standard,
            status,
            confidence,
            rationale: this.generateRationale(status, confidence, reasons),
            reasons,
            recommendedProductType,
            conditions: conditions || [],
            alternativeApproach
        };
    }

    private generateRationale(
        status: 'IN' | 'OUT' | 'POTENTIAL',
        confidence: 'High' | 'Medium' | 'Low',
        reasons: string[]
    ): string {
        const statusText = status === 'IN' ? 'ELEGIBLE' : status === 'POTENTIAL' ? 'POTENCIALMENTE ELEGIBLE' : 'NO ELEGIBLE';
        const confidenceText = confidence === 'High' ? 'alta' : confidence === 'Medium' ? 'media' : 'baja';
        const mainReasons = reasons.slice(0, 3).join('; ');

        return `${statusText} con confianza ${confidenceText}. ${mainReasons}`;
    }
}

export const eligibilityAnalyzer = new EligibilityAnalyzer();
