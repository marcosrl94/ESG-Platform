import { z } from 'zod';

/** Zod schemas for RiskAnalysisResult - guarantees valid structured output from AI */

export const hazardDetailSchema = z.object({
  name: z.string(),
  status: z.enum(['In-Scope', 'Out-of-Scope']),
  justification: z.string(),
  severity: z.enum(['Low', 'Medium', 'High']),
});

export const evidenceDocumentSchema = z.object({
  name: z.string(),
  type: z.enum(['Report', 'Certificate', 'Plan', 'Data']),
  status: z.enum(['Attached', 'Missing', 'Pending Review']),
});

export const taxonomyAssessmentSchema = z.object({
  environmentalObjective: z.enum(['Climate Change Mitigation', 'Climate Change Adaptation']),
  alignmentStatus: z.enum(['Aligned', 'Not Aligned', 'Partially Aligned']),
  activityType: z.enum(['Adapted Activity', 'Enabling Activity', 'Transitional Activity']),
  climateScenarios: z.object({
    scenariosUsed: z.array(z.string()),
    timeHorizons: z.array(z.string()),
    dataResolution: z.string(),
    justification: z.string(),
  }),
  riskScreening: z.object({
    methodology: z.string(),
    methodologyByHazard: z.record(z.string()).optional(),
    materialRisks: z.array(z.string()),
    isProportionate: z.boolean(),
  }),
  adaptationSolutions: z.object({
    planDescription: z.string(),
    substantiallyReducesRisk: z.boolean(),
    natureBasedSolution: z.boolean(),
    dnshCompliant: z.boolean(),
    estimatedCost: z.number().optional(),
    implementationTimeline: z.string().optional(),
    insuranceCoverage: z
      .object({
        hasCoverage: z.boolean(),
        details: z.string(),
        recommendedAction: z.string(),
      })
      .optional(),
  }),
  evidence: z.object({
    documents: z.array(evidenceDocumentSchema),
    gapAnalysis: z.string(),
  }),
});

export const transmissionChannelSchema = z.object({
  hazard: z.string(),
  mechanism: z.string(),
  financialImpact: z.string(),
});

export const financingTermsSchema = z.object({
  productType: z.enum([
    'SLL (Sustainability Linked Loan)',
    'Green Loan',
    'Transition Loan',
    'Standard Loan',
  ]),
  baseRate: z.string(),
  sllDiscount: z.string(),
  maturity: z.string(),
  covenants: z.array(z.string()),
  kpis: z.array(z.string()),
});

export const riskAnalysisResultSchema = z.object({
  riskLane: z.enum(['Green Lane', 'Orange Lane', 'Red Lane']),
  vulnerabilityFactor: z.string(),
  climateThreat: z.string(),
  geoCoordinates: z.object({
    lat: z.number(),
    lng: z.number(),
  }),
  hazards: z.array(hazardDetailSchema),
  taxonomyAssessment: taxonomyAssessmentSchema,
  financialImpact: z.object({
    stressedRevenueDropPercentage: z.number(),
    stressedEbitda: z.number(),
    initialLeverage: z.number(),
    stressedLeverage: z.number(),
    shadowPdIncrease: z.string(),
    initialLtv: z.number().optional(),
    stressedAssetValueDrop: z.number().optional(),
    stressedLtv: z.number().optional(),
    postAdaptationRevenueDropPercentage: z.number(),
    postAdaptationEbitda: z.number(),
    postAdaptationLeverage: z.number(),
    postAdaptationShadowPd: z.string(),
    postAdaptationLtv: z.number().optional(),
    transmissionChannels: z.array(transmissionChannelSchema),
  }),
  financingProposal: financingTermsSchema,
  technicalAlert: z.string(),
  commercialPitch: z.string(),
});

export type RiskAnalysisResultZod = z.infer<typeof riskAnalysisResultSchema>;
