import { Job } from 'bullmq';
import { analyzeDocumentContext } from '../services/gemini.service.js';
import { AnalysisResult } from '../services/gemini.service.js';

export interface DocumentAnalysisJobData {
  documentId: string;
  documentText: string;
  productType: string;
  userId?: string;
}

export interface DocumentAnalysisResult {
  documentId: string;
  analysis: AnalysisResult;
  processedAt: string;
}

export async function processDocumentAnalysis(
  job: Job<DocumentAnalysisJobData>
): Promise<DocumentAnalysisResult> {
  const { documentId, documentText, productType } = job.data;

  // Actualizar progreso
  await job.updateProgress(10);

  try {
    // Analizar documento
    await job.updateProgress(30);
    const analysis = await analyzeDocumentContext(documentText, productType);
    
    await job.updateProgress(90);

    const result: DocumentAnalysisResult = {
      documentId,
      analysis,
      processedAt: new Date().toISOString(),
    };

    await job.updateProgress(100);
    return result;

  } catch (error) {
    console.error(`Error procesando documento ${documentId}:`, error);
    throw error;
  }
}
