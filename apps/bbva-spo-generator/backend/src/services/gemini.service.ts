import { GoogleGenAI, Type } from "@google/genai";

const apiKey = process.env.GEMINI_API_KEY || '';
if (!apiKey) {
  console.warn('⚠️  GEMINI_API_KEY no está configurada');
}

const ai = new GoogleGenAI({ apiKey });
const MODEL_NAME = 'gemini-3-flash-preview';

export interface AnalysisResult {
  summary: string;
  detectedRisks: string[];
  complianceScore: number;
  financialMaterialityAssessment: string;
}

export interface SPOAnalysis {
  lastUpdated: string;
  items: Array<{
    id: string;
    standard: string;
    scope: 'Company Level (Entity)' | 'Instrument Level (Use of Proceeds)';
    status: 'Aligned' | 'Partial / Watchlist' | 'Gap Identified' | 'N/A';
    assessment: string;
    evidenceRef: string;
  }>;
  executiveSummary: string;
}

export interface MaterialityScore {
  impact: number;
  financial: number;
}

/**
 * Analiza un documento usando agentes especializados
 */
export async function analyzeDocumentContext(
  documentText: string,
  productType: string
): Promise<AnalysisResult> {
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY no está configurada");
  }

  const prompt = `
    Eres un Analista Especializado en Finanzas Sostenibles para BBVA.
    Tu tarea es analizar el siguiente texto de documento relacionado con una solicitud de ${productType}.
    
    Enfócate en:
    1. Cumplimiento con estándares (Equator Principles, TDD, BREEAM, CBAM, LMA Principles).
    2. Identificación de riesgos materiales (ambientales/sociales y financieros).
    3. Verificación de credibilidad de datos.

    Texto del Documento:
    "${documentText.substring(0, 25000)}" 

    Devuelve el análisis en formato JSON.
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { 
              type: Type.STRING, 
              description: "Resumen ejecutivo de la relevancia de sostenibilidad del documento." 
            },
            detectedRisks: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: "Lista de riesgos potenciales de cumplimiento o greenwashing."
            },
            complianceScore: { 
              type: Type.NUMBER, 
              description: "Puntuación de 0 a 100 respecto a la alineación con estándares internacionales." 
            },
            financialMaterialityAssessment: { 
              type: Type.STRING, 
              description: "Evaluación de cómo estos factores ESG impactan el rendimiento financiero de la empresa (Double Materiality)." 
            }
          },
          required: ["summary", "detectedRisks", "complianceScore", "financialMaterialityAssessment"]
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    return JSON.parse(text) as AnalysisResult;

  } catch (error) {
    console.error("Error en análisis de Gemini:", error);
    throw error;
  }
}

/**
 * Genera el texto formal de Second Party Opinion (SPO)
 */
export async function generateSPOText(
  company: {
    name: string;
    description: string;
    sector: string;
    industryContext: string;
    sustainabilityStrategy: string;
  },
  deal: {
    productType: string;
    bankingProduct: string;
    principles: string[];
    financialCharacteristics: string;
    sdgs: number[];
  },
  kpis: Array<{
    name: string;
    unit: string;
    rationale: string;
    baselineValue: number;
    baselineYear: number;
    spts: Array<{ year: number; value: number; ambition: string }>;
  }>,
  analysisResults: AnalysisResult[]
): Promise<string> {
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY no está configurada");
  }

  const kpiDetails = kpis.map(k => `
    KPI: ${k.name} (${k.unit})
    Rationale: ${k.rationale}
    Baseline: ${k.baselineValue} (${k.baselineYear})
    Targets: ${k.spts.map(s => `${s.year}: ${s.value} (${s.ambition})`).join(', ')}
  `).join('\n');

  const riskSummary = analysisResults.flatMap(r => r.detectedRisks).join('; ');

  const prompt = `
    Genera una Second Party Opinion (SPO) formal para el framework de financiación de BBVA, siguiendo estrictamente la estructura estándar del mercado (como LMA/APLMA).

    **1. Introducción**
    Empresa: ${company.name}
    Descripción: ${company.description}
    Sector: ${company.sector}
    
    **2. Estrategia e Impacto**
    Contexto de la Industria: ${company.industryContext}
    Estrategia de Sostenibilidad de la Empresa: ${company.sustainabilityStrategy}
    Alineación SDG: ${deal.sdgs.map(s => `SDG ${s}`).join(', ')}
    
    **3. Características del Préstamo**
    Producto: ${deal.productType} (${deal.bankingProduct})
    Principios: ${deal.principles.join(', ')}
    Mecanismo Financiero: ${deal.financialCharacteristics}
    
    **4. Análisis de KPI y SPT**
    ${kpiDetails}
    
    **5. Verificación Externa y Reporte**
    (Incluir lenguaje estándar sobre reporte anual y verificación).

    **6. Conclusión**
    Proporciona una opinión final sobre la ambición y alineación de este framework.
    
    *Análisis de entrada para contexto:*
    ${riskSummary}
    
    Tono: Profesional, Legal, Objetivo. Idioma: Español.
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
    });
    return response.text || "Error al generar texto SPO.";
  } catch (error) {
    console.error("Error en generación de SPO:", error);
    throw error;
  }
}

/**
 * Genera un análisis profundo y estructurado de cumplimiento
 */
export async function generateDeepSPOAnalysis(
  company: {
    name: string;
    description: string;
    sector: string;
  },
  deal: {
    productType: string;
    principles: string[];
  },
  kpis: Array<{ name: string; spts: Array<{ value: number }> }>,
  documents: Array<{ name: string; type: string; content: string }>
): Promise<SPOAnalysis> {
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY no está configurada");
  }

  const docsContext = documents.map(d => 
    `[Documento: ${d.name} (${d.type})]: ${d.content.substring(0, 5000)}...`
  ).join('\n\n');
  
  const kpiContext = kpis.map(k => 
    `${k.name} (Objetivo: ${k.spts[k.spts.length-1]?.value})`
  ).join(', ');

  const prompt = `
    Actúa como Auditor Principal de Finanzas Sostenibles en BBVA. 
    Realiza un análisis riguroso de Second Party Opinion (SPO) para ${company.name}.
    
    Tipo de Operación: ${deal.productType}
    Principios a Aplicar: ${deal.principles.join(', ')}, ICMA, LMA, EU Taxonomy (donde sea relevante).
    
    Fuente de Datos:
    ${docsContext}
    
    KPIs: ${kpiContext}
    
    TAREA:
    Genera una matriz de cumplimiento estructurada.
    1. Identifica principios clave basados en el Tipo de Operación (ej. si Green Loan -> Use of Proceeds, Management of Proceeds. Si KPI-Linked -> Selection of KPIs, Calibration of SPTs).
    2. Evalúa "Alineación" (Aligned, Partial, Gap).
    3. Categoriza el alcance: ¿Es sobre la Empresa (nivel entidad) o el Instrumento (específico de la operación)?
    4. Proporciona razonamiento y CITA evidencia de los documentos proporcionados.
    
    Formato JSON de salida.
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            items: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  standard: { 
                    type: Type.STRING, 
                    description: "El principio específico o criterio de taxonomía siendo evaluado." 
                  },
                  scope: { 
                    type: Type.STRING, 
                    enum: ['Company Level (Entity)', 'Instrument Level (Use of Proceeds)'] 
                  },
                  status: { 
                    type: Type.STRING, 
                    enum: ['Aligned', 'Partial / Watchlist', 'Gap Identified', 'N/A'] 
                  },
                  assessment: { 
                    type: Type.STRING, 
                    description: "Razonamiento de auditoría." 
                  },
                  evidenceRef: { 
                    type: Type.STRING, 
                    description: "Nombre del documento o número de página que proporciona prueba." 
                  }
                }
              }
            },
            executiveSummary: { 
              type: Type.STRING, 
              description: "Una opinión profesional de alto nivel (prosa) resumiendo los hallazgos." 
            }
          }
        }
      }
    });

    const result = JSON.parse(response.text || "{}");
    
    return {
      lastUpdated: new Date().toISOString(),
      items: result.items?.map((item: any, idx: number) => ({ 
        ...item, 
        id: idx.toString() 
      })) || [],
      executiveSummary: result.executiveSummary || "Análisis pendiente."
    };

  } catch (error) {
    console.error("Error en análisis profundo:", error);
    throw error;
  }
}

/**
 * Sugiere puntuación de materialidad
 */
export async function suggestMaterialityScore(
  topic: string, 
  sector: string
): Promise<MaterialityScore> {
  if (!apiKey) {
    return { impact: 5, financial: 5 };
  }

  const prompt = `
    Para una empresa en el sector "${sector}", evalúa el tema "${topic}" basado en Double Materiality.
    Devuelve dos números (0-10):
    1. Impact Materiality (impacto en personas/planeta).
    2. Financial Materiality (impacto en flujos de efectivo/valor de la empresa).
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            impact: { type: Type.NUMBER },
            financial: { type: Type.NUMBER }
          }
        }
      }
    });
    const result = JSON.parse(response.text || "{}");
    return { 
      impact: result.impact || 5, 
      financial: result.financial || 5 
    };
  } catch (e) {
    console.error("Error en sugerencia de materialidad:", e);
    return { impact: 5, financial: 5 };
  }
}
