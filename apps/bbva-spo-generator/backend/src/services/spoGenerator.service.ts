import { GoogleGenAI, Type } from "@google/genai";

const apiKey = process.env.GEMINI_API_KEY || '';
if (!apiKey) {
  console.warn('⚠️  GEMINI_API_KEY no está configurada');
}

const ai = new GoogleGenAI({ apiKey });
const MODEL_NAME = 'gemini-3-flash-preview';

export interface SPOSection {
  title: string;
  content: string;
  subsections?: SPOSection[];
}

export interface CompleteSPO {
  executiveSummary: SPOSection;
  introduction: SPOSection;
  companyProfile: SPOSection;
  strategyAndImpact: SPOSection;
  nworldOpinion: SPOSection;
  kpiAnalysis: SPOSection;
  sptCalibration: SPOSection;
  loanCharacteristics: SPOSection;
  reporting: SPOSection;
  verification: SPOSection;
  conclusion: SPOSection;
  scopeAndLimitations: SPOSection;
  annexes: SPOSection[];
  fullText: string; // Complete formatted document
}

/**
 * Genera un SPO completo estructurado según el formato real
 */
export async function generateCompleteSPO(
  company: any,
  deal: any,
  kpis: any[],
  documents: any[],
  analysisResults: any[]
): Promise<CompleteSPO> {
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY no está configurada");
  }

  // Preparar contexto completo
  const context = prepareSPOContext(company, deal, kpis, documents, analysisResults);

  // Generar cada sección del SPO
  const sections = await Promise.all([
    generateExecutiveSummary(context),
    generateIntroduction(context),
    generateCompanyProfile(context),
    generateStrategyAndImpact(context),
    generateNWorldOpinion(context),
    generateKPIAnalysis(context),
    generateSPTCalibration(context),
    generateLoanCharacteristics(context),
    generateReporting(context),
    generateVerification(context),
    generateConclusion(context),
    generateScopeAndLimitations(context),
  ]);

  // Generar anexos
  const annexes = await generateAnnexes();

  // Construir texto completo
  const fullText = assembleFullSPO(sections, annexes, context);

  return {
    executiveSummary: sections[0],
    introduction: sections[1],
    companyProfile: sections[2],
    strategyAndImpact: sections[3],
    nworldOpinion: sections[4],
    kpiAnalysis: sections[5],
    sptCalibration: sections[6],
    loanCharacteristics: sections[7],
    reporting: sections[8],
    verification: sections[9],
    conclusion: sections[10],
    scopeAndLimitations: sections[11],
    annexes,
    fullText
  };
}

function prepareSPOContext(company: any, deal: any, kpis: any[], documents: any[], analysisResults: any[]) {
  return {
    company,
    deal,
    kpis,
    documents,
    analysisResults,
    kpiCount: kpis.length,
    sptCount: kpis.reduce((sum, kpi) => sum + (kpis[0]?.spts?.length || 0), 0)
  };
}

async function generateExecutiveSummary(context: any): Promise<SPOSection> {
  const prompt = `
    Genera un Resumen Ejecutivo para una Second Party Opinion (SPO) siguiendo el formato profesional estándar del mercado.

    Empresa: ${context.company.name}
    Sector: ${context.company.sector}
    Tipo de Producto: ${context.deal.productType}
    Principios: ${context.deal.principles.join(', ')}

    KPIs:
    ${context.kpis.map((kpi: any, i: number) => `
      KPI ${i + 1}: ${kpi.name} (${kpi.unit})
      Baseline: ${kpi.baselineValue} (${kpi.baselineYear})
      SPTs: ${kpi.spts?.map((spt: any) => `${spt.year}: ${spt.value} (${spt.ambition})`).join(', ')}
    `).join('\n')}

    El resumen debe incluir:
    1. Evaluación general de alineación con SLLP (Alineado, Parcialmente Alineado, No Alineado)
    2. Tabla resumen de KPIs y SPTs con unidades, baseline y evaluación
    3. Resumen de evaluación de cada KPI (Baja, Media, Alta, Muy Alta)
    4. Resumen de evaluación de cada SPT (Poco Ambicioso, Ambicioso, Muy Ambicioso, No Alineado)
    5. Conclusión ejecutiva

    Formato: Texto profesional en español, estructurado con títulos y subtítulos.
  `;

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: prompt,
  });

  return {
    title: "Resumen Ejecutivo",
    content: response.text || ""
  };
}

async function generateIntroduction(context: any): Promise<SPOSection> {
  const prompt = `
    Genera la sección de Introducción de una Second Party Opinion siguiendo el formato profesional.

    Información de la empresa:
    - Nombre: ${context.company.name}
    - Descripción: ${context.company.description}
    - Sector: ${context.company.sector}
    ${context.company.history ? `- Historia: ${context.company.history}` : ''}
    ${context.company.corporateStructure ? `- Estructura: ${context.company.corporateStructure}` : ''}
    ${context.company.facilities ? `- Plantas: ${context.company.facilities.map((f: any) => f.location).join(', ')}` : ''}
    ${context.company.dailyCapacity ? `- Capacidad: ${context.company.dailyCapacity}` : ''}
    ${context.company.employees ? `- Empleados: ${context.company.employees}` : ''}

    Contexto del préstamo:
    - Tipo: ${context.deal.dealType || 'Préstamo vinculado a la sostenibilidad'}
    - Producto: ${context.deal.bankingProduct}
    - Principios aplicables: ${context.deal.principles.join(', ')}

    La introducción debe incluir:
    1. Descripción de la empresa y su actividad principal
    2. Historia corporativa relevante (fusiones, adquisiciones, cambios de propiedad)
    3. Estructura operativa (plantas, marcas, capacidad)
    4. Contexto del préstamo y propósito de la SPO
    5. Tabla de KPIs y SPTs seleccionados

    Formato: Texto narrativo profesional en español.
  `;

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: prompt,
  });

  return {
    title: "Introducción",
    content: response.text || ""
  };
}

async function generateCompanyProfile(context: any): Promise<SPOSection> {
  const prompt = `
    Genera la sección de Perfil de la Empresa para la SPO.

    Empresa: ${context.company.name}
    Descripción: ${context.company.description}
    Sector: ${context.company.sector}
    ${context.company.subsector ? `Subsector: ${context.company.subsector}` : ''}
    
    Información operativa:
    ${context.company.distributionChannels ? `- Canales: ${context.company.distributionChannels.join(', ')}` : ''}
    ${context.company.operationalModel ? `- Modelo: ${context.company.operationalModel}` : ''}
    ${context.company.facilities ? `- Plantas: ${JSON.stringify(context.company.facilities)}` : ''}
    
    Estrategia de sostenibilidad:
    ${context.company.sustainabilityStrategy}
    ${context.company.sustainabilityAxes ? `- Ejes estratégicos: ${JSON.stringify(context.company.sustainabilityAxes)}` : ''}
    
    Certificaciones: ${context.company.certifications?.join(', ') || 'No especificadas'}

    La sección debe incluir:
    1. Descripción detallada del negocio y modelo operativo
    2. Canales de distribución
    3. Infraestructura y capacidad
    4. Certificaciones y estándares
    5. Ejes estratégicos de sostenibilidad con descripción detallada

    Formato: Texto narrativo profesional en español con estructura clara.
  `;

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: prompt,
  });

  return {
    title: context.company.name,
    content: response.text || ""
  };
}

async function generateStrategyAndImpact(context: any): Promise<SPOSection> {
  const prompt = `
    Genera la sección de Estrategia e Impacto para la SPO.

    Contexto de la industria:
    ${context.company.industryContext}

    Evolución de la empresa:
    ${context.company.history || 'No especificada'}
    ${context.company.mergers ? `- Fusiones: ${JSON.stringify(context.company.mergers)}` : ''}
    ${context.company.acquisitions ? `- Adquisiciones: ${JSON.stringify(context.company.acquisitions)}` : ''}

    La sección debe incluir:
    1. Contexto de la industria (tendencias, presión regulatoria, evolución del mercado)
    2. Evolución histórica de la empresa
    3. Expansión y crecimiento
    4. Tecnologías utilizadas
    5. Alineación con normativas (EU Taxonomy, CSRD, etc.)

    Formato: Texto narrativo profesional en español con referencias a normativas cuando sea relevante.
  `;

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: prompt,
  });

  return {
    title: "Estrategia e Impacto",
    content: response.text || "",
    subsections: [
      { title: "Contexto de la industria", content: "" }
    ]
  };
}

async function generateNWorldOpinion(context: any): Promise<SPOSection> {
  const prompt = `
    Genera la sección de Opinión según los 5 principios SLLP.

    Empresa: ${context.company.name}
    Principios aplicables: ${context.deal.principles.join(', ')}

    KPIs seleccionados:
    ${context.kpis.map((kpi: any, i: number) => `
      KPI ${i + 1}: ${kpi.name}
      Rationale: ${kpi.rationale}
      Materialidad: ${kpi.materialityAssessment?.score || 'No evaluada'}
    `).join('\n')}

    La sección debe incluir:
    1. Evaluación según los 5 principios SLLP:
       - Selección de KPIs
       - Calibración de SPTs
       - Características del préstamo
       - Reporte
       - Verificación
    2. Metodología de evaluación (mencionar fuentes: GRI, Sustainalytics, S&P, SASB, MSCI, ICMA)
    3. Matriz de materialidad (7 asuntos prioritarios si es posible)
    4. Evaluación general de alineación

    Formato: Texto estructurado profesional en español.
  `;

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: prompt,
  });

  return {
    title: "Opinión de BBVA",
    content: response.text || ""
  };
}

async function generateKPIAnalysis(context: any): Promise<SPOSection> {
  const kpiAnalyses = await Promise.all(
    context.kpis.map(async (kpi: any, index: number) => {
      const prompt = `
        Analiza el KPI ${index + 1} para la SPO siguiendo el formato profesional.

        KPI: ${kpi.name} (${kpi.unit})
        Rationale: ${kpi.rationale}
        Baseline: ${kpi.baselineValue} (${kpi.baselineYear})
        Scope: ${kpi.scope || 'No especificado'}
        Metodología: ${kpi.methodology || 'No especificada'}
        Datos históricos: ${kpi.historicalData ? JSON.stringify(kpi.historicalData) : 'No disponibles'}
        Materialidad: ${kpi.materialityAssessment?.score || 'No evaluada'}

        Para cada KPI debes generar:
        1. Descripción y características principales:
           - Definición técnica
           - Alcance (perímetro geográfico, operativo)
           - Metodología de cálculo
           - Fuentes de datos
           - Sistemas de medición
           - Verificación (interna/externa)
        
        2. Materialidad, relevancia e idoneidad:
           - Puntuación de materialidad (1-5)
           - Relevancia para el negocio
           - Alineación con estándares (GRI, SASB, ESRS)
           - Comparabilidad sectorial
        
        3. Valoración BBVA:
           - Evaluación (Muy Baja, Baja, Media, Alta, Muy Alta)
           - Fortalezas
           - Limitaciones
           - Recomendaciones

        Formato: Texto estructurado profesional en español.
      `;

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: prompt,
      });

      return {
        title: `KPI ${index + 1}: ${kpi.name}`,
        content: response.text || ""
      };
    })
  );

  return {
    title: "Análisis de KPIs y SPTs",
    content: "",
    subsections: [
      { title: "Selección de los KPIs", content: "" },
      ...kpiAnalyses
    ]
  };
}

async function generateSPTCalibration(context: any): Promise<SPOSection> {
  const sptAnalyses = await Promise.all(
    context.kpis.flatMap((kpi: any, kpiIndex: number) =>
      (kpi.spts || []).map(async (spt: any, sptIndex: number) => {
        const prompt = `
          Analiza el SPT ${sptIndex + 1} del KPI ${kpiIndex + 1} para la SPO.

          KPI: ${kpi.name}
          SPT: Reducir/Mejorar ${spt.value} ${kpi.unit} en ${spt.year}
          Baseline: ${kpi.baselineValue} (${kpi.baselineYear})
          Ambición: ${spt.ambition}
          Datos históricos: ${kpi.historicalData ? JSON.stringify(kpi.historicalData) : 'No disponibles'}

          Para cada SPT debes generar:
          1. Baseline, ambición y comparación:
             - Datos históricos (tabla con años anteriores)
             - Año base y año objetivo
             - Reducción/mejora acumulada
             - Comparación con pares del sector
             - Benchmarking sectorial
          
          2. Estrategia para lograr el SPT:
             - Plan de acción detallado
             - Inversiones previstas
             - Medidas técnicas específicas
             - Cronograma de implementación
          
          3. Contribución a los ODS:
             - ODS específicos impactados
             - Metas de ODS relacionadas
             - Explicación del impacto
          
          4. Valoración BBVA:
             - Evaluación (No Alineado, Poco Ambicioso, Alineado, Ambicioso, Muy Ambicioso)
             - Justificación
             - Comparación con trayectoria histórica

          Formato: Texto estructurado profesional en español con tablas cuando sea apropiado.
        `;

        const response = await ai.models.generateContent({
          model: MODEL_NAME,
          contents: prompt,
        });

        return {
          title: `SPT ${sptIndex + 1}: ${kpi.name} - ${spt.year}`,
          content: response.text || ""
        };
      })
    )
  );

  return {
    title: "Calibración de SPTs",
    content: "",
    subsections: sptAnalyses
  };
}

async function generateLoanCharacteristics(context: any): Promise<SPOSection> {
  const prompt = `
    Genera la sección de Características del Préstamo para la SPO.

    Producto: ${context.deal.bankingProduct}
    Tipo: ${context.deal.productType}
    Mecanismo financiero: ${context.deal.financialCharacteristics}
    ${context.deal.financialMechanism ? `Mecanismo detallado: ${JSON.stringify(context.deal.financialMechanism)}` : ''}
    
    KPIs vinculados: ${context.kpis.length}
    SPTs: ${context.kpis.reduce((sum: number, kpi: any) => sum + (kpi.spts?.length || 0), 0)}

    La sección debe incluir:
    1. Descripción del mecanismo financiero
    2. Tabla de bonificaciones/penalizaciones según niveles de cumplimiento
    3. Condiciones específicas
    4. Confirmación de alineación con SLLP

    Formato: Texto profesional en español con tabla de mecanismo financiero.
  `;

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: prompt,
  });

  return {
    title: "Características del préstamo",
    content: response.text || ""
  };
}

async function generateReporting(context: any): Promise<SPOSection> {
  const prompt = `
    Genera la sección de Reporting para la SPO.

    Compromisos de reporte:
    - Frecuencia: ${context.reporting?.frequency || 'Anual'}
    - Contenido: ${context.reporting?.content?.join(', ') || 'Rendimiento de KPIs y SPTs'}
    - Metodología: ${context.reporting?.methodology ? 'Incluida' : 'No especificada'}

    La sección debe incluir:
    1. Compromisos de reporte (frecuencia, contenido)
    2. Metodología de seguimiento
    3. Proceso de comunicación de modificaciones
    4. Alineación con principios SLLP

    Formato: Texto profesional en español.
  `;

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: prompt,
  });

  return {
    title: "Reporting",
    content: response.text || ""
  };
}

async function generateVerification(context: any): Promise<SPOSection> {
  const prompt = `
    Genera la sección de Verificación para la SPO.

    Proceso de verificación:
    - Interna: ${context.verification?.internal ? 'Sí' : 'No'}
    - Externa: ${context.verification?.external ? 'Sí' : 'No'}
    - Proveedor externo: ${context.verification?.externalProvider || 'No especificado'}
    - Alcance: ${context.verification?.scope || 'No especificado'}
    - Vinculado a EINF: ${context.verification?.linkedToEINF ? 'Sí' : 'No'}

    La sección debe incluir:
    1. Proceso de verificación interna
    2. Proceso de verificación externa (tercero independiente)
    3. Alcance de la verificación
    4. Vinculación con EINF si aplica
    5. Alineación con principios SLLP

    Formato: Texto profesional en español.
  `;

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: prompt,
  });

  return {
    title: "Verificación",
    content: response.text || ""
  };
}

async function generateConclusion(context: any): Promise<SPOSection> {
  const prompt = `
    Genera la sección de Conclusión para la SPO.

    Empresa: ${context.company.name}
    Tipo de préstamo: ${context.deal.productType}
    
    Resumen de KPIs:
    ${context.kpis.map((kpi: any, i: number) => `
      KPI ${i + 1}: ${kpi.name} - Evaluación: ${kpi.nworldEvaluation?.level || 'No evaluada'}
    `).join('\n')}

    Resumen de SPTs:
    ${context.kpis.flatMap((kpi: any, kpiIndex: number) =>
      (kpi.spts || []).map((spt: any, sptIndex: number) =>
        `SPT ${sptIndex + 1} (KPI ${kpiIndex + 1}): ${spt.ambition}`
      )
    ).join('\n')}

    La conclusión debe incluir:
    1. Resumen de la intención del préstamo
    2. Resumen de evaluación de KPIs y SPTs
    3. Evaluación de alineación con SLLP
    4. Opinión final consolidada

    Formato: Texto profesional en español, conclusivo y estructurado.
  `;

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: prompt,
  });

  return {
    title: "Conclusión",
    content: response.text || ""
  };
}

async function generateScopeAndLimitations(context: any): Promise<SPOSection> {
  const prompt = `
    Genera la sección de Alcance y Limitaciones para la SPO.

    Esta sección debe incluir:
    1. Metodología utilizada
    2. Fuentes de información (públicas y privadas)
    3. Proceso de evaluación
    4. Limitaciones del análisis
    5. Exenciones de responsabilidad estándar
    6. Información de contacto

    Formato: Texto profesional en español con lenguaje legal apropiado.
  `;

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: prompt,
  });

  return {
    title: "Alcance y limitaciones",
    content: response.text || ""
  };
}

async function generateAnnexes(): Promise<SPOSection[]> {
  const annex1Prompt = `
    Genera el Anexo 1: Principios de SLLP detallados.

    Debe incluir la descripción de los 5 principios:
    1. Selección de los KPIs
    2. Calibración de SPTs
    3. Características del préstamo
    4. Reporte
    5. Verificación

    Para cada principio, incluir los criterios de evaluación según SLLP 2025.

    Formato: Texto estructurado profesional en español.
  `;

  const annex2Prompt = `
    Genera el Anexo 2: Criterios de evaluación de BBVA.

    Debe incluir:
    1. Escala de evaluación del rendimiento ESG del emisor y relevancia/materialidad de los KPIs:
       - Muy Alta
       - Alta
       - Media
       - Baja
       - Nula
    
    2. Criterio de evaluación de la ambición del emisor de SPTs:
       - Muy Ambicioso
       - Ambicioso
       - Alineado
       - Poco Ambicioso
       - No Alineado

    Para cada nivel, incluir la descripción de los criterios.

    Formato: Texto estructurado profesional en español con tablas.
  `;

  const [annex1, annex2] = await Promise.all([
    ai.models.generateContent({ model: MODEL_NAME, contents: annex1Prompt }),
    ai.models.generateContent({ model: MODEL_NAME, contents: annex2Prompt })
  ]);

  return [
    {
      title: "Anexo 1: Principios de SLLP",
      content: annex1.text || ""
    },
    {
      title: "Anexo 2: Criterios de evaluación de BBVA",
      content: annex2.text || ""
    }
  ];
}

function assembleFullSPO(sections: SPOSection[], annexes: SPOSection[], context: any): string {
  const parts = [
    `Second Party Opinion\n${context.company.name} ${context.deal.productType}\n`,
    `\n${sections[0].title}\n${sections[0].content}\n`,
    `\n${sections[1].title}\n${sections[1].content}\n`,
    `\n${sections[2].title}\n${sections[2].content}\n`,
    `\n${sections[3].title}\n${sections[3].content}\n`,
    `\n${sections[4].title}\n${sections[4].content}\n`,
    `\n${sections[5].title}\n${sections[5].content}\n`,
    `\n${sections[6].title}\n${sections[6].content}\n`,
    `\n${sections[7].title}\n${sections[7].content}\n`,
    `\n${sections[8].title}\n${sections[8].content}\n`,
    `\n${sections[9].title}\n${sections[9].content}\n`,
    `\n${sections[10].title}\n${sections[10].content}\n`,
    `\n${sections[11].title}\n${sections[11].content}\n`,
    ...annexes.map(annex => `\n${annex.title}\n${annex.content}\n`)
  ];

  return parts.join('\n');
}
