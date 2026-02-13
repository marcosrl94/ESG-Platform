import type { AssetData, Operation, RiskAnalysisResult } from '../../domain/types';

/**
 * Find a pending operation matching the given asset data (by company, amount, status).
 */
export function findMatchingPendingOperation(
  operations: Operation[],
  data: AssetData
): number {
  return operations.findIndex(
    (op) =>
      op.clientName === data.companyName &&
      op.amount === data.loanAmount &&
      op.status === 'Pending'
  );
}

/**
 * Create a new Operation from asset data and analysis result.
 */
export function createOperation(data: AssetData, analysis: RiskAnalysisResult): Operation {
  return {
    id: `op-${Date.now()}`,
    contractId: `CTR-2024-${Math.floor(Math.random() * 9000) + 1000}`,
    clientName: data.companyName,
    assetName: data.assetType,
    sector: data.sector,
    location: data.location,
    amount: data.loanAmount,
    status: 'Evaluated',
    lastUpdated: new Date().toISOString(),
    data,
    analysis,
  };
}

/**
 * Update an existing operation with new data and analysis.
 */
export function updateOperationWithAnalysis(
  operation: Operation,
  data: AssetData,
  analysis: RiskAnalysisResult
): Operation {
  return {
    ...operation,
    status: 'Evaluated',
    lastUpdated: new Date().toISOString(),
    data,
    analysis,
  };
}
