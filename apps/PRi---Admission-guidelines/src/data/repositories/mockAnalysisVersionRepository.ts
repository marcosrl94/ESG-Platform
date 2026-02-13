import type { IAnalysisVersionRepository } from './analysisVersionRepository.interface';
import type { AnalysisVersion, AssetData, RiskAnalysisResult } from '../../domain/types';

/**
 * In-memory implementation of IAnalysisVersionRepository.
 * Stores analysis snapshots for audit trail. Cleared on page refresh.
 */
export class MockAnalysisVersionRepository implements IAnalysisVersionRepository {
  private versions: AnalysisVersion[] = [];

  async getByOperationId(operationId: string): Promise<AnalysisVersion[]> {
    return this.versions
      .filter((v) => v.operationId === operationId)
      .sort((a, b) => b.version - a.version);
  }

  async create(
    operationId: string,
    assetData: AssetData,
    analysis: RiskAnalysisResult,
    changeReason?: string
  ): Promise<AnalysisVersion> {
    const latest = await this.getLatestVersionNumber(operationId);
    const newVersion: AnalysisVersion = {
      id: `av-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
      operationId,
      version: latest + 1,
      createdAt: new Date().toISOString(),
      assetData,
      analysis,
      changeReason,
    };
    this.versions.push(newVersion);
    return newVersion;
  }

  async getLatestVersionNumber(operationId: string): Promise<number> {
    const opVersions = this.versions.filter((v) => v.operationId === operationId);
    if (opVersions.length === 0) return 0;
    return Math.max(...opVersions.map((v) => v.version));
  }
}
