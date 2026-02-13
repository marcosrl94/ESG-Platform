/**
 * ActionPlan - Recommended actions linked to risks
 */
export interface ActionPlan {
  id?: string;
  clientId?: string;
  /** Actions to take */
  actions: Action[];
  /** Optional link to assessment/risk sources */
  linkedAssessmentIds?: string[];
}

export interface Action {
  id?: string;
  title: string;
  description?: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  owner?: string;
  dueDate?: string;   // ISO8601
  /** Expected impact description */
  expectedImpact?: string;
  /** Link to risk IDs this action addresses */
  linkedRiskIds?: string[];
  status?: 'pending' | 'in_progress' | 'completed' | 'cancelled';
}
