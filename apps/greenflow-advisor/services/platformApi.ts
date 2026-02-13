/**
 * Platform API - Conecta Greenflow con el backend ESG unificado
 * Usa @esg-platform/api-client para clients, operations y assessments
 */
import { EsgApiClient } from '@esg-platform/api-client';
import type { Client } from '@esg-platform/shared-types';
import type { Case } from '../types';

const API_URL = (import.meta.env.VITE_API_URL || '').trim();
const RAILWAY_API = 'https://dnsh-evaluator-production.up.railway.app/api/v1';
const LOCAL_DEV_API = 'http://localhost:3001/api/v1';

function getBaseUrl(): string {
  const base = API_URL || (import.meta.env.DEV ? LOCAL_DEV_API : RAILWAY_API);
  return base.replace(/\/$/, '');
}

const api = new EsgApiClient({
  baseURL: getBaseUrl(),
  getToken: () => (typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null),
});

/** ¿Hay token y URL configurada para usar API? */
export function hasPlatformApi(): boolean {
  if (!API_URL && !RAILWAY_API) return false;
  const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;
  return !!token;
}

/** Lista de clientes desde la API */
export async function fetchClients(): Promise<Client[]> {
  const res = await api.getClients();
  return res?.clients ?? [];
}

/** Assessments tipo advisory para un cliente */
export async function fetchAdvisoryAssessments(clientId: string) {
  return api.getAssessments(clientId, 'advisory');
}

/** Crear cliente en la plataforma */
export async function createPlatformClient(data: { name: string; sector?: string; country?: string; description?: string }) {
  return api.createClient(data);
}

/** Crear assessment run tipo advisory (guarda Case completo en inputs) */
export async function createAdvisoryAssessment(clientId: string, caseInput: Record<string, unknown>, recommendation: unknown) {
  return api.createAssessmentRun({
    clientId,
    type: 'advisory',
    inputs: { caseInput, recommendation },
    version: '1.0',
  });
}

/** Mapea Client de la API -> Case mínimo para el dashboard */
export function clientToCase(client: Client): Case {
  return {
    id: `CS-API-${client.id}`,
    inputs: {
      clientName: client.name,
      clientType: 'Corporate' as any,
      sector: client.sector || 'General',
      country: client.country || '',
      revenue: 0,
      amount: 0,
      purpose: 'General Corporate Purposes' as any,
      projectDescription: client.description || '',
      availableKPIs: [],
      preference: 'Simplicity & Speed' as any,
      esgProfile: {
        transitionRisk: 3,
        physicalRisk: 3,
        natureRisk: 3,
        socialRisk: 3,
        governanceScore: 3,
      },
    },
    status: 'Evaluated',
    auditTrail: [],
    createdAt: client.createdAt || new Date().toISOString(),
    updatedAt: client.updatedAt || new Date().toISOString(),
    companyId: client.id,
  };
}

export { api };
