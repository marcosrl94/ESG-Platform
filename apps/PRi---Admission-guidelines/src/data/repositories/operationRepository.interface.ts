import type { Operation, AssetData, RiskAnalysisResult } from '../../domain/types';

/**
 * Repository interface for Operations.
 * Implementations: MockOperationRepository (in-memory), SupabaseOperationRepository (future).
 */
export interface IOperationRepository {
  /** Fetch all operations */
  getAll(): Promise<Operation[]>;

  /** Get single operation by id */
  getById(id: string): Promise<Operation | null>;

  /** Create a new operation */
  create(data: AssetData, analysis: RiskAnalysisResult): Promise<Operation>;

  /** Update existing operation with new analysis */
  update(id: string, data: AssetData, analysis: RiskAnalysisResult): Promise<Operation>;

  /** Find pending operation matching criteria (for "update existing" flow) */
  findMatchingPending(data: AssetData): Promise<Operation | null>;
}
