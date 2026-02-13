import { Job } from 'bullmq';
import { generateSPOText, generateDeepSPOAnalysis } from '../services/gemini.service.js';
import { generateCompleteSPO } from '../services/spoGenerator.service.js';
import { AnalysisResult, SPOAnalysis } from '../services/gemini.service.js';

export interface SPOGenerationJobData {
  spoId: string;
  company: {
    name: string;
    description: string;
    sector: string;
    industryContext: string;
    sustainabilityStrategy: string;
  };
  deal: {
    productType: string;
    bankingProduct: string;
    principles: string[];
    financialCharacteristics: string;
    sdgs: number[];
  };
  kpis: Array<{
    name: string;
    unit: string;
    rationale: string;
    baselineValue: number;
    baselineYear: number;
    spts: Array<{ year: number; value: number; ambition: string }>;
  }>;
  analysisResults: AnalysisResult[];
  documents: Array<{
    name: string;
    type: string;
    content: string;
  }>;
  generateDeepAnalysis?: boolean;
  userId?: string;
}

export interface SPOGenerationResult {
  spoId: string;
  generatedOpinion: string;
  deepAnalysis?: SPOAnalysis;
  completeSPO?: any; // CompleteSPO structure
  generatedAt: string;
}

export async function processSPOGeneration(
  job: Job<SPOGenerationJobData>
): Promise<SPOGenerationResult> {
  const { spoId, company, deal, kpis, analysisResults, documents, generateDeepAnalysis } = job.data;

  try {
    // Actualizar progreso
    await job.updateProgress(10);

    // Generar texto SPO básico
    await job.updateProgress(30);
    const generatedOpinion = await generateSPOText(
      company,
      deal,
      kpis,
      analysisResults
    );

    await job.updateProgress(60);

    // Generar análisis profundo si se solicita
    let deepAnalysis: SPOAnalysis | undefined;
    let completeSPO: any;
    
    if (generateDeepAnalysis && documents.length > 0) {
      await job.updateProgress(70);
      
      // Generar SPO completo estructurado
      completeSPO = await generateCompleteSPO(
        company,
        deal,
        kpis,
        documents,
        analysisResults
      );
      
      // También generar análisis profundo para compatibilidad
      deepAnalysis = await generateDeepSPOAnalysis(
        company,
        deal,
        kpis,
        documents
      );
      
      await job.updateProgress(90);
    } else {
      await job.updateProgress(90);
    }

    const result: SPOGenerationResult = {
      spoId,
      generatedOpinion: completeSPO?.fullText || generatedOpinion,
      deepAnalysis,
      completeSPO,
      generatedAt: new Date().toISOString(),
    };

    await job.updateProgress(100);
    return result;

  } catch (error) {
    console.error(`Error generando SPO ${spoId}:`, error);
    throw error;
  }
}
