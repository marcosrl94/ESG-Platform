/**
 * Servicio para gestionar el perfil maestro de clientes/filiales
 * Centraliza información de sostenibilidad y exposición por sectores
 */

import { CompanyMasterProfile, SectorExposure, OpportunitySummary, CompanyStatistics } from '../types/company';
import { Company, Opportunity } from '../types/circular';
import { Case } from '../types';

export class CompanyService {
    /**
     * Obtiene el perfil maestro completo de una compañía
     */
    public getCompanyMasterProfile(
        company: Company,
        opportunities: Opportunity[],
        cases: Case[]
    ): CompanyMasterProfile {
        const companyOpportunities = opportunities.filter(o => o.companyId === company.id);
        const companyCases = cases.filter(c => {
            // Asumimos que el Case tiene un campo companyId o clientName que coincide
            return c.inputs.clientName === company.legalName || 
                   c.inputs.clientName === company.tradingName;
        });

        // Construir exposición por sectores desde oportunidades y casos
        const sectorExposure = this.buildSectorExposure(company, companyOpportunities, companyCases);

        // Construir perfil ESG consolidado
        const esgProfile = this.buildConsolidatedESGProfile(company, companyCases);

        // Construir estadísticas
        const statistics = this.buildStatistics(companyOpportunities, companyCases);

        return {
            ...company,
            financials: {
                annualRevenue: company.onboardingData?.annualRevenue || 0,
                employees: company.onboardingData?.employees || 0,
                fiscalYearEnd: company.onboardingData?.fiscalYearEnd || '12-31',
                currency: 'EUR',
                lastUpdated: company.updatedAt
            },
            esgProfile,
            sectorExposure,
            opportunities: companyOpportunities.map(o => o.id),
            activeContracts: companyOpportunities
                .filter(o => o.stage === 'Contract' && o.status === 'Active')
                .map(o => o.id),
            activeAdvisory: companyOpportunities
                .filter(o => o.stage === 'Advisory' && o.status === 'Active')
                .map(o => o.id),
            history: this.buildHistory(companyOpportunities, companyCases),
            lastESGReview: company.updatedAt,
            riskRating: this.calculateRiskRating(esgProfile.riskProfile),
            sustainabilityRating: this.calculateSustainabilityRating(esgProfile)
        };
    }

    /**
     * Construye la exposición por sectores desde oportunidades y casos
     */
    private buildSectorExposure(
        company: Company,
        opportunities: Opportunity[],
        cases: Case[]
    ): SectorExposure[] {
        const sectorMap = new Map<string, SectorExposure>();

        // Empezar con el sector principal de la compañía
        if (company.sector) {
            sectorMap.set(company.sector, {
                id: `sector-${company.sector}`,
                sector: company.sector,
                industry: company.industry,
                revenuePercentage: 100, // Por defecto, ajustar después
                geographies: [company.country],
                opportunities: [],
                status: 'Active',
                lastUpdated: company.updatedAt
            });
        }

        // Agregar sectores desde casos
        cases.forEach(c => {
            const sector = c.inputs.sector;
            if (!sectorMap.has(sector)) {
                sectorMap.set(sector, {
                    id: `sector-${sector}`,
                    sector: sector,
                    revenuePercentage: 0,
                    geographies: [c.inputs.country],
                    opportunities: [],
                    status: 'Active',
                    lastUpdated: c.updatedAt
                });
            }

            const exposure = sectorMap.get(sector)!;
            // Agregar geografía si no existe
            if (!exposure.geographies.includes(c.inputs.country)) {
                exposure.geographies.push(c.inputs.country);
            }
        });

        // Agregar sectores desde oportunidades
        opportunities.forEach(o => {
            // Si la oportunidad tiene sector asociado
            const sector = this.extractSectorFromOpportunity(o);
            if (sector && sectorMap.has(sector)) {
                const exposure = sectorMap.get(sector)!;
                if (!exposure.opportunities.includes(o.id)) {
                    exposure.opportunities.push(o.id);
                }
            }
        });

        // Calcular porcentajes de revenue (simplificado - en producción vendría de datos reales)
        const totalSectors = sectorMap.size;
        sectorMap.forEach((exposure, sector) => {
            if (totalSectors > 1) {
                // Distribución aproximada
                exposure.revenuePercentage = Math.round(100 / totalSectors);
            }
        });

        return Array.from(sectorMap.values());
    }

    /**
     * Construye el perfil ESG consolidado desde casos y datos de la compañía
     */
    private buildConsolidatedESGProfile(
        company: Company,
        cases: Case[]
    ): CompanyMasterProfile['esgProfile'] {
        // Si hay casos, consolidar sus perfiles ESG
        if (cases.length > 0) {
            const riskProfiles = cases
                .map(c => c.inputs.esgProfile)
                .filter(p => p !== undefined);

            if (riskProfiles.length > 0) {
                const avgTransitionRisk = this.average(riskProfiles.map(p => p.transitionRisk || 3));
                const avgPhysicalRisk = this.average(riskProfiles.map(p => p.physicalRisk || 3));
                const avgNatureRisk = this.average(riskProfiles.map(p => p.natureRisk || 3));
                const avgSocialRisk = this.average(riskProfiles.map(p => p.socialRisk || 3));
                const avgGovernance = this.average(riskProfiles.map(p => p.governanceScore || 3));

                // Consolidar materialidad
                const materialityMap = new Map<string, any>();
                cases.forEach(c => {
                    if (c.inputs.esgProfile.materialityMatrix) {
                        c.inputs.esgProfile.materialityMatrix.forEach(m => {
                            const existing = materialityMap.get(m.topicId);
                            if (!existing || existing.impactScore < m.impactScore) {
                                materialityMap.set(m.topicId, m);
                            }
                        });
                    }
                });

                const maturityScores = cases
                    .map(c => c.inputs.esgProfile.maturityScore || c.inputs.esgProfile.overallMaturityScore)
                    .filter(s => s !== undefined) as number[];

                return {
                    riskProfile: {
                        transitionRisk: Math.round(avgTransitionRisk),
                        physicalRisk: Math.round(avgPhysicalRisk),
                        natureRisk: Math.round(avgNatureRisk),
                        socialRisk: Math.round(avgSocialRisk),
                        governanceScore: Math.round(avgGovernance)
                    },
                    materialityMatrix: Array.from(materialityMap.values()),
                    maturityScore: maturityScores.length > 0 
                        ? Math.round(this.average(maturityScores))
                        : undefined,
                    maturityLevel: this.getMaturityLevel(maturityScores.length > 0 ? this.average(maturityScores) : undefined),
                    lastUpdated: company.updatedAt
                };
            }
        }

        // Perfil por defecto si no hay casos
        return {
            riskProfile: {
                transitionRisk: 3,
                physicalRisk: 3,
                natureRisk: 3,
                socialRisk: 3,
                governanceScore: 3
            },
            materialityMatrix: [],
            lastUpdated: company.updatedAt
        };
    }

    /**
     * Construye estadísticas consolidadas
     */
    private buildStatistics(
        opportunities: Opportunity[],
        cases: Case[]
    ): CompanyStatistics {
        const activeOpportunities = opportunities.filter(o => 
            o.status === 'Active' || o.status === 'In Negotiation'
        );
        const closedOpportunities = opportunities.filter(o => 
            o.status === 'Closed' || o.status === 'Archived'
        );

        const opportunitiesBySector: Record<string, number> = {};
        const volumeBySector: Record<string, number> = {};
        const opportunitiesByProduct: Record<string, number> = {};

        cases.forEach(c => {
            const sector = c.inputs.sector;
            opportunitiesBySector[sector] = (opportunitiesBySector[sector] || 0) + 1;
            volumeBySector[sector] = (volumeBySector[sector] || 0) + c.inputs.amount;

            if (c.recommendation?.primary) {
                const product = c.recommendation.primary;
                opportunitiesByProduct[product] = (opportunitiesByProduct[product] || 0) + 1;
            }
        });

        const amounts = cases.map(c => c.inputs.amount).filter(a => a > 0);

        return {
            totalOpportunities: opportunities.length,
            activeOpportunities: activeOpportunities.length,
            closedOpportunities: closedOpportunities.length,
            totalVolume: cases.reduce((sum, c) => sum + c.inputs.amount, 0),
            activeContracts: opportunities.filter(o => o.stage === 'Contract').length,
            activeAdvisory: opportunities.filter(o => o.stage === 'Advisory').length,
            opportunitiesBySector,
            volumeBySector,
            opportunitiesByProduct,
            firstOpportunityDate: opportunities.length > 0 
                ? opportunities.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())[0].createdAt
                : undefined,
            lastOpportunityDate: opportunities.length > 0
                ? opportunities.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0].createdAt
                : undefined,
            averageDealSize: amounts.length > 0 ? this.average(amounts) : undefined
        };
    }

    /**
     * Construye el historial de la compañía
     */
    private buildHistory(
        opportunities: Opportunity[],
        cases: Case[]
    ): CompanyMasterProfile['history'] {
        const history: CompanyMasterProfile['history'] = [];

        opportunities.forEach(o => {
            history.push({
                id: `hist-${o.id}`,
                date: o.createdAt,
                type: 'Opportunity Created',
                title: o.title,
                description: o.description,
                relatedId: o.id,
                relatedType: 'Opportunity',
                user: o.assignedTo
            });

            if (o.stage === 'Contract') {
                history.push({
                    id: `hist-contract-${o.id}`,
                    date: o.updatedAt,
                    type: 'Contract Signed',
                    title: `Contrato: ${o.title}`,
                    description: `Contrato firmado por €${o.amount}${o.currency}`,
                    relatedId: o.id,
                    relatedType: 'Contract',
                    user: o.assignedTo
                });
            }
        });

        cases.forEach(c => {
            if (c.inputs.esgProfile.materialityMatrix && c.inputs.esgProfile.materialityMatrix.length > 0) {
                history.push({
                    id: `hist-esg-${c.id}`,
                    date: c.updatedAt,
                    type: 'ESG Review',
                    title: `Revisión ESG: ${c.inputs.clientName}`,
                    description: `Análisis de materialidad completado`,
                    relatedId: c.id,
                    relatedType: 'Opportunity',
                    metadata: {
                        maturityScore: c.inputs.esgProfile.maturityScore
                    }
                });
            }
        });

        return history.sort((a, b) => 
            new Date(b.date).getTime() - new Date(a.date).getTime()
        );
    }

    /**
     * Extrae el sector de una oportunidad
     */
    private extractSectorFromOpportunity(opportunity: Opportunity): string | undefined {
        // En una implementación real, esto vendría de los datos de la oportunidad
        // Por ahora, intentamos inferirlo del título o descripción
        return undefined; // Placeholder
    }

    /**
     * Calcula el rating de riesgo
     */
    private calculateRiskRating(riskProfile: any): 'Low' | 'Medium' | 'High' | 'Very High' {
        const avgRisk = this.average([
            riskProfile.transitionRisk || 3,
            riskProfile.physicalRisk || 3,
            riskProfile.natureRisk || 3,
            riskProfile.socialRisk || 3,
            6 - (riskProfile.governanceScore || 3) // Invertir governance (mayor score = menor riesgo)
        ]);

        if (avgRisk <= 2) return 'Low';
        if (avgRisk <= 3) return 'Medium';
        if (avgRisk <= 4) return 'High';
        return 'Very High';
    }

    /**
     * Calcula el rating de sostenibilidad
     */
    private calculateSustainabilityRating(esgProfile: CompanyMasterProfile['esgProfile']): CompanyMasterProfile['sustainabilityRating'] {
        const maturityScore = esgProfile.maturityScore || 0;
        
        if (maturityScore >= 90) return 'A+';
        if (maturityScore >= 80) return 'A';
        if (maturityScore >= 70) return 'B+';
        if (maturityScore >= 60) return 'B';
        if (maturityScore >= 50) return 'C+';
        if (maturityScore >= 40) return 'C';
        return 'D';
    }

    /**
     * Obtiene el nivel de madurez
     */
    private getMaturityLevel(score?: number): 'Beginner' | 'Developing' | 'Advanced' | 'Leading' {
        if (!score) return 'Beginner';
        if (score < 40) return 'Beginner';
        if (score < 60) return 'Developing';
        if (score < 80) return 'Advanced';
        return 'Leading';
    }

    /**
     * Calcula el promedio de un array de números
     */
    private average(numbers: number[]): number {
        if (numbers.length === 0) return 0;
        return numbers.reduce((sum, n) => sum + n, 0) / numbers.length;
    }

    /**
     * Obtiene resúmenes de oportunidades para mostrar en el perfil
     */
    public getOpportunitySummaries(opportunities: Opportunity[], cases: Case[]): OpportunitySummary[] {
        return opportunities.map(o => {
            const relatedCase = cases.find(c => {
                // Buscar caso relacionado (simplificado)
                return c.inputs.clientName === o.title || 
                       c.id === o.id;
            });

            return {
                id: o.id,
                title: o.title,
                stage: o.stage,
                status: o.status,
                amount: o.amount,
                currency: o.currency,
                sector: relatedCase?.inputs.sector || 'Unknown',
                createdAt: o.createdAt,
                updatedAt: o.updatedAt,
                recommendation: relatedCase?.recommendation ? {
                    primary: relatedCase.recommendation.primary,
                    confidence: relatedCase.recommendation.confidence
                } : undefined
            };
        });
    }
}

export const companyService = new CompanyService();
