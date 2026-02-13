/**
 * @esg-platform/shared-schemas
 * Zod schemas for API input/output validation
 */
import { z } from 'zod';

export const ClientCreateSchema = z.object({
  name: z.string().min(1),
  sector: z.string().optional(),
  country: z.string().optional(),
  description: z.string().optional(),
});

export const AssetCreateSchema = z.object({
  name: z.string().optional(),
  address: z.string().optional(),
  lat: z.number().optional(),
  lon: z.number().optional(),
  type: z.string().min(1),
  value: z.number().optional(),
});

export const AssessmentTypeSchema = z.enum(['onboarding', 'physicalRisk', 'dnsh', 'advisory']);

export const AssessmentRunCreateSchema = z.object({
  clientId: z.string().uuid(),
  type: AssessmentTypeSchema,
  inputs: z.record(z.unknown()).optional(),
  version: z.string().optional(),
});

export type ClientCreateInput = z.infer<typeof ClientCreateSchema>;
export type AssetCreateInput = z.infer<typeof AssetCreateSchema>;
export type AssessmentRunCreateInput = z.infer<typeof AssessmentRunCreateSchema>;
