/**
 * In-memory store para assessments cuando DB no está disponible
 */
import { v4 as uuidv4 } from 'uuid';

interface StoredAssessment {
  id: string;
  clientId: string;
  type: string;
  status: string;
  version?: string;
  inputs?: Record<string, unknown>;
  outputs?: Record<string, unknown>;
  errorMessage?: string;
  createdAt: string;
  updatedAt?: string;
  completedAt?: string;
}

const store = new Map<string, StoredAssessment>();

export function createInMemoryAssessment(
  clientId: string,
  type: string,
  inputs: Record<string, unknown> = {},
  version?: string
): StoredAssessment {
  const id = uuidv4();
  const now = new Date().toISOString();
  const assessment: StoredAssessment = {
    id,
    clientId,
    type,
    status: 'pending',
    version: version || undefined,
    inputs,
    outputs: {},
    createdAt: now,
    updatedAt: now,
  };
  store.set(id, assessment);
  return assessment;
}

export function listInMemoryAssessments(clientId: string, type?: string): StoredAssessment[] {
  const all = Array.from(store.values()).filter((a) => a.clientId === clientId);
  if (type) return all.filter((a) => a.type === type);
  return all.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export function createAdvisoryInMemory(
  clientId: string,
  inputs: Record<string, unknown>,
  recommendation: unknown
): StoredAssessment {
  const a = createInMemoryAssessment(clientId, 'advisory', inputs, '1.0');
  a.status = 'completed';
  a.outputs = { recommendation };
  a.completedAt = new Date().toISOString();
  store.set(a.id, a);
  return a;
}
