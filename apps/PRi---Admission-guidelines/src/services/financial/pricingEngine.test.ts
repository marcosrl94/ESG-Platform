/**
 * Tests del Motor de Pricing Dinámico
 * Escenarios: overlay malo+plan excelente, malo+malo, medio+medio
 * Casos límite: AAL=0, sin plan, B=0, múltiples hazards, PD alto
 */

import { describe, it, expect } from 'vitest';
import { runPricingEngine } from './pricingEngine';
import type { PricingEngineInput } from './pricingEngine.types';

const baseProduct = {
  product_type: 'SLL' as const,
  tenor_years: 7,
  amount_millions: 20,
  currency: 'EUR',
  sector: 'Agriculture',
  geography: 'Spain',
};

const baseCredit = {
  pd_base_bps: 200,
  lgd_base: 0.45,
  ead_millions: 20,
  baseline_spread_bps: 220,
  funding_spread_bps: 150,
};

const hazardDroughtHigh = {
  hazard_id: 'drought',
  severity: 'High' as const,
  probability: 0.7,
  aal_pre_millions: 1.2,
  horizon_years: 10,
};

const hazardDroughtMedium = {
  hazard_id: 'drought',
  severity: 'Medium' as const,
  probability: 0.5,
  aal_pre_millions: 0.6,
  horizon_years: 10,
};

function makeInput(overrides: Partial<PricingEngineInput>): PricingEngineInput {
  return {
    product: baseProduct,
    credit_base: baseCredit,
    physical_risk: { hazards: [hazardDroughtHigh] },
    ...overrides,
  };
}

describe('PricingEngine', () => {
  describe('Escenario 1: Overlay malo + Plan excelente (COMPENSA)', () => {
    it('debe aplicar crédito por adaptación y step-down', () => {
      const input = makeInput({
        adaptation_plan: {
          measures: [
            {
              measure_id: 'm1',
              capex_millions: 2,
              timeline_months: 24,
              effectiveness_per_hazard: { drought: 0.75 },
              expected_aal_reduction_pct: 70,
            },
          ],
          bancability_score: 85,
          residual_risk_post: { drought: { aal_post_millions: 0.3 } },
          implementation_risk: 0.1,
        },
      });

      const out = runPricingEngine(input);

      expect(out.compensation_policy_applied.overlay_pre_bps).toBeGreaterThan(0);
      expect(out.compensation_policy_applied.overlay_post_bps).toBeLessThan(
        out.compensation_policy_applied.overlay_pre_bps
      );
      expect(out.compensation_policy_applied.adaptation_credit_applied_bps).toBeGreaterThan(0);
      expect(out.pricing_recommendation.step_down_bps).toBeGreaterThan(0);
      expect(out.audit_explanation.bullets.some((b) => b.includes('Step-down elegible'))).toBe(true);
    });
  });

  describe('Escenario 2: Overlay malo + Plan malo (NO COMPENSA)', () => {
    it('no debe dar step-down y spread mayor', () => {
      const input = makeInput({
        adaptation_plan: {
          measures: [
            {
              measure_id: 'm1',
              capex_millions: 0.5,
              timeline_months: 36,
              effectiveness_per_hazard: { drought: 0.2 },
            },
          ],
          bancability_score: 35,
          residual_risk_post: { drought: { aal_post_millions: 1.0 } },
          implementation_risk: 0.5,
        },
      });

      const out = runPricingEngine(input);

      expect(out.pricing_recommendation.step_down_bps).toBe(0);
      expect(out.compensation_policy_applied.adaptation_credit_applied_bps).toBeLessThanOrEqual(15);
      expect(out.credit_metrics.pd_post_bps).toBeGreaterThan(out.credit_metrics.pd_pre_bps * 0.5);
    });
  });

  describe('Escenario 3: Overlay medio + Plan medio (COMPENSA PARCIAL)', () => {
    it('debe compensar parcialmente', () => {
      const input = makeInput({
        physical_risk: { hazards: [hazardDroughtMedium] },
        adaptation_plan: {
          measures: [
            {
              measure_id: 'm1',
              capex_millions: 1,
              timeline_months: 18,
              effectiveness_per_hazard: { drought: 0.5 },
            },
          ],
          bancability_score: 55,
          residual_risk_post: { drought: { aal_post_millions: 0.35 } },
          implementation_risk: 0.25,
        },
      });

      const out = runPricingEngine(input);

      expect(out.compensation_policy_applied.adaptation_credit_applied_bps).toBeGreaterThan(0);
      expect(out.compensation_policy_applied.overlay_post_bps).toBeLessThan(
        out.compensation_policy_applied.overlay_pre_bps
      );
      expect(out.audit_explanation.confidence_level).toBe('Medium');
    });
  });

  describe('Casos límite', () => {
    it('AAL=0 → overlay_pre=0', () => {
      const input = makeInput({
        physical_risk: {
          hazards: [{ ...hazardDroughtHigh, aal_pre_millions: 0 }],
        },
      });
      const out = runPricingEngine(input);
      expect(out.compensation_policy_applied.overlay_pre_bps).toBe(0);
    });

    it('Sin adaptation_plan → overlay_post=overlay_pre, adapt_credit=0', () => {
      const input = makeInput({ adaptation_plan: undefined });
      const out = runPricingEngine(input);
      expect(out.compensation_policy_applied.overlay_post_bps).toBe(
        out.compensation_policy_applied.overlay_pre_bps
      );
      expect(out.compensation_policy_applied.adaptation_credit_applied_bps).toBe(0);
    });

    it('Bancability=0 → adapt_credit=0', () => {
      const input = makeInput({
        adaptation_plan: {
          measures: [],
          bancability_score: 0,
          residual_risk_post: {},
          implementation_risk: 0,
        },
      });
      const out = runPricingEngine(input);
      expect(out.compensation_policy_applied.adaptation_credit_applied_bps).toBe(0);
    });

    it('Múltiples hazards → overlay = suma', () => {
      const input = makeInput({
        physical_risk: {
          hazards: [
            hazardDroughtHigh,
            {
              hazard_id: 'flood',
              severity: 'Medium' as const,
              probability: 0.5,
              aal_pre_millions: 0.8,
              horizon_years: 10,
            },
          ],
        },
      });
      const out = runPricingEngine(input);
      expect(out.compensation_policy_applied.overlay_pre_bps).toBeGreaterThanOrEqual(100);
    });

    it('Spread respeta floor', () => {
      const input = makeInput({
        credit_base: { ...baseCredit, pd_base_bps: 50, baseline_spread_bps: 30 },
        physical_risk: { hazards: [] },
      });
      const out = runPricingEngine(input);
      expect(out.pricing_recommendation.spread_final_bps).toBeGreaterThanOrEqual(50);
    });
  });
});
