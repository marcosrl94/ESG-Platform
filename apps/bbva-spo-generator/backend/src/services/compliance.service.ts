import { GoogleGenAI, Type } from "@google/genai";
import { SPOAnalysis } from './gemini.service.js';

const apiKey = process.env.GEMINI_API_KEY || '';
if (!apiKey) {
  console.warn('⚠️  GEMINI_API_KEY no está configurada');
}

const ai = new GoogleGenAI({ apiKey });
const MODEL_NAME = 'gemini-3-flash-preview';

/**
 * Determina qué principios aplicar según el tipo de producto
 */
function getApplicablePrinciples(productType: string, principles: string[]): string[] {
  const basePrinciples = [...principles];
  
  // Agregar principios según tipo de producto
  if (productType.includes('Green Loan') || productType.includes('Green')) {
    if (!basePrinciples.some(p => p.includes('Green Loan') || p.includes('GLP'))) {
      basePrinciples.push('LMA Green Loan Principles 2023');
    }
  }
  
  if (productType.includes('Social Loan') || productType.includes('Social')) {
    if (!basePrinciples.some(p => p.includes('Social Loan') || p.includes('SLBP'))) {
      basePrinciples.push('LMA Social Loan Principles 2023');
    }
  }
  
  if (productType.includes('KPI-Linked') || productType.includes('Sustainability-Linked') || productType.includes('SLL')) {
    if (!basePrinciples.some(p => p.includes('SLLP') || p.includes('Sustainability-Linked'))) {
      basePrinciples.push('Sustainability-Linked Loan Principles (SLLP) 2025');
    }
  }
  
  // Siempre incluir LMA si no está
  if (!basePrinciples.some(p => p.includes('LMA'))) {
    basePrinciples.push('LMA General Principles');
  }
  
  return basePrinciples;
}

/**
 * Genera análisis de cumplimiento contra LMA, SLLP y Green/Social Loan Principles
 */
export async function generateComplianceAnalysis(
  company: {
    name: string;
    description: string;
    sector: string;
    industryContext?: string;
    sustainabilityStrategy?: string;
  },
  deal: {
    productType: string;
    bankingProduct: string;
    principles: string[];
    financialCharacteristics?: string;
    sdgs?: number[];
  },
  kpis: Array<{
    name: string;
    unit: string;
    rationale: string;
    baselineValue: number;
    baselineYear: number;
    spts: Array<{ year: number; value: number; ambition: string }>;
  }>,
  documents: Array<{
    name: string;
    type: string;
    content: string;
  }>
): Promise<SPOAnalysis> {
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY no está configurada");
  }

  // Determinar principios aplicables
  const applicablePrinciples = getApplicablePrinciples(deal.productType, deal.principles);
  
  // Preparar contexto de documentos
  const docsContext = documents.map(d => 
    `[Documento: ${d.name} (${d.type})]: ${d.content.substring(0, 5000)}...`
  ).join('\n\n');
  
  const kpiContext = kpis.map((kpi, idx) => `
    KPI ${idx + 1}: ${kpi.name} (${kpi.unit})
    Rationale: ${kpi.rationale}
    Baseline: ${kpi.baselineValue} (${kpi.baselineYear})
    SPTs: ${kpi.spts.map(spt => `${spt.year}: ${spt.value} (${spt.ambition})`).join(', ')}
  `).join('\n');

  // Determinar principios específicos según tipo de producto
  let specificPrinciples = '';
  let principlesToEvaluate: string[] = [];
  
  if (deal.productType.includes('Green Loan') || deal.productType.includes('Green')) {
    specificPrinciples = `
    Para Green Loans, evaluar específicamente:
    - LMA Green Loan Principles 2023:
      1. Use of Proceeds: Los fondos deben utilizarse exclusivamente para proyectos/actividades verdes elegibles
      2. Process for Project Evaluation and Selection: Proceso transparente para evaluar y seleccionar proyectos
      3. Management of Proceeds: Los fondos deben ser rastreados y gestionados adecuadamente
      4. Reporting: Reporte anual sobre uso de fondos e impacto ambiental
    `;
    principlesToEvaluate.push(
      'LMA Green Loan Principle 1: Use of Proceeds',
      'LMA Green Loan Principle 2: Process for Project Evaluation and Selection',
      'LMA Green Loan Principle 3: Management of Proceeds',
      'LMA Green Loan Principle 4: Reporting'
    );
  }
  
  if (deal.productType.includes('Social Loan') || deal.productType.includes('Social')) {
    specificPrinciples += `
    Para Social Loans, evaluar específicamente:
    - LMA Social Loan Principles 2023:
      1. Use of Proceeds: Los fondos deben utilizarse exclusivamente para proyectos sociales elegibles
      2. Process for Project Evaluation and Selection: Proceso transparente para evaluar y seleccionar proyectos sociales
      3. Management of Proceeds: Los fondos deben ser rastreados y gestionados adecuadamente
      4. Reporting: Reporte anual sobre uso de fondos e impacto social
    `;
    principlesToEvaluate.push(
      'LMA Social Loan Principle 1: Use of Proceeds',
      'LMA Social Loan Principle 2: Process for Project Evaluation and Selection',
      'LMA Social Loan Principle 3: Management of Proceeds',
      'LMA Social Loan Principle 4: Reporting'
    );
  }
  
  if (deal.productType.includes('KPI-Linked') || deal.productType.includes('Sustainability-Linked') || deal.productType.includes('SLL')) {
    specificPrinciples += `
    Para Sustainability-Linked Loans, evaluar específicamente:
    - Sustainability-Linked Loan Principles (SLLP) 2025:
      1. Selection of KPIs: Los KPIs deben ser relevantes, medibles y materiales
      2. Calibration of SPTs: Los SPTs deben ser ambiciosos y alineados con la estrategia
      3. Loan Characteristics: Las características del préstamo deben reflejar el cumplimiento de SPTs
      4. Reporting: Reporte anual sobre rendimiento de KPIs y progreso hacia SPTs
      5. Verification: Verificación externa independiente del cumplimiento de SPTs
    `;
    principlesToEvaluate.push(
      'SLLP Principle 1: Selection of KPIs',
      'SLLP Principle 2: Calibration of SPTs',
      'SLLP Principle 3: Loan Characteristics',
      'SLLP Principle 4: Reporting',
      'SLLP Principle 5: Verification'
    );
  }
  
  // Principios generales LMA siempre aplicables
  principlesToEvaluate.push(
    'LMA General Principle: Due Diligence',
    'LMA General Principle: Documentation',
    'LMA General Principle: Transparency'
  );
  
  // EU Taxonomy si hay alineación
  if (deal.productType.includes('Green') || deal.productType.includes('Taxonomy')) {
    principlesToEvaluate.push(
      'EU Taxonomy: Alignment Assessment',
      'EU Taxonomy: DNSH (Do No Significant Harm)',
      'EU Taxonomy: Minimum Safeguards'
    );
  }

  const prompt = `
    Eres un Auditor Principal de Finanzas Sostenibles en BBVA.
    Realiza un análisis riguroso de cumplimiento (Compliance Audit) para ${company.name}.
    
    Tipo de Operación: ${deal.productType}
    Producto Bancario: ${deal.bankingProduct}
    
    Principios a Evaluar:
    ${applicablePrinciples.join(', ')}
    
    ${specificPrinciples}
    
    Información de la Empresa:
    - Nombre: ${company.name}
    - Sector: ${company.sector}
    - Descripción: ${company.description}
    ${company.industryContext ? `- Contexto de Industria: ${company.industryContext}` : ''}
    ${company.sustainabilityStrategy ? `- Estrategia de Sostenibilidad: ${company.sustainabilityStrategy}` : ''}
    
    KPIs y SPTs:
    ${kpiContext}
    
    Documentos Disponibles:
    ${docsContext || 'No hay documentos adjuntos'}
    
    ${deal.financialCharacteristics ? `Características Financieras: ${deal.financialCharacteristics}` : ''}
    ${deal.sdgs ? `ODS Alineados: ${deal.sdgs.join(', ')}` : ''}
    
    TAREA:
    Genera una matriz de cumplimiento estructurada evaluando cada principio relevante según el tipo de producto.
    
    Para cada principio, evalúa:
    1. **Alineación**: Aligned (cumple completamente), Partial (cumple parcialmente), Gap (no cumple), N/A (no aplica)
    2. **Alcance**: Company Level (Entity) o Instrument Level (Use of Proceeds)
    3. **Evaluación**: Razonamiento detallado de por qué se evalúa así
    4. **Evidencia**: Referencia a documentos o información que respalda la evaluación
    
    Principios específicos a evaluar (DEBES evaluar TODOS estos principios):
    
    ${principlesToEvaluate.map(p => `- ${p}`).join('\n    ')}
    
    IMPORTANTE: Evalúa cada principio de la lista anterior. Para cada uno, determina:
    1. Si aplica al tipo de producto (si no aplica, marca como N/A)
    2. El alcance (Company Level o Instrument Level)
    3. El nivel de cumplimiento (Aligned, Partial, Gap)
    4. Una evaluación detallada con razonamiento
    5. Referencia a evidencia específica
    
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
                    description: "El principio específico siendo evaluado (ej: 'LMA Green Loan Principle 1: Use of Proceeds', 'SLLP Principle 2: Calibration of SPTs')" 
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
                    description: "Evaluación detallada explicando por qué se evalúa así, citando evidencia específica." 
                  },
                  evidenceRef: { 
                    type: Type.STRING, 
                    description: "Nombre del documento, página o fuente que proporciona evidencia (ej: 'TDD pg 4', 'Corporate Sustainability Plan 2025', 'KPI Rationale Document')" 
                  }
                },
                required: ["standard", "scope", "status", "assessment", "evidenceRef"]
              }
            },
            executiveSummary: { 
              type: Type.STRING, 
              description: "Resumen ejecutivo profesional (2-3 párrafos) resumiendo los hallazgos principales del análisis de cumplimiento, incluyendo nivel general de alineación y principales fortalezas/gaps identificados." 
            }
          },
          required: ["items", "executiveSummary"]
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
      executiveSummary: result.executiveSummary || "Análisis de cumplimiento pendiente."
    };

  } catch (error) {
    console.error("Error en análisis de cumplimiento:", error);
    throw error;
  }
}
