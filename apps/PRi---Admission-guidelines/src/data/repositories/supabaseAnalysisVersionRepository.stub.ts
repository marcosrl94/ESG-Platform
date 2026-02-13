import type { IAnalysisVersionRepository } from './analysisVersionRepository.interface';
import type { AnalysisVersion, AssetData, RiskAnalysisResult } from '../../domain/types';

/**
 * Stub for Supabase-backed Analysis Version Repository.
 *
 * Suggested table:
 *
 * CREATE TABLE analysis_versions (
 *   id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 *   operation_id UUID NOT NULL REFERENCES operations(id) ON DELETE CASCADE,
 *   version INTEGER NOT NULL,
 *   created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 *   asset_data JSONB NOT NULL,
 *   analysis JSONB NOT NULL,
 *   change_reason TEXT
 * );
 *
 * CREATE INDEX idx_analysis_versions_operation ON analysis_versions(operation_id);
 */
export class SupabaseAnalysisVersionRepository implements IAnalysisVersionRepository {
  async getByOperationId(_operationId: string): Promise<AnalysisVersion[]> {
    throw new Error('SupabaseAnalysisVersionRepository not implemented. Use MockAnalysisVersionRepository.');
  }

  async create(
    _operationId: string,
    _assetData: AssetData,
    _analysis: RiskAnalysisResult,
    _changeReason?: string
  ): Promise<AnalysisVersion> {
    throw new Error('SupabaseAnalysisVersionRepository not implemented. Use MockAnalysisVersionRepository.');
  }

  async getLatestVersionNumber(_operationId: string): Promise<number> {
    throw new Error('SupabaseAnalysisVersionRepository not implemented. Use MockAnalysisVersionRepository.');
  }
}
