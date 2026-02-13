/**
 * Motor de Pricing Dinámico — Tipos y esquemas I/O
 * Lead Quant + Credit Risk Architect | Sustainable Finance
 */

export type ProductType =
  | 'SLL'
  | 'Green Loan'
  | 'Transition Loan'
  | 'Capex Loan'
  | 'Project Finance'
  | 'RCF_SPT'
  | 'Factoring Sustainable'
  | 'Confirming Sustainable';

export type Severity = 'Low' | 'Medium' | 'High';

export interface ProductInput {
  product_type: ProductType;
  tenor_years: number;
  amount_millions: number;
  currency?: string;
  collateral_type?: string;
  amortization?: string;
  seniority?: string;
  sector?: string;
  geography?: string;
}

export interface CreditBaseInput {
  pd_base_bps: number;
  lgd_base: number;
  ead_millions: number;
  rating?: string;
  dscr?: number;
  icr?: number;
  volatility_proxy?: number;
  baseline_spread_bps: number;
  funding_spread_bps?: number;
}

export interface HazardInput {
  hazard_id: string;
  severity: Severity;
  probability: number;
  aal_pre_millions: number;
  channel_ops_pct?: number;
  channel_supply_chain_pct?: number;
  channel_demand_pct?: number;
  horizon_years?: number;
}

export interface MeasureInput {
  measure_id: string;
  capex_millions: number;
  timeline_months: number;
  effectiveness_per_hazard: Record<string, number>;
  expected_aal_reduction_pct?: number;
  opex_impact_pct?: number;
  dependencies?: string[];
}

export interface ResidualRiskPost {
  aal_post_millions: number;
  confidence_lower?: number;
  confidence_upper?: number;
}

export interface AdaptationPlanInput {
  measures: MeasureInput[];
  bancability_score: number; // 0-100
  residual_risk_post: Record<string, ResidualRiskPost>;
  implementation_risk: number; // 0-1
}

export interface InternalRules {
  spread_floor_bps?: number;
  spread_ceiling_bps?: number;
  step_down_cap_bps?: number;
  step_up_bps?: number;
  overlay_cap_bps?: number;
  adaptation_credit_cap_bps?: number;
  pd_red_threshold_bps?: number;
  beta_bancability?: number;
}

export interface PricingEngineInput {
  product: ProductInput;
  credit_base: CreditBaseInput;
  physical_risk: {
    hazards: HazardInput[];
    hazard_pd_overlay_mapping?: Record<string, number>;
  };
  adaptation_plan?: AdaptationPlanInput;
  internal_rules?: InternalRules;
}

export interface PricingDecomposition {
  funding_bps: number;
  base_margin_bps: number;
  credit_risk_premium_bps: number;
  climate_addon_bps: number;
  adaptation_credit_bps: number;
}

export interface PricingRecommendation {
  spread_recommended_bps: number;
  spread_final_bps: number;
  step_down_bps: number;
  step_up_bps: number;
  spt_triggers?: Array<{ kpi: string; target: string; trigger: string }>;
  decomposition: PricingDecomposition;
}

export interface CreditMetrics {
  pd_pre_bps: number;
  pd_post_bps: number;
  lgd_pre: number;
  lgd_post: number;
  el_pre_millions: number;
  el_post_millions: number;
  rwa_impact_pct?: number;
}

export interface SPTKpi {
  kpi_id: string;
  target_by_year: Record<number, string>;
  measurement_formula: string;
}

export interface AuditTraceability {
  hazard_id: string;
  aal_pre: number;
  delta_pd_bps: number;
  effectiveness?: number;
  aal_post?: number;
}

export interface CompensationPolicyApplied {
  overlay_pre_bps: number;
  overlay_post_bps: number;
  adaptation_credit_applied_bps: number;
  capped_reason?: string;
}

export interface PricingEngineOutput {
  pricing_recommendation: PricingRecommendation;
  credit_metrics: CreditMetrics;
  structure: {
    covenants: string[];
    spt_kpis: SPTKpi[];
  };
  audit_explanation: {
    bullets: string[];
    traceability: AuditTraceability[];
    data_quality: string;
    confidence_level: string;
  };
  compensation_policy_applied: CompensationPolicyApplied;
}
