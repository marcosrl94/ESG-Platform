import type { IOperationRepository } from './operationRepository.interface';
import type { Operation, AssetData, RiskAnalysisResult } from '../../domain/types';
import { MOCK_OPERATIONS } from '../mock/mockOperations';
import {
  findMatchingPendingOperation,
  createOperation,
  updateOperationWithAnalysis,
} from '../../services/operations/operationService';

/**
 * In-memory implementation of IOperationRepository.
 * Uses the same logic as operationService for compatibility.
 */
export class MockOperationRepository implements IOperationRepository {
  private operations: Operation[] = [...MOCK_OPERATIONS];

  async getAll(): Promise<Operation[]> {
    return [...this.operations];
  }

  async getById(id: string): Promise<Operation | null> {
    return this.operations.find((op) => op.id === id) ?? null;
  }

  async create(data: AssetData, analysis: RiskAnalysisResult): Promise<Operation> {
    const newOp = createOperation(data, analysis);
    this.operations = [newOp, ...this.operations];
    return newOp;
  }

  async update(id: string, data: AssetData, analysis: RiskAnalysisResult): Promise<Operation> {
    const index = this.operations.findIndex((op) => op.id === id);
    if (index < 0) throw new Error(`Operation ${id} not found`);
    const updated = updateOperationWithAnalysis(this.operations[index], data, analysis);
    this.operations = this.operations.map((op, i) => (i === index ? updated : op));
    return updated;
  }

  async findMatchingPending(data: AssetData): Promise<Operation | null> {
    const index = findMatchingPendingOperation(this.operations, data);
    return index >= 0 ? this.operations[index] : null;
  }
}
