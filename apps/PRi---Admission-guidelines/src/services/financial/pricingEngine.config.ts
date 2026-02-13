/**
 * Tablas de configuración del Motor de Pricing Dinámico
 * Paramétrico: no hardcode, configurable por tablas
 */

import type { Severity } from './pricingEngine.types';

/** α hazard: sensibilidad overlay por tipo de hazard (AAL→ΔPD) */
export const HAZARD_ALPHA: Record<string, number> = {
  drought: 0.8,
  flood: 0.7,
  heat_stress: 0.6,
  wildfire: 0.9,
  coastal_flood: 0.75,
  storm: 0.65,
  default: 0.7,
};

/** Peso por severidad */
export const SEVERITY_WEIGHT: Record<Severity, number> = {
  Low: 0.5,
  Medium: 1.0,
  High: 1.5,
};

/** Factor por horizonte temporal */
export const HORIZON_FACTOR: Record<number, number> = {
  5: 0.8,
  10: 1.0,
  15: 1.1,
  20: 1.15,
  25: 1.2,
};

/** Límites de pricing */
export const DEFAULT_RULES = {
  spread_floor_bps: 50,
  spread_ceiling_bps: 500,
  step_down_cap_bps: 25,
  step_up_bps: 15,
  overlay_cap_bps: 150,
  adaptation_credit_cap_bps: 20,
  pd_red_threshold_bps: 1500, // 15%
  beta_bancability: 0.25,
  climate_addon_factor: 0.1, // 10 bps per 100 bps overlay
  implementation_risk_penalty_max_bps: 5,
  adaptation_credit_max_pct_of_overlay: 0.5,
  step_down_eligibility_bancability_min: 70,
  step_down_eligibility_overlay_reduction_min: 0.5,
};
