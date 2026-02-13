/**
 * @esg-platform/engines
 * Contratos y documentación de motores de negocio ESG.
 *
 * Implementaciones actuales (origen único por dominio):
 * - Pricing/Stress: apps/PRi---Admission-guidelines/src/services/financial/
 * - Rule/Maturity: apps/greenflow-advisor/services/
 * - AI/Gen: apps/ecoinvest-dnsh-evaluator (Gemini), apps/bbva-spo-generator (backend)
 */

export interface PricingInput {
  hazards: Array<{ hazard_id: string; severity: string; aal_pre_millions: number; horizon_years?: number }>;
  eadMillions: number;
  adaptationPlan?: unknown;
  rules?: Record<string, unknown>;
}

export interface PricingOutput {
  overlayPreBps?: number;
  overlayPostBps?: number;
  spreadBps?: number;
  rationale?: string;
}

/** Contrato del motor de pricing - implementar en PRi o aquí */
export type PricingEngineFn = (input: PricingInput) => Promise<PricingOutput> | PricingOutput;

export interface RuleEngineInput {
  sector?: string;
  projectDescription?: string;
  amount?: number;
  clientType?: string;
  esgProfile?: string;
  [k: string]: unknown;
}

export interface RuleEngineOutput {
  primary: string;
  alternatives?: string[];
  rationale?: string;
  suggestedKPIs?: unknown[];
  [k: string]: unknown;
}

/** Contrato del motor de recomendación - implementar en Greenflow */
export type RuleEngineFn = (input: RuleEngineInput) => RuleEngineOutput;
