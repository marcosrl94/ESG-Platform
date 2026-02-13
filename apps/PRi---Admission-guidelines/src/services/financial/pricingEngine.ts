/**
 * Motor de Pricing Dinámico para Financiación Sostenible
 * Integra riesgo físico → overlay → compensación por adaptación
 */

import {
  type PricingEngineInput,
  type PricingEngineOutput,
  type HazardInput,
  type InternalRules,
  type AdaptationPlanInput,
} from './pricingEngine.types';
import {
  HAZARD_ALPHA,
  SEVERITY_WEIGHT,
  HORIZON_FACTOR,
  DEFAULT_RULES,
} from './pricingEngine.config';

function getAlpha(hazardId: string): number {
  return HAZARD_ALPHA[hazardId] ?? HAZARD_ALPHA.default;
}

function getHorizonFactor(years?: number): number {
  if (!years) return 1;
  return HORIZON_FACTOR[years] ?? 1;
}

/**
 * Overlay PRE-adaptación. Evita doble contabilización: AAL→ΔPD.
 */
function computePdOverlayPre(
  hazards: HazardInput[],
  eadMillions: number,
  rules: InternalRules
): number {
  if (hazards.length === 0 || eadMillions <= 0) return 0;
  const cap = rules.overlay_cap_bps ?? DEFAULT_RULES.overlay_cap_bps;
  let total = 0;
  for (const h of hazards) {
    const aalShare = h.aal_pre_millions / eadMillions;
    const alpha = getAlpha(h.hazard_id);
    const sev = SEVERITY_WEIGHT[h.severity] ?? 1;
    const horizon = getHorizonFactor(h.horizon_years);
    const deltaBps = alpha * aalShare * 10000 * sev * horizon;
    total += deltaBps;
  }
  return Math.min(total, cap);
}

/**
 * Overlay POST-adaptación con effectiveness e implementation risk.
 */
function computePdOverlayPost(
  hazards: HazardInput[],
  adapt: AdaptationPlanInput | undefined,
  overlayPreBps: number,
  rules: InternalRules
): number {
  if (!adapt || hazards.length === 0) return overlayPreBps;
  const rhoImpl = adapt.implementation_risk ?? 0;
  let overlayPost = 0;
  const sharePerHazard = overlayPreBps / hazards.length;
  for (const h of hazards) {
    const eff = adapt.measures.reduce(
      (acc, m) => Math.max(acc, m.effectiveness_per_hazard[h.hazard_id] ?? 0),
      0
    );
    const residual = adapt.residual_risk_post[h.hazard_id];
    const residualRatio = residual?.aal_post_millions != null && h.aal_pre_millions > 0
      ? residual.aal_post_millions / h.aal_pre_millions
      : 1 - eff * 0.8;
    const deltaPost = sharePerHazard * (1 - eff) * (1 - rhoImpl) + sharePerHazard * 0.2 * Math.min(residualRatio, 1);
    overlayPost += Math.max(0, deltaPost);
  }
  return Math.min(overlayPost, overlayPreBps * 1.2);
}

/**
 * Crédito por bancabilidad. Con cap para no sobre-compensar.
 */
function computeAdaptationCredit(
  bancability: number,
  overlayPreBps: number,
  rules: InternalRules
): number {
  if (bancability <= 0) return 0;
  const beta = rules.beta_bancability ?? DEFAULT_RULES.beta_bancability;
  const capBps = rules.adaptation_credit_cap_bps ?? DEFAULT_RULES.adaptation_credit_cap_bps;
  const maxPctOverlay = DEFAULT_RULES.adaptation_credit_max_pct_of_overlay;
  let rawCredit = beta * (bancability / 100) * overlayPreBps;
  if (bancability < 50) rawCredit *= 0.25; // plan malo: crédito mínimo
  return Math.min(
    Math.min(rawCredit, capBps),
    overlayPreBps * maxPctOverlay
  );
}

/**
 * Step-down elegibilidad: B≥70 y overlay_post < 50% overlay_pre.
 */
function computeStepDown(
  adaptationCreditBps: number,
  bancability: number,
  overlayPreBps: number,
  overlayPostBps: number,
  pdPostBps: number,
  rules: InternalRules
): number {
  const pdRed = rules.pd_red_threshold_bps ?? DEFAULT_RULES.pd_red_threshold_bps;
  if (pdPostBps >= pdRed) return 0;
  if (bancability < DEFAULT_RULES.step_down_eligibility_bancability_min) return 0;
  if (overlayPreBps > 0 && overlayPostBps / overlayPreBps > DEFAULT_RULES.step_down_eligibility_overlay_reduction_min) {
    return 0; // overlay no reducido suficiente
  }
  const cap = rules.step_down_cap_bps ?? DEFAULT_RULES.step_down_cap_bps;
  return Math.min(adaptationCreditBps * 0.5, cap);
}

/**
 * Pricing agregador con floors/ceilings.
 */
function pricingAggregator(
  baseSpreadBps: number,
  overlayPostBps: number,
  adaptationCreditBps: number,
  rhoImpl: number,
  rules: InternalRules
): number {
  const factor = DEFAULT_RULES.climate_addon_factor;
  const implPenaltyMax = DEFAULT_RULES.implementation_risk_penalty_max_bps;
  const floor = rules.spread_floor_bps ?? DEFAULT_RULES.spread_floor_bps;
  const ceiling = rules.spread_ceiling_bps ?? DEFAULT_RULES.spread_ceiling_bps;

  const climateAddon = overlayPostBps * factor;
  const implPenalty = rhoImpl * implPenaltyMax;
  let spread = baseSpreadBps + climateAddon - adaptationCreditBps + implPenalty;
  return Math.max(floor, Math.min(spread, ceiling));
}

/**
 * Construye traceabilidad hazard → AAL → ΔPD.
 */
function buildTraceability(
  hazards: HazardInput[],
  overlayPreBps: number,
  overlayPostBps: number
): PricingEngineOutput['audit_explanation']['traceability'] {
  const share = hazards.length > 0 ? overlayPreBps / hazards.length : 0;
  return hazards.map((h) => ({
    hazard_id: h.hazard_id,
    aal_pre: h.aal_pre_millions,
    delta_pd_bps: share,
  }));
}

/**
 * Motor principal.
 */
export function runPricingEngine(input: PricingEngineInput): PricingEngineOutput {
  const rules: InternalRules = { ...DEFAULT_RULES, ...input.internal_rules };
  const { product, credit_base, physical_risk } = input;
  const adapt = input.adaptation_plan;

  const ead = credit_base.ead_millions;
  const hazards = physical_risk.hazards;

  const overlayPreBps = computePdOverlayPre(hazards, ead, rules);
  const overlayPostBps = computePdOverlayPost(hazards, adapt, overlayPreBps, rules);

  const bancability = adapt?.bancability_score ?? 0;
  const adaptationCreditBps = computeAdaptationCredit(bancability, overlayPreBps, rules);
  const rhoImpl = adapt?.implementation_risk ?? 0;

  const pdPreBps = credit_base.pd_base_bps + overlayPreBps;
  const pdPostBps = credit_base.pd_base_bps + overlayPostBps;

  const baseSpread = credit_base.baseline_spread_bps;
  const spreadRecommended = pricingAggregator(
    baseSpread,
    overlayPostBps,
    adaptationCreditBps,
    rhoImpl,
    rules
  );

  const stepDownBps = computeStepDown(
    adaptationCreditBps,
    bancability,
    overlayPreBps,
    overlayPostBps,
    pdPostBps,
    rules
  );

  const elPre = (credit_base.pd_base_bps / 10000) * credit_base.lgd_base * ead;
  const elPost = (pdPostBps / 10000) * credit_base.lgd_base * ead;

  const decomposition = {
    funding_bps: credit_base.funding_spread_bps ?? baseSpread * 0.5,
    base_margin_bps: baseSpread * 0.5,
    credit_risk_premium_bps: (credit_base.pd_base_bps / 10000) * 500, // proxy
    climate_addon_bps: overlayPostBps * DEFAULT_RULES.climate_addon_factor,
    adaptation_credit_bps: adaptationCreditBps,
  };

  const bullets: string[] = [
    `PD base: ${credit_base.pd_base_bps} bps; overlay físico pre: ${overlayPreBps.toFixed(0)} bps`,
    `Overlay post-adaptación: ${overlayPostBps.toFixed(0)} bps (effectiveness + implementation risk)`,
    bancability > 0
      ? `Crédito por bancabilidad (B=${bancability}): −${adaptationCreditBps.toFixed(0)} bps`
      : 'Sin plan de adaptación verificable',
    stepDownBps > 0
      ? `Step-down elegible: −${stepDownBps} bps (B≥70, overlay reducido)`
      : 'Step-down no aplicable',
  ];

  return {
    pricing_recommendation: {
      spread_recommended_bps: spreadRecommended,
      spread_final_bps: spreadRecommended,
      step_down_bps: stepDownBps,
      step_up_bps: rules.step_up_bps ?? DEFAULT_RULES.step_up_bps,
      decomposition,
    },
    credit_metrics: {
      pd_pre_bps: pdPreBps,
      pd_post_bps: pdPostBps,
      lgd_pre: credit_base.lgd_base,
      lgd_post: credit_base.lgd_base,
      el_pre_millions: elPre,
      el_post_millions: elPost,
    },
    structure: {
      covenants: ['Cumplimiento SPT', 'Reporting semestral clima', 'Evidencia de medidas implementadas'],
      spt_kpis: [
        { kpi_id: 'SPT1', target_by_year: { 1: 'Baseline', 2: '+5%', 3: '+10%' }, measurement_formula: 'YoY improvement' },
      ],
    },
    audit_explanation: {
      bullets,
      traceability: buildTraceability(hazards, overlayPreBps, overlayPostBps),
      data_quality: hazards.length > 0 ? 'Moderate' : 'Low',
      confidence_level: bancability >= 70 ? 'High' : bancability >= 50 ? 'Medium' : 'Low',
    },
    compensation_policy_applied: {
      overlay_pre_bps: overlayPreBps,
      overlay_post_bps: overlayPostBps,
      adaptation_credit_applied_bps: adaptationCreditBps,
      capped_reason:
        adaptationCreditBps >= (rules.adaptation_credit_cap_bps ?? DEFAULT_RULES.adaptation_credit_cap_bps)
          ? 'Cap adaptation credit'
          : undefined,
    },
  };
}
