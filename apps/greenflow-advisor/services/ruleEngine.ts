import { 
  CaseInput, 
  Recommendation, 
  RecommendationType, 
  ScoreBreakdown, 
  DealPurpose, 
  ProductPreference,
  KPI,
  ProposedKPI,
  ClientType,
  EligibilityCriteria,
  VerificationRequirement,
  PricingMechanism
} from '../types';
import { EXCLUDED_SECTORS, KPI_CATALOG, GENERIC_KPIS, UOP_TAXONOMY, RISK_TO_PURPOSE_MAP } from '../data/catalogs';
import { 
  LOAN_KPI_CRITERIA, 
  BOND_KPI_CRITERIA,
  generatePricingMechanism,
  generateVerificationRequirements,
  validateKPIs
} from '../data/kpi_linked_criteria';

export class RuleEngine {
  
  public evaluate(input: CaseInput): Recommendation {
    const score = this.calculateScore(input);
    const recommendationType = this.determineType(score, input);
    
    // Suggest Mechanics
    const suggestedKPIs = recommendationType === RecommendationType.SLL 
      ? this.suggestKPIs(input.sector, input.availableKPIs) 
      : undefined;

    const suggestedUoPCategories = recommendationType === RecommendationType.GREEN_LOAN 
      ? this.matchUoP(input.projectDescription, input.esgProfile, input.sector) 
      : undefined;

    const financeablePurposes = this.deriveFinanceablePurposes(input);
    const channelingProduct = this.determineChanneling(input, recommendationType);
    const generatedPitch = this.generatePitch(input, recommendationType, channelingProduct, financeablePurposes);
    const bbvaStandardsCodes = this.deriveBBVAStandards(input, suggestedUoPCategories);
    
    // Enhanced BBVA Compliance Fields
    const eligibilityCriteria = this.buildEligibilityCriteria(input, recommendationType, suggestedKPIs, suggestedUoPCategories);
    const verificationRequirements = recommendationType === RecommendationType.SLL || recommendationType === RecommendationType.SLL_BOND
      ? generateVerificationRequirements(
          channelingProduct.includes('Bond') ? 'Bond' : 'Loan',
          input.amount,
          input.clientType
        )
      : undefined;
    const pricingMechanism = (recommendationType === RecommendationType.SLL || recommendationType === RecommendationType.SLL_BOND)
      ? generatePricingMechanism(
          channelingProduct.includes('Bond') ? 'Bond' : 'Loan',
          input.amount,
          3 // Default maturity, should be configurable
        )
      : undefined;
    const documentationRequirements = this.deriveDocumentationRequirements(input, recommendationType, suggestedUoPCategories);

    return {
      primary: recommendationType,
      alternatives: this.getAlternatives(recommendationType),
      score,
      rationale: this.generateRationale(recommendationType, score, input),
      suggestedKPIs,
      suggestedUoPCategories,
      confidence: Math.abs(score.uopScore - score.sllScore) > 20 ? 'High' : 'Medium',
      generatedPitch,
      channelingProduct,
      financeablePurposes,
      bbvaStandardsCodes,
      eligibilityCriteria,
      verificationRequirements,
      pricingMechanism,
      documentationRequirements
    };
  }

  private calculateScore(input: CaseInput): ScoreBreakdown {
    const breakdown: ScoreBreakdown = {
      uopScore: 0,
      sllScore: 0,
      uopSignals: [],
      sllSignals: [],
      eligibilityGate: true
    };

    // 1. Exclusion Gate
    if (EXCLUDED_SECTORS.includes(input.sector)) {
      breakdown.eligibilityGate = false;
      breakdown.gateReason = `Sector '${input.sector}' is on the Exclusion List.`;
      return breakdown;
    }

    // 2. Purpose Scoring
    if (input.purpose === DealPurpose.CAPEX) {
      breakdown.uopScore += 50;
      breakdown.uopSignals.push("Purpose is Capex (High Use of Proceeds affinity)");
    } else if (input.purpose === DealPurpose.REFINANCING) {
        breakdown.uopScore += 20;
        breakdown.sllScore += 20;
        breakdown.uopSignals.push("Refinancing allows Green Loan if underlying asset is green");
    } else {
      breakdown.sllScore += 50;
      breakdown.sllSignals.push("General Purpose / Opex favors SLL structure");
    }

    // 3. ESG Risk Overlay (New Logic)
    // High Transition Risk usually requires CAPEX to fix -> Boost UoP
    if (input.esgProfile.transitionRisk >= 4) {
        breakdown.uopScore += 15;
        breakdown.uopSignals.push("High Transition Risk implies need for Capex (UoP) to decarbonize");
    }
    // High General Governance or Social risk -> SLL often used to drive behavior change
    if (input.esgProfile.socialRisk >= 4 || input.esgProfile.governanceScore <= 2) {
        breakdown.sllScore += 15;
        breakdown.sllSignals.push("Critical Social/Gov gaps can be targeted via SLL SPTs");
    }

    // 4. Data Readiness (KPIs)
    if (input.availableKPIs.length > 0) {
      breakdown.sllScore += 30;
      breakdown.sllSignals.push("Client has tracked ESG KPIs available");
    } else {
      breakdown.uopScore += 10;
      breakdown.uopSignals.push("No specific KPIs listed, SLL harder to structure");
    }

    // 5. Preferences
    if (input.preference === ProductPreference.SIMPLICITY) {
        breakdown.uopScore += 10;
        breakdown.uopSignals.push("Simplicity preference favors Standard Green Loan");
    }
    if (input.preference === ProductPreference.MAX_SUSTAINABILITY) {
        breakdown.sllScore += 10;
    }

    return breakdown;
  }

  private determineType(score: ScoreBreakdown, input: CaseInput): RecommendationType {
    if (!score.eligibilityGate) return RecommendationType.NOT_ELIGIBLE;
    
    // Transition sectors logic - Oil & Gas typically needs SLL for transition
    if (input.sector === 'Oil & Gas') return RecommendationType.SLL;
    
    // Clear winner scenarios
    const scoreDiff = Math.abs(score.uopScore - score.sllScore);
    if (score.uopScore > score.sllScore + 10) return RecommendationType.GREEN_LOAN;
    if (score.sllScore > score.uopScore + 10) return RecommendationType.SLL;
    
    // Ambiguous - both viable, default to UoP if CAPEX, SLL if general purpose
    if (scoreDiff <= 10) {
      return input.purpose === DealPurpose.CAPEX 
        ? RecommendationType.GREEN_LOAN 
        : RecommendationType.SLL;
    }
    
    return RecommendationType.AMBIGUOUS;
  }

  private getAlternatives(primary: RecommendationType): RecommendationType[] {
    if (primary === RecommendationType.NOT_ELIGIBLE) return [];
    if (primary === RecommendationType.GREEN_LOAN) return [RecommendationType.SLL];
    if (primary === RecommendationType.SLL) return [RecommendationType.GREEN_LOAN];
    return [RecommendationType.GREEN_LOAN, RecommendationType.SLL];
  }

  private generateRationale(type: RecommendationType, score: ScoreBreakdown, input: CaseInput): string {
    if (type === RecommendationType.NOT_ELIGIBLE) return score.gateReason || "Not Eligible";
    if (type === RecommendationType.GREEN_LOAN) {
      return `Recommended Green Loan (UoP). The client faces high ${input.esgProfile.transitionRisk >= 4 ? 'transition risk' : 'asset investment needs'}, best addressed by ring-fencing funds for green assets.`;
    }
    if (type === RecommendationType.SLL) {
      return `Recommended Sustainability Linked Loan (SLL). Given the General Corporate purpose and data availability, linking margin to ESG performance incentivizes the required transition strategy.`;
    }
    return "Both structures are viable.";
  }

  private suggestKPIs(sector: string, availableIds: string[]): ProposedKPI[] {
    const catalog = KPI_CATALOG[sector] || GENERIC_KPIS;
    
    // Si hay KPIs disponibles del cliente, usarlos primero
    let matches = catalog.filter(k => availableIds.includes(k.id));
    
    // Si no hay matches, tomar los primeros 2-3 más relevantes del catálogo
    if (matches.length === 0) {
      matches = catalog.slice(0, Math.min(3, catalog.length));
    }
    
    // Limitar a máximo 5 KPIs según criterios BBVA
    matches = matches.slice(0, 5);
    
    return matches.map((k, index) => {
      // Determinar materialidad según sector y tipo de KPI
      let materiality: 'Critical' | 'High' | 'Medium' | 'Low' = 'Medium';
      let alignment: 'EU Taxonomy' | 'SDG' | 'SBTi' | 'Other' = 'SDG';
      
      if (k.category === 'Emissions' || k.category === 'Energy') {
        materiality = 'Critical';
        alignment = 'SBTi';
      } else if (k.category === 'Water' || k.category === 'Circular Economy') {
        materiality = 'High';
        alignment = 'EU Taxonomy';
      } else if (k.category === 'Biodiversity') {
        materiality = 'High';
        alignment = 'EU Taxonomy';
      } else if (k.category === 'Social') {
        materiality = 'High';
        alignment = 'SDG';
      }
      
      // Generar SPTs más ambiciosos según criterios BBVA
      // El primer KPI debe ser el más ambicioso (al menos 5% reducción)
      const baseReduction = index === 0 ? 5 : index === 1 ? 4 : 3;
      
      return {
        ...k,
        baseline: 'TBD (2023)',
        sptYear1: `-${baseReduction}%`,
        sptYear2: `-${baseReduction * 2}%`,
        sptYear3: `-${baseReduction * 3}%`,
        materiality,
        alignment,
        verificationRequired: true,
        verificationTier: index === 0 ? 'Tier I' as const : 'Tier II' as const
      };
    });
  }

  private matchUoP(desc: string, esgProfile: { transitionRisk?: number; physicalRisk?: number; natureRisk?: number }, sector: string): string[] {
    const categories = new Set<string>();
    const d = desc.toLowerCase();

    // -- Advanced Keywords Matching --
    if (d.includes('hydrogen') || d.includes('electrolyzer')) categories.add('Green Hydrogen');
    if (d.includes('data center') || d.includes('server') || d.includes('cloud')) categories.add('ICT / Data Centers');
    if (d.includes('waste') || d.includes('recycling') || d.includes('compost')) categories.add('Waste Management');
    if (d.includes('forest') || d.includes('planting') || d.includes('timber')) categories.add('Forestry');
    if (d.includes('battery') || d.includes('storage')) categories.add('Energy Storage');
    if (d.includes('transmission') || d.includes('grid') || d.includes('interconnection')) categories.add('Energy Transmission');

    // -- Standard Matching --
    if (d.includes('water') || d.includes('treatment')) categories.add('Sustainable Water Management');
    if (d.includes('building') || d.includes('construction') || d.includes('renovation') || sector === 'Real Estate') categories.add('Green Buildings');
    
    // -- Risk Based Injections --
    if (esgProfile.natureRisk >= 4) categories.add('Biodiversity Conservation');
    if (esgProfile.physicalRisk >= 4 && !categories.has('Green Buildings')) categories.add('Green Buildings'); // Proxies for adaptation
    
    // Default Fallback
    if (categories.size === 0) {
        if (sector === 'Energy (Renewables)') categories.add('Renewable Energy');
        else if (sector === 'Transportation') categories.add('Clean Transportation');
        else categories.add('Energy Efficiency');
    }

    return Array.from(categories);
  }

  private deriveFinanceablePurposes(input: CaseInput): string[] {
      const purposes: string[] = [];
      const profile = input.esgProfile;
      
      // Map risks to financeable purposes
      if (profile.transitionRisk >= 4) purposes.push(...RISK_TO_PURPOSE_MAP['transition']);
      if (profile.physicalRisk >= 4) purposes.push(...RISK_TO_PURPOSE_MAP['physical']);
      if (profile.natureRisk >= 4) purposes.push(...RISK_TO_PURPOSE_MAP['nature']);
      if (profile.socialRisk >= 4) purposes.push(...RISK_TO_PURPOSE_MAP['social']);

      if (purposes.length === 0) purposes.push("General Sustainability Capex");
      
      // Limit to 3 unique
      return Array.from(new Set(purposes)).slice(0, 3);
  }

  private determineChanneling(input: CaseInput, type: RecommendationType): string {
      if (input.clientType === ClientType.RETAIL) {
          return "Préstamo Estándar / Hipoteca";
      }
      
      if (input.clientType === ClientType.SME) {
          if (input.amount < 5) return "Préstamo Bilateral (Estandarizado)";
          if (input.amount < 50) return "Préstamo Bilateral (Personalizado)";
          return "Club Deal / Colocación Privada";
      }

      // Corporate logic según documento BBVA
      if (input.amount > 500) {
          return type === RecommendationType.SLL_BOND 
            ? "Bono Vinculado a la Sostenibilidad (Emisión Pública)" 
            : "Bono Verde/Sostenible (Emisión Pública)";
      }
      if (input.amount > 100) {
          return "Préstamo Sindicado";
      }
      if (input.amount > 50) {
          return "Club Deal / Colocación Privada";
      }
      
      return "Préstamo Corporativo Bilateral";
  }

  private generatePitch(input: CaseInput, type: RecommendationType, channeling: string, purposes: string[]): string {
      const riskFocus = input.esgProfile.transitionRisk >= 4 ? "desafíos de descarbonización" 
        : input.esgProfile.physicalRisk >= 4 ? "resiliencia a la adaptación climática"
        : input.esgProfile.natureRisk >= 4 ? "preservación del capital natural"
        : "liderazgo en sostenibilidad";

      const solution = type === RecommendationType.GREEN_LOAN || type === RecommendationType.SOCIAL_LOAN 
        ? "financiación vinculada a activos específicos" 
        : "estructura de incentivos vinculada a KPIs de sostenibilidad";
      
      const format = channeling.includes("Bond") || channeling.includes("Bono") 
        ? "colocación en mercados de capitales" 
        : "financiación bancaria";
      
      const complianceNote = type === RecommendationType.SLL || type === RecommendationType.SLL_BOND
        ? " Esta estructura cumple con los Principios LMA/ICMA de Préstamos/Bonos Vinculados a la Sostenibilidad, incluyendo mecanismo de ajuste de precio simétrico y verificación anual independiente."
        : " Esta estructura cumple con los estándares BBVA de elegibilidad para financiación sostenible, alineada con la Taxonomía Europea y los Principios ICMA/LMA aplicables.";

      const pitch = `Para apoyar el objetivo estratégico de ${input.clientName} de abordar ${riskFocus}, proponemos un ${this.getProductNameInSpanish(type)} estructurado como ${channeling}.
      
Esta ${solution} se alinea con su hoja de ruta para financiar ${purposes.join(', ')}, optimizando su coste de capital a través de ${format}.${complianceNote}

Este enfoque demuestra una gobernanza ESG sólida a los grupos de interés mientras asegura la financiación necesaria para sus operaciones en el sector ${input.sector}.`;

      return pitch;
  }

  private getProductNameInSpanish(type: RecommendationType): string {
    const names: Record<RecommendationType, string> = {
      [RecommendationType.GREEN_LOAN]: 'Préstamo Verde (Uso de Fondos)',
      [RecommendationType.SLL]: 'Préstamo Vinculado a la Sostenibilidad (KPI-linked)',
      [RecommendationType.SOCIAL_LOAN]: 'Préstamo Social (Uso de Fondos)',
      [RecommendationType.SUSTAINABILITY_LOAN]: 'Préstamo de Sostenibilidad (Uso de Fondos)',
      [RecommendationType.SLL_BOND]: 'Bono Vinculado a la Sostenibilidad (KPI-linked)',
      [RecommendationType.SUPPLY_CHAIN_FINANCE]: 'Financiación de Cadena de Suministro (Vinculada a Sostenibilidad)',
      [RecommendationType.INVESTMENT_PRODUCT]: 'Producto de Inversión (Promueve Sostenibilidad)',
      [RecommendationType.NOT_ELIGIBLE]: 'No Elegible',
      [RecommendationType.AMBIGUOUS]: 'Ambiguo / Requiere Revisión'
    };
    return names[type] || type;
  }

  private deriveBBVAStandards(input: CaseInput, categories?: string[]): string[] {
      // Logic mapping categories to standard codes
      const codes: string[] = [];
      if (categories) {
          if (categories.includes('Renewable Energy')) codes.push('RBGR0101');
          if (categories.includes('Green Buildings')) codes.push('RBGR0308');
          if (categories.includes('Sustainable Water Management')) codes.push('RBGR0405');
          if (categories.includes('Green Hydrogen')) codes.push('RBGR0105');
          if (categories.includes('Energy Transmission')) codes.push('RBGR0104');
          if (categories.includes('Energy Storage')) codes.push('RBGR0106');
          if (categories.includes('ICT / Data Centers')) codes.push('RBGR0220');
          if (categories.includes('Waste Management')) codes.push('RBGR0501');
          if (categories.includes('Forestry')) codes.push('RBGR0402');
          if (categories.includes('Biodiversity Conservation')) codes.push('RBGR0402');
      }
      return codes;
  }

  private buildEligibilityCriteria(
    input: CaseInput,
    type: RecommendationType,
    kpis?: ProposedKPI[],
    uopCategories?: string[]
  ): EligibilityCriteria {
    const criteria: EligibilityCriteria = {
      useOfFunds: type === RecommendationType.GREEN_LOAN || type === RecommendationType.SOCIAL_LOAN,
      kpiLinked: type === RecommendationType.SLL || type === RecommendationType.SLL_BOND,
      clientSustainable: false, // Se evalúa según eje cliente
      complianceNotes: []
    };

    if (criteria.useOfFunds && uopCategories && uopCategories.length > 0) {
      criteria.complianceNotes?.push(`Elegible para categorías: ${uopCategories.join(', ')}`);
    }

    if (criteria.kpiLinked && kpis && kpis.length > 0) {
      const validation = validateKPIs(kpis, type === RecommendationType.SLL_BOND ? 'Bond' : 'Loan');
      if (!validation.valid) {
        criteria.complianceNotes?.push(`Advertencias KPI: ${validation.errors.join('; ')}`);
      } else {
        criteria.complianceNotes?.push(`KPIs validados según Principios ${type === RecommendationType.SLL_BOND ? 'ICMA' : 'LMA'}`);
      }
    }

    return criteria;
  }

  private deriveDocumentationRequirements(
    input: CaseInput,
    type: RecommendationType,
    uopCategories?: string[]
  ): string[] {
    const docs: string[] = [];

    if (type === RecommendationType.GREEN_LOAN || type === RecommendationType.SOCIAL_LOAN) {
      docs.push('Second Party Opinion (SPO) o validación interna según tamaño');
      docs.push('Documentación técnica del proyecto');
      docs.push('Plan de seguimiento y reporting anual');
      if (uopCategories?.includes('Green Buildings')) {
        docs.push('Energy Performance Certificate (EPC)');
      }
      if (uopCategories?.includes('Renewable Energy')) {
        docs.push('Grid connection agreement');
        docs.push('Technical specifications of equipment');
      }
    }

    if (type === RecommendationType.SLL || type === RecommendationType.SLL_BOND) {
      docs.push('Sustainability Framework del cliente');
      docs.push('SPO recomendada (Tier I/II según tamaño)');
      docs.push('Documentación contractual con cláusulas SLLP');
      docs.push('Plan de verificación anual de KPIs');
      docs.push('Mecanismo de ajuste de precio documentado');
    }

    return docs;
  }
}

export const ruleEngine = new RuleEngine();