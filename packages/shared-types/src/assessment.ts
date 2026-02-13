/**
 * AssessmentRun - Generic assessment execution record
 * Tracks runs across all ESG app types (onboarding, physical-risk, dnsh, advisory)
 */
export type AssessmentType = 'onboarding' | 'physicalRisk' | 'dnsh' | 'advisory';

export type AssessmentStatus =
  | 'pending'
  | 'running'
  | 'completed'
  | 'failed'
  | 'cancelled';

export interface AssessmentRun {
  id: string;
  clientId: string;
  type: AssessmentType;
  status: AssessmentStatus;
  /** Version of the assessment model/algorithm */
  version?: string;
  /** Input parameters (scenario, options, etc.) */
  inputs?: Record<string, unknown>;
  /** Output results (scores, verdicts, etc.) */
  outputs?: Record<string, unknown>;
  /** Error message when status is failed */
  errorMessage?: string;
  createdAt: string;  // ISO8601
  updatedAt?: string;
  completedAt?: string;
}

export interface AssessmentRunCreateInput {
  clientId: string;
  type: AssessmentType;
  inputs?: Record<string, unknown>;
  version?: string;
}
