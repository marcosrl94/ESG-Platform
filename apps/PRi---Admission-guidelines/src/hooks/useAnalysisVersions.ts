import { useEffect, useState } from 'react';
import { getAnalysisVersionRepository } from '../data/dataLayer';
import type { AnalysisVersion } from '../domain/types';

/**
 * Hook to fetch analysis version history for an operation.
 * Useful for "View History" or audit trail UI (Fase 4).
 */
export function useAnalysisVersions(operationId: string | null) {
  const [versions, setVersions] = useState<AnalysisVersion[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!operationId) {
      setVersions([]);
      return;
    }

    let cancelled = false;
    setIsLoading(true);

    const repo = getAnalysisVersionRepository();
    repo
      .getByOperationId(operationId)
      .then((data) => {
        if (!cancelled) setVersions(data);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [operationId]);

  return { versions, isLoading };
}
