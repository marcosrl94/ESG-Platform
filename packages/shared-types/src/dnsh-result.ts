/**
 * DNSHResult - Do No Significant Harm evaluation result
 */
export interface DNSHResult {
  activity: string;
  /** DNSH criteria evaluated */
  criteria: DNSHCriteriaResult[];
  /** Overall pass/fail */
  pass: boolean;
  /** References to evidence documents */
  evidenceRefs?: string[];
}

export interface DNSHCriteriaResult {
  criterion: string;  // mitigation, adaptation, water, circular, pollution, biodiversity
  pass: boolean;
  status?: 'Compliant' | 'Non-Compliant' | 'Conditional' | 'Not Assessed';
  evidence?: string[];
  notes?: string;
}
