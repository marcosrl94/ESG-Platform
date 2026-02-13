import type { AnalysisVersion, AssetData, RiskAnalysisResult } from '../../domain/types';

/**
 * Repository interface for Analysis Versions (audit trail).
 * Each time an analysis is run, a snapshot can be saved for historical tracking.
 */
export interface IAnalysisVersionRepository {
  /** Get all versions for an operation */
  getByOperationId(operationId: string): Promise<AnalysisVersion[]>;

  /** Save a new analysis version */
  create(operationId: string, assetData: AssetData, analysis: RiskAnalysisResult, changeReason?: string): Promise<AnalysisVersion>;

  /** Get the latest version number for an operation */
  getLatestVersionNumber(operationId: string): Promise<number>;
}
