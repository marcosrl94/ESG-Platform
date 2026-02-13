/**
 * Motor de Overlay ESG Granular
 * Evalúa Transition Risk, Physical Risk y Natural Capital (Agua y Waste)
 */

import { ESGOverlay, Company, Opportunity } from '../types/circular';
import { COUNTRY_MATERIALITY, SECTOR_MATERIALITY_GRANULAR } from '../data/granular_materiality';

export class ESGOverlayEngine {
    
    /**
     * Genera overlay ESG completo para una oportunidad
     */
    public generateOverlay(
        company: Company,
        opportunity: Opportunity
    ): ESGOverlay {
        return {
            transitionRisk: this.assessTransitionRisk(company, opportunity),
            physicalRisk: this.assessPhysicalRisk(company, opportunity),
            naturalCapital: this.assessNaturalCapital(company, opportunity),
            summary: this.generateSummary(company, opportunity)
        };
    }

    /**
     * Evalúa Transition Risk de forma granular
     */
    private assessTransitionRisk(
        company: Company,
        opportunity: Opportunity
    ): ESGOverlay['transitionRisk'] {
        const sector = company.sector;
        const country = company.country;
        
        // Base score según sector
        let baseScore = this.getSectorTransitionRiskBase(sector);
        
        // Breakdown granular
        const breakdown = {
            policy: this.assessPolicyRisk(country, sector),
            technology: this.assessTechnologyRisk(sector),
            market: this.assessMarketRisk(sector, company),
            reputation: this.assessReputationRisk(sector, company),
            legal: this.assessLegalRisk(country, sector)
        };

        // Calcular overall como promedio ponderado
        const overall = Math.round(
            (breakdown.policy * 0.25 +
             breakdown.technology * 0.20 +
             breakdown.market * 0.25 +
             breakdown.reputation * 0.15 +
             breakdown.legal * 0.15)
        );

        // Identificar sectores y geografías más expuestos
        const sectors = this.getExposedSectors(company);
        const geographies = this.getExposedGeographies(company);

        return {
            overall: Math.min(5, Math.max(1, overall)),
            breakdown,
            sectors,
            geographies,
            timeline: this.getTransitionTimeline(sector, country)
        };
    }

    /**
     * Evalúa Physical Risk de forma granular
     */
    private assessPhysicalRisk(
        company: Company,
        opportunity: Opportunity
    ): ESGOverlay['physicalRisk'] {
        const country = company.country;
        const sector = company.sector;
        
        // Evaluar riesgos agudos
        const acute = {
            floods: this.assessFloodRisk(country, sector),
            storms: this.assessStormRisk(country, sector),
            wildfires: this.assessWildfireRisk(country, sector),
            heatwaves: this.assessHeatwaveRisk(country, sector)
        };

        // Evaluar riesgos crónicos
        const chronic = {
            seaLevel: this.assessSeaLevelRisk(country, sector),
            temperature: this.assessTemperatureRisk(country, sector),
            precipitation: this.assessPrecipitationRisk(country, sector),
            waterStress: this.assessWaterStressRisk(country, sector)
        };

        const overall = Math.round(
            (Object.values(acute).reduce((a, b) => a + b, 0) / 4 * 0.5 +
             Object.values(chronic).reduce((a, b) => a + b, 0) / 4 * 0.5)
        );

        const geographies = this.assessPhysicalRiskGeographies(company);
        const assets = this.assessPhysicalRiskAssets(company, opportunity);

        return {
            overall: Math.min(5, Math.max(1, overall)),
            breakdown: { acute, chronic },
            geographies,
            assets
        };
    }

    /**
     * Evalúa Natural Capital - Agua y Waste
     */
    private assessNaturalCapital(
        company: Company,
        opportunity: Opportunity
    ): ESGOverlay['naturalCapital'] {
        return {
            overall: 3, // Placeholder, calcular basado en agua y waste
            water: this.assessWater(company, opportunity),
            waste: this.assessWaste(company, opportunity)
        };
    }

    /**
     * Evalúa exposición y riesgos relacionados con agua
     */
    private assessWater(
        company: Company,
        opportunity: Opportunity
    ): ESGOverlay['naturalCapital']['water'] {
        const country = company.country;
        const sector = company.sector;
        
        // Obtener datos del onboarding si están disponibles
        const onboardingData = company.onboardingData;
        const waterData = onboardingData?.publicReports?.[0]?.extractedData?.waterUsage;
        
        // Evaluar exposición según sector y país
        const exposure = this.getWaterExposureScore(sector, country);
        const stressLevel = this.getWaterStressLevel(country);
        
        // Fuentes de agua (si están disponibles en onboarding)
        const sources = this.inferWaterSources(sector, country);
        
        // Riesgos relacionados con agua
        const risks = this.identifyWaterRisks(country, sector, stressLevel);
        
        // Dependencias e impactos
        const dependencies = this.getWaterDependencies(sector);
        const impacts = this.getWaterImpacts(sector);

        return {
            exposure,
            stressLevel,
            consumption: waterData?.total,
            sources,
            risks,
            dependencies,
            impacts
        };
    }

    /**
     * Evalúa exposición y riesgos relacionados con waste
     */
    private assessWaste(
        company: Company,
        opportunity: Opportunity
    ): ESGOverlay['naturalCapital']['waste'] {
        const sector = company.sector;
        const onboardingData = company.onboardingData;
        const wasteData = onboardingData?.publicReports?.[0]?.extractedData?.waste;
        
        const exposure = this.getWasteExposureScore(sector);
        const types = this.getWasteTypes(sector);
        const management = this.getWasteManagement(sector, wasteData);
        const circularity = wasteData ? this.calculateCircularity(wasteData) : undefined;
        const risks = this.identifyWasteRisks(sector);

        return {
            exposure,
            generation: wasteData?.total,
            types,
            management,
            circularity,
            risks
        };
    }

    // Helper methods para Transition Risk
    private getSectorTransitionRiskBase(sector: string): number {
        const riskMap: Record<string, number> = {
            'Oil & Gas': 5,
            'Mining': 4,
            'Transportation': 4,
            'Manufacturing (General)': 3,
            'Real Estate': 3,
            'Energy (Renewables)': 2,
            'Technology': 2,
            'Agriculture': 3,
            'Retail': 2
        };
        return riskMap[sector] || 3;
    }

    private assessPolicyRisk(country: string, sector: string): number {
        // Países con políticas climáticas más estrictas
        const strictCountries = ['Spain', 'EU'];
        const highRiskSectors = ['Oil & Gas', 'Mining', 'Transportation'];
        
        let score = 3;
        if (strictCountries.includes(country)) score += 1;
        if (highRiskSectors.includes(sector)) score += 1;
        
        return Math.min(5, score);
    }

    private assessTechnologyRisk(sector: string): number {
        const disruptionRisk: Record<string, number> = {
            'Transportation': 5, // Electrificación
            'Energy (Renewables)': 2, // Ya es tecnología disruptiva
            'Oil & Gas': 4,
            'Manufacturing (General)': 3,
            'Real Estate': 2,
            'Technology': 4, // Siempre disruptivo
            'Retail': 3
        };
        return disruptionRisk[sector] || 3;
    }

    private assessMarketRisk(sector: string, company: Company): number {
        // Sectores con cambios rápidos en demanda
        const volatileSectors = ['Oil & Gas', 'Transportation', 'Energy (Renewables)'];
        return volatileSectors.includes(sector) ? 4 : 3;
    }

    private assessReputationRisk(sector: string, company: Company): number {
        const highRepRiskSectors = ['Oil & Gas', 'Mining', 'Agriculture'];
        return highRepRiskSectors.includes(sector) ? 4 : 2;
    }

    private assessLegalRisk(country: string, sector: string): number {
        // Países con litigios climáticos activos
        const litigiousCountries = ['Spain', 'UK', 'US'];
        const highRiskSectors = ['Oil & Gas', 'Mining'];
        
        let score = 2;
        if (litigiousCountries.includes(country)) score += 1;
        if (highRiskSectors.includes(sector)) score += 1;
        
        return Math.min(5, score);
    }

    private getExposedSectors(company: Company): string[] {
        return [company.sector];
    }

    private getExposedGeographies(company: Company): string[] {
        return [company.country];
    }

    private getTransitionTimeline(sector: string, country: string): string {
        if (sector === 'Oil & Gas') return '2025-2030';
        if (sector === 'Transportation') return '2025-2035';
        if (country === 'Spain' || country === 'EU') return '2024-2030';
        return '2025-2040';
    }

    // Helper methods para Physical Risk
    private assessFloodRisk(country: string, sector: string): number {
        const highRiskCountries = ['Spain', 'Colombia'];
        const vulnerableSectors = ['Real Estate', 'Agriculture'];
        let score = 2;
        if (highRiskCountries.includes(country)) score += 1;
        if (vulnerableSectors.includes(sector)) score += 1;
        return Math.min(5, score);
    }

    private assessStormRisk(country: string, sector: string): number {
        const highRiskCountries = ['Mexico', 'Colombia'];
        return highRiskCountries.includes(country) ? 4 : 2;
    }

    private assessWildfireRisk(country: string, sector: string): number {
        const highRiskCountries = ['Spain'];
        const vulnerableSectors = ['Agriculture', 'Real Estate'];
        let score = 2;
        if (highRiskCountries.includes(country)) score += 2;
        if (vulnerableSectors.includes(sector)) score += 1;
        return Math.min(5, score);
    }

    private assessHeatwaveRisk(country: string, sector: string): number {
        const highRiskCountries = ['Spain', 'Mexico'];
        const vulnerableSectors = ['Agriculture', 'Real Estate'];
        let score = 2;
        if (highRiskCountries.includes(country)) score += 1;
        if (vulnerableSectors.includes(sector)) score += 1;
        return Math.min(5, score);
    }

    private assessSeaLevelRisk(country: string, sector: string): number {
        const coastalCountries = ['Spain', 'Mexico', 'Colombia'];
        const vulnerableSectors = ['Real Estate', 'Transportation'];
        let score = 1;
        if (coastalCountries.includes(country)) score += 2;
        if (vulnerableSectors.includes(sector)) score += 1;
        return Math.min(5, score);
    }

    private assessTemperatureRisk(country: string, sector: string): number {
        const highRiskCountries = ['Spain', 'Mexico'];
        return highRiskCountries.includes(country) ? 3 : 2;
    }

    private assessPrecipitationRisk(country: string, sector: string): number {
        const variableCountries = ['Spain', 'Colombia'];
        const vulnerableSectors = ['Agriculture'];
        let score = 2;
        if (variableCountries.includes(country)) score += 1;
        if (vulnerableSectors.includes(sector)) score += 1;
        return Math.min(5, score);
    }

    private assessWaterStressRisk(country: string, sector: string): number {
        const highStressCountries = ['Spain', 'Mexico'];
        const waterIntensiveSectors = ['Agriculture', 'Manufacturing (General)', 'Energy (Renewables)'];
        let score = 2;
        if (highStressCountries.includes(country)) score += 2;
        if (waterIntensiveSectors.includes(sector)) score += 1;
        return Math.min(5, score);
    }

    private assessPhysicalRiskGeographies(company: Company): ESGOverlay['physicalRisk']['geographies'] {
        return [{
            country: company.country,
            riskLevel: 3,
            riskType: 'Both',
            percentageOfOperations: 100
        }];
    }

    private assessPhysicalRiskAssets(company: Company, opportunity: Opportunity): ESGOverlay['physicalRisk']['assets'] {
        // Placeholder - debería venir de datos de la compañía
        return [];
    }

    // Helper methods para Water
    private getWaterExposureScore(sector: string, country: string): number {
        const waterIntensiveSectors = ['Agriculture', 'Manufacturing (General)', 'Energy (Renewables)'];
        const highStressCountries = ['Spain', 'Mexico'];
        
        let score = 2;
        if (waterIntensiveSectors.includes(sector)) score += 2;
        if (highStressCountries.includes(country)) score += 1;
        return Math.min(5, score);
    }

    private getWaterStressLevel(country: string): number {
        const stressMap: Record<string, number> = {
            'Spain': 4,
            'Mexico': 4,
            'Colombia': 2,
            'Turkey': 3
        };
        return stressMap[country] || 3;
    }

    private inferWaterSources(sector: string, country: string): ESGOverlay['naturalCapital']['water']['sources'] {
        const sources: ESGOverlay['naturalCapital']['water']['sources'] = [];
        
        if (sector === 'Agriculture') {
            sources.push({ type: 'Surface', percentage: 40, quality: 'Medium' });
            sources.push({ type: 'Groundwater', percentage: 50, quality: 'High' });
            sources.push({ type: 'Rainwater', percentage: 10, quality: 'High' });
        } else if (sector === 'Manufacturing (General)') {
            sources.push({ type: 'Municipal', percentage: 60, quality: 'High' });
            sources.push({ type: 'Surface', percentage: 30, quality: 'Medium' });
            sources.push({ type: 'Recycled', percentage: 10, quality: 'Medium' });
        } else {
            sources.push({ type: 'Municipal', percentage: 100, quality: 'High' });
        }
        
        return sources;
    }

    private identifyWaterRisks(
        country: string,
        sector: string,
        stressLevel: number
    ): ESGOverlay['naturalCapital']['water']['risks'] {
        const risks: ESGOverlay['naturalCapital']['water']['risks'] = [];
        
        if (stressLevel >= 4) {
            risks.push({
                type: 'Scarcity',
                severity: stressLevel,
                description: `Alto estrés hídrico en ${country}`,
                geographies: [country],
                timeline: 'Ongoing'
            });
        }
        
        if (sector === 'Agriculture' || sector === 'Manufacturing (General)') {
            risks.push({
                type: 'Regulatory',
                severity: 3,
                description: 'Regulaciones crecientes sobre uso de agua',
                geographies: [country]
            });
        }
        
        return risks;
    }

    private getWaterDependencies(sector: string): string[] {
        const dependencies: Record<string, string[]> = {
            'Agriculture': ['Irrigation', 'Livestock', 'Processing'],
            'Manufacturing (General)': ['Cooling', 'Processing', 'Cleaning'],
            'Energy (Renewables)': ['Cooling (CSP)', 'Hydroelectric'],
            'Real Estate': ['Sanitation', 'Cooling', 'Landscaping']
        };
        return dependencies[sector] || ['Operations'];
    }

    private getWaterImpacts(sector: string): string[] {
        const impacts: Record<string, string[]> = {
            'Agriculture': ['Water withdrawal', 'Contamination (pesticides)', 'Eutrophication'],
            'Manufacturing (General)': ['Water withdrawal', 'Discharge', 'Contamination'],
            'Energy (Renewables)': ['Water consumption (CSP)', 'Reservoir impacts']
        };
        return impacts[sector] || ['Water consumption'];
    }

    // Helper methods para Waste
    private getWasteExposureScore(sector: string): number {
        const wasteIntensiveSectors = ['Manufacturing (General)', 'Retail', 'Real Estate'];
        return wasteIntensiveSectors.includes(sector) ? 4 : 3;
    }

    private getWasteTypes(sector: string): ESGOverlay['naturalCapital']['waste']['types'] {
        const types: Record<string, ESGOverlay['naturalCapital']['waste']['types']> = {
            'Manufacturing (General)': [
                { type: 'Non-Hazardous', amount: 1000, unit: 'tonnes/year', treatment: 'Recycling', disposal: 'Landfill' },
                { type: 'Hazardous', amount: 50, unit: 'tonnes/year', treatment: 'Specialized', disposal: 'Authorized' }
            ],
            'Retail': [
                { type: 'Packaging', amount: 500, unit: 'tonnes/year', treatment: 'Recycling', disposal: 'Recycling' },
                { type: 'E-Waste', amount: 10, unit: 'tonnes/year', treatment: 'Recycling', disposal: 'Authorized' }
            ],
            'Real Estate': [
                { type: 'Construction', amount: 200, unit: 'tonnes/year', treatment: 'Recycling', disposal: 'Landfill' },
                { type: 'Operational', amount: 100, unit: 'tonnes/year', treatment: 'Recycling', disposal: 'Recycling' }
            ]
        };
        return types[sector] || [{ type: 'Non-Hazardous', amount: 100, unit: 'tonnes/year', treatment: 'Recycling', disposal: 'Landfill' }];
    }

    private getWasteManagement(
        sector: string,
        wasteData?: { total?: number; recycled?: number }
    ): ESGOverlay['naturalCapital']['waste']['management'] {
        return {
            reductionTarget: 20, // %
            recyclingRate: wasteData?.recycled ? (wasteData.recycled / wasteData.total * 100) : 50,
            circularityInitiatives: ['Waste reduction program', 'Recycling partnerships'],
            certifications: []
        };
    }

    private calculateCircularity(wasteData: { total?: number; recycled?: number }): number {
        if (!wasteData || !wasteData.total) return 0;
        return Math.round((wasteData.recycled || 0) / wasteData.total * 100);
    }

    private identifyWasteRisks(sector: string): ESGOverlay['naturalCapital']['waste']['risks'] {
        return [
            {
                type: 'Regulatory',
                severity: 3,
                description: 'Regulaciones crecientes sobre gestión de residuos',
                geographies: []
            },
            {
                type: 'Cost',
                severity: 2,
                description: 'Aumento de costos de disposición',
                geographies: []
            }
        ];
    }

    // Summary
    private generateSummary(
        company: Company,
        opportunity: Opportunity
    ): ESGOverlay['summary'] {
        return {
            topRisks: [
                'Transition risk alto en sector',
                'Water stress en geografía',
                'Waste management requirements'
            ],
            topOpportunities: [
                'Mejora en eficiencia energética',
                'Circular economy initiatives',
                'Water recycling programs'
            ],
            recommendedActions: [
                'Desarrollar plan de transición',
                'Implementar gestión de agua',
                'Mejorar circularidad de residuos'
            ]
        };
    }
}

export const esgOverlayEngine = new ESGOverlayEngine();
