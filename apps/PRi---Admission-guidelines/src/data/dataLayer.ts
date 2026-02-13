import type { IOperationRepository } from './repositories/operationRepository.interface';
import type { IAnalysisVersionRepository } from './repositories/analysisVersionRepository.interface';
import { MockOperationRepository } from './repositories/mockOperationRepository';
import { MockAnalysisVersionRepository } from './repositories/mockAnalysisVersionRepository';

/**
 * Data layer factory.
 * Switch to Supabase adapters by changing these instances when env is configured.
 */
const operationRepo = new MockOperationRepository();
const analysisVersionRepo = new MockAnalysisVersionRepository();

export function getOperationRepository(): IOperationRepository {
  return operationRepo;
}

export function getAnalysisVersionRepository(): IAnalysisVersionRepository {
  return analysisVersionRepo;
}
