import { Job } from 'bullmq';
import { generateComplianceAnalysis } from '../services/compliance.service.js';
import { SPOAnalysis } from '../services/gemini.service.js';

export interface ComplianceAnalysisJobData {
  analysisId: string;
  company: {
    name: string;
    description: string;
    sector: string;
    industryContext?: string;
    sustainabilityStrategy?: string;
  };
  deal: {
    productType: string;
    bankingProduct: string;
    principles: string[];
    financialCharacteristics?: string;
    sdgs?: number[];
    segment?: string;
  };
  kpis: Array<{
    name: string;
    unit: string;
    rationale: string;
    baselineValue: number;
    baselineYear: number;
    spts: Array<{ year: number; value: number; ambition: string }>;
  }>;
  documents: Array<{
    name: string;
    type: string;
    content: string;
  }>;
  userId?: string;
}

export interface ComplianceAnalysisResult {
  analysisId: string;
  analysis: SPOAnalysis;
  processedAt: string;
}

export async function processComplianceAnalysis(
  job: Job<ComplianceAnalysisJobData>
): Promise<ComplianceAnalysisResult> {
  const { analysisId, company, deal, kpis, documents } = job.data;

  // Actualizar progreso
  await job.updateProgress(10);

  try {
    // Analizar cumplimiento
    await job.updateProgress(30);
    const analysis = await generateComplianceAnalysis(
      company,
      deal,
      kpis,
      documents
    );
    
    await job.updateProgress(90);

    const result: ComplianceAnalysisResult = {
      analysisId,
      analysis,
      processedAt: new Date().toISOString(),
    };

    await job.updateProgress(100);
    return result;

  } catch (error) {
    console.error(`Error procesando análisis de cumplimiento ${analysisId}:`, error);
    throw error;
  }
}
