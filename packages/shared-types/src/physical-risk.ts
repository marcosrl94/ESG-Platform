/**
 * PhysicalRiskResult - Results from physical risk assessment
 */
export interface PhysicalRiskResult {
  /** Perils evaluated (flood, wildfire, etc.) */
  perils: PerilResult[];
  /** Aggregate scores */
  scores?: {
    overall?: number;
    exposure?: number;
    vulnerability?: number;
  };
  /** Annual Average Loss (optional) */
  aal?: number;
  /** Scenario used (e.g. RCP 4.5, RCP 8.5) */
  scenario?: string;
  /** Confidence level (e.g. high, medium, low) */
  confidence?: string;
}

export interface PerilResult {
  name: string;
  score?: number;
  band?: string;  // e.g. 'green', 'orange', 'red'
  aal?: number;
}
