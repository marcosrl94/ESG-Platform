import { useCallback } from 'react';
import { useAppStore } from '../store/useAppStore';
import { useOperationsStore } from '../store/useOperationsStore';
import { analyzeRisk } from '../services/ai/geminiService';
import type { AssetData } from '../domain/types';

const PROCESSING_DELAY_MS = 3500;

export interface RunAnalysisOptions {
  /** Extracted text from PDFs/reports for RAG context */
  documentContext?: string;
}

export function useRunAnalysis() {
  const { setCurrentView, setActiveAnalysis, setActiveAssetData, setIsProcessing } = useAppStore();
  const { addOrUpdateOperation } = useOperationsStore();

  const runAnalysis = useCallback(
    async (data: AssetData, options?: RunAnalysisOptions) => {
      setCurrentView('processing');
      setIsProcessing(true);

      try {
        const [analysis] = await Promise.all([
          analyzeRisk(data, { documentContext: options?.documentContext }),
          new Promise((resolve) => setTimeout(resolve, PROCESSING_DELAY_MS)),
        ]);

        await addOrUpdateOperation(data, analysis);
        setActiveAnalysis(analysis);
        setActiveAssetData(data);
        setCurrentView('monitoring');
      } catch (error) {
        console.error('Analysis failed', error);
        alert('Failed to analyze. Please check configuration.');
        setCurrentView('new-assessment');
      } finally {
        setIsProcessing(false);
      }
    },
    [setCurrentView, setIsProcessing, setActiveAnalysis, setActiveAssetData, addOrUpdateOperation]
  );

  return { runAnalysis };
}
