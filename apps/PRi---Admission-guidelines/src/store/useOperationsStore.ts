import { create } from 'zustand';
import type { Operation } from '../domain/types';
import { MOCK_OPERATIONS } from '../data/mock/mockOperations';
import { getOperationRepository } from '../data/dataLayer';
import { getAnalysisVersionRepository } from '../data/dataLayer';
import type { AssetData, RiskAnalysisResult } from '../domain/types';

interface OperationsState {
  operations: Operation[];
  isLoading: boolean;
  error: string | null;

  setOperations: (ops: Operation[] | ((prev: Operation[]) => Operation[])) => void;
  loadOperations: () => Promise<void>;
  addOrUpdateOperation: (data: AssetData, analysis: RiskAnalysisResult, changeReason?: string) => Promise<void>;
  setActiveAnalysis: (op: Operation) => RiskAnalysisResult | null;
}

export const useOperationsStore = create<OperationsState>((set, get) => ({
  operations: MOCK_OPERATIONS,
  isLoading: false,
  error: null,

  setOperations: (ops) =>
    set({
      operations: typeof ops === 'function' ? ops(get().operations) : ops,
    }),

  loadOperations: async () => {
    set({ isLoading: true, error: null });
    try {
      const repo = getOperationRepository();
      const operations = await repo.getAll();
      set({ operations });
    } catch (e) {
      set({ error: e instanceof Error ? e.message : 'Failed to load operations' });
    } finally {
      set({ isLoading: false });
    }
  },

  addOrUpdateOperation: async (data, analysis, changeReason) => {
    const opRepo = getOperationRepository();
    const versionRepo = getAnalysisVersionRepository();

    try {
      const existing = await opRepo.findMatchingPending(data);
      let operation: Operation;

      if (existing) {
        operation = await opRepo.update(existing.id, data, analysis);
        await versionRepo.create(existing.id, data, analysis, changeReason);
      } else {
        operation = await opRepo.create(data, analysis);
        await versionRepo.create(operation.id, data, analysis, changeReason);
      }

      const operations = await opRepo.getAll();
      set({ operations });
    } catch (e) {
      console.error('addOrUpdateOperation failed', e);
      set({ error: e instanceof Error ? e.message : 'Failed to save analysis' });
      throw e;
    }
  },

  setActiveAnalysis: (op) => op.analysis ?? null,
}));
