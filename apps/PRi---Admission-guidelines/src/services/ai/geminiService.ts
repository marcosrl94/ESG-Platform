import { GoogleGenAI, Type } from "@google/genai";
import { AssetData } from "../../domain/types";
import { riskAnalysisResultSchema } from "../../domain/schemas/riskAnalysis.schema";
import type { RiskAnalysisResult } from "../../domain/types";

let _ai: GoogleGenAI | null = null;

function getAI(): GoogleGenAI {
  if (!_ai) {
    const key = process.env.API_KEY ?? process.env.GEMINI_API_KEY;
    if (!key || key === "undefined") {
      throw new Error(
        "Falta la API Key de Gemini. Crea un archivo .env en la raíz con: GEMINI_API_KEY=tu_clave"
      );
    }
    _ai = new GoogleGenAI({ apiKey: key });
  }
  return _ai;
}

export interface AnalyzeRiskOptions {
  /** Optional RAG context: extracted text from PDFs, reports, etc. */
  documentContext?: string;
}

/**
 * Parse and validate AI response with Zod. Guarantees type-safe output.
 */
function parseAndValidateResponse(text: string): RiskAnalysisResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch (e) {
    throw new Error(`Invalid JSON from AI: ${e instanceof Error ? e.message : String(e)}`);
  }

  const result = riskAnalysisResultSchema.safeParse(parsed);
  if (!result.success) {
    const issues = result.error.issues
      .map((i) => `${i.path.join(".")}: ${i.message}`)
      .join("; ");
    throw new Error(`AI response validation failed: ${issues}`);
  }

  return result.data as RiskAnalysisResult;
}

/**
 * Build the analysis prompt, optionally with RAG context from uploaded documents.
 */
function buildPrompt(asset: AssetData, documentContext?: string): string {
  const basePrompt = `
    Analyze this asset:
    Company: ${asset.companyName}
    Sector: ${asset.sector}
    Location: ${asset.location}
    Asset Type: ${asset.assetType}
    
    Financial Data:
    - Loan Amount: ${asset.loanAmount}M€
    - Current EBITDA: ${asset.currentEbitda}M€
    - Current Debt: ${asset.currentDebt}M€
    ${asset.propertyValue ? `- Estimated Property Value: ${asset.propertyValue}M€` : ""}

    *Note: If property value is missing but sector is Real Estate, estimate a reasonable value based on Debt (assume 60% LTV).*
  `;

  if (documentContext && documentContext.trim()) {
    return `
    ## CONTEXT FROM CLIENT DOCUMENTS (use to enrich your analysis):
    ${documentContext}

    ## ASSET TO ANALYZE:
    ${basePrompt}
    `;
  }

  return basePrompt;
}

export const analyzeRisk = async (
  asset: AssetData,
  options?: AnalyzeRiskOptions
): Promise<RiskAnalysisResult> => {
  const modelId = "gemini-3-flash-preview";
  const documentContext = options?.documentContext;

  const systemInstruction = `
    You are a Senior Climate Risk Auditor and Structured Finance Expert for a top-tier bank.
    
    **OBJECTIVE:** 
    Perform a granular asset-level climate risk analysis and structure a financing proposal.

    **CRITICAL: DISTINGUISH MITIGATION VS. ADAPTATION**
    You must classify the "Environmental Objective" of the operation:
    1. **Climate Change Mitigation (Green Loan):**
       - Use this if the asset REDUCES carbon emissions (e.g., Solar Farm, Wind Park, EV Fleet, Energy Efficiency Retrofit).
       - In this case, "Physical Risk" is a *threat* to the asset's ability to operate. The adaptation plan is defensive (DNSH).
       - Product: **Green Loan** (Use of Proceeds).
    
    2. **Climate Change Adaptation (Resilience):**
       - Use this if the asset is standard (e.g., Agriculture, Hotel, Real Estate) but faces high physical risk, and the loan is for RESILIENCE.
       - In this case, "Adaptation" is the *purpose* of the financing.
       - Product: **SLL (Sustainability Linked Loan)** or **Transition Loan**.

    **SECTOR LOGIC:**
    - Real Estate/Hospitality -> Focus on LTV & Asset Value.
    - Agri/Energy/Industry -> Focus on EBITDA & Leverage.

    **INSURANCE AS MITIGANT (Orange → Green Lane):**
    - Adequate insurance coverage (paramétrico, multi-peril climático, etc.) reduces residual risk and can justify moving from Orange to Green Lane.
    - When the asset has substantial physical risk but insurance covers material hazards, consider Green Lane if adaptation + insurance substantially mitigates.
    - Populate adaptationSolutions.insuranceCoverage: hasCoverage (true/false), details (what is covered/excluded), recommendedAction (e.g. "Parametric Insurance required for flood").
    - If insurance is a key mitigant, reflect it in riskLane and commercialPitch.

    **OUTPUT REQUIREMENTS:**
    Generate a valid JSON response with the exact schema expected. All enums must match exactly.
    If context documents were provided, incorporate relevant findings (hazards, vulnerabilities, evidence gaps) into your analysis.
  `;

  const prompt = buildPrompt(asset, documentContext);

  const response = await getAI().models.generateContent({
    model: modelId,
    contents: prompt,
    config: {
      systemInstruction,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          riskLane: { type: Type.STRING, enum: ["Green Lane", "Orange Lane", "Red Lane"] },
          vulnerabilityFactor: { type: Type.STRING },
          climateThreat: { type: Type.STRING },
          geoCoordinates: {
            type: Type.OBJECT,
            properties: {
              lat: { type: Type.NUMBER },
              lng: { type: Type.NUMBER }
            },
            required: ["lat", "lng"]
          },
          hazards: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                status: { type: Type.STRING, enum: ["In-Scope", "Out-of-Scope"] },
                justification: { type: Type.STRING },
                severity: { type: Type.STRING, enum: ["Low", "Medium", "High"] }
              },
              required: ["name", "status", "justification", "severity"]
            }
          },
          taxonomyAssessment: {
            type: Type.OBJECT,
            properties: {
              environmentalObjective: { type: Type.STRING, enum: ["Climate Change Mitigation", "Climate Change Adaptation"] },
              alignmentStatus: { type: Type.STRING, enum: ["Aligned", "Not Aligned", "Partially Aligned"] },
              activityType: { type: Type.STRING, enum: ["Adapted Activity", "Enabling Activity", "Transitional Activity"] },
              climateScenarios: {
                type: Type.OBJECT,
                properties: {
                  scenariosUsed: { type: Type.ARRAY, items: { type: Type.STRING } },
                  timeHorizons: { type: Type.ARRAY, items: { type: Type.STRING } },
                  dataResolution: { type: Type.STRING },
                  justification: { type: Type.STRING }
                },
                required: ["scenariosUsed", "timeHorizons", "dataResolution", "justification"]
              },
              riskScreening: {
                type: Type.OBJECT,
                properties: {
                  methodology: { type: Type.STRING },
                  methodologyByHazard: {
                    type: Type.OBJECT,
                    additionalProperties: { type: Type.STRING },
                    description: "Metodología por cada hazard/riesgo material (opcional)"
                  },
                  materialRisks: { type: Type.ARRAY, items: { type: Type.STRING } },
                  isProportionate: { type: Type.BOOLEAN }
                },
                required: ["methodology", "materialRisks", "isProportionate"]
              },
              adaptationSolutions: {
                type: Type.OBJECT,
                properties: {
                  planDescription: { type: Type.STRING },
                  substantiallyReducesRisk: { type: Type.BOOLEAN },
                  natureBasedSolution: { type: Type.BOOLEAN },
                  dnshCompliant: { type: Type.BOOLEAN },
                  insuranceCoverage: {
                    type: Type.OBJECT,
                    description: "Insurance as mitigant - key for Orange to Green lane upgrade",
                    properties: {
                      hasCoverage: { type: Type.BOOLEAN },
                      details: { type: Type.STRING },
                      recommendedAction: { type: Type.STRING }
                    }
                  }
                },
                required: ["planDescription", "substantiallyReducesRisk", "natureBasedSolution", "dnshCompliant"]
              },
              evidence: {
                type: Type.OBJECT,
                properties: {
                  documents: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        name: { type: Type.STRING },
                        type: { type: Type.STRING, enum: ["Report", "Certificate", "Plan", "Data"] },
                        status: { type: Type.STRING, enum: ["Attached", "Missing", "Pending Review"] }
                      },
                      required: ["name", "type", "status"]
                    }
                  },
                  gapAnalysis: { type: Type.STRING }
                },
                required: ["documents", "gapAnalysis"]
              }
            },
            required: ["environmentalObjective", "alignmentStatus", "activityType", "climateScenarios", "riskScreening", "adaptationSolutions", "evidence"]
          },
          financialImpact: {
            type: Type.OBJECT,
            properties: {
              stressedRevenueDropPercentage: { type: Type.NUMBER },
              stressedEbitda: { type: Type.NUMBER },
              initialLeverage: { type: Type.NUMBER },
              stressedLeverage: { type: Type.NUMBER },
              shadowPdIncrease: { type: Type.STRING },
              initialLtv: { type: Type.NUMBER },
              stressedAssetValueDrop: { type: Type.NUMBER },
              stressedLtv: { type: Type.NUMBER },
              postAdaptationRevenueDropPercentage: { type: Type.NUMBER },
              postAdaptationEbitda: { type: Type.NUMBER },
              postAdaptationLeverage: { type: Type.NUMBER },
              postAdaptationShadowPd: { type: Type.STRING },
              postAdaptationLtv: { type: Type.NUMBER },
              transmissionChannels: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    hazard: { type: Type.STRING },
                    mechanism: { type: Type.STRING },
                    financialImpact: { type: Type.STRING }
                  },
                  required: ["hazard", "mechanism", "financialImpact"]
                }
              }
            },
            required: [
              "stressedRevenueDropPercentage",
              "stressedEbitda",
              "initialLeverage",
              "stressedLeverage",
              "shadowPdIncrease",
              "postAdaptationRevenueDropPercentage",
              "postAdaptationEbitda",
              "postAdaptationLeverage",
              "postAdaptationShadowPd",
              "transmissionChannels"
            ]
          },
          financingProposal: {
            type: Type.OBJECT,
            properties: {
              productType: { type: Type.STRING, enum: ["SLL (Sustainability Linked Loan)", "Green Loan", "Transition Loan", "Standard Loan"] },
              baseRate: { type: Type.STRING },
              sllDiscount: { type: Type.STRING },
              maturity: { type: Type.STRING },
              covenants: { type: Type.ARRAY, items: { type: Type.STRING } },
              kpis: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ["productType", "baseRate", "sllDiscount", "maturity", "covenants", "kpis"]
          },
          technicalAlert: { type: Type.STRING },
          commercialPitch: { type: Type.STRING }
        },
        required: ["riskLane", "vulnerabilityFactor", "climateThreat", "geoCoordinates", "hazards", "taxonomyAssessment", "financialImpact", "financingProposal", "technicalAlert", "commercialPitch"]
      }
    }
  });

  const text = response.text;
  if (!text) throw new Error("No response from AI");

  return parseAndValidateResponse(text);
};
