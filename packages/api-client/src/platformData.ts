/**
 * @esg-platform/api-client
 * Adaptadores para unificar datos de compañías y contratos entre módulos.
 * Fuente única: platform API (clients + operations)
 */
import type { Client } from '@esg-platform/shared-types';

/** ¿Hay sesión de plataforma activa (token)? */
export function hasPlatformSession(): boolean {
  if (typeof window === 'undefined') return false;
  return !!localStorage.getItem('auth_token');
}

/** CompanyProfile mínimo para BBVA - mapeado desde Client de plataforma */
export interface PlatformCompanyProfile {
  id: string;
  name: string;
  description: string;
  sector: string;
  industryContext: string;
  sustainabilityStrategy: string;
  country?: string;
  createdAt?: string;
  updatedAt?: string;
}

/** Mapea Client (platform) -> CompanyProfile (BBVA) */
export function clientToCompanyProfile(client: Client): PlatformCompanyProfile {
  return {
    id: client.id,
    name: client.name,
    description: client.description ?? '',
    sector: client.sector ?? 'General',
    industryContext: client.sector ? `Sector ${client.sector}` : '',
    sustainabilityStrategy: 'Pendiente de análisis ESG',
    country: client.country,
    createdAt: client.createdAt,
    updatedAt: client.updatedAt,
  };
}

/** DealStructure mínimo para BBVA - mapeado desde Operation de plataforma */
export interface PlatformDealSummary {
  id: string;
  name: string;
  clientId?: string;
  segment?: string;
  amount?: number;
  createdAt?: string;
  updatedAt?: string;
}

/** Mapea Operation (platform) -> DealSummary mínimo */
export function operationToDealSummary(op: Record<string, unknown>): PlatformDealSummary {
  return {
    id: String(op.id ?? ''),
    name: String(op.name ?? 'Sin nombre'),
    clientId: op.client_id ? String(op.client_id) : undefined,
    segment: op.segment ? String(op.segment) : undefined,
    amount: typeof op.amount === 'number' ? op.amount : undefined,
    createdAt: op.created_at ? String(op.created_at) : undefined,
    updatedAt: op.updated_at ? String(op.updated_at) : undefined,
  };
}

/** Cliente API con métodos getClients y getOperations */
interface PlatformApiClient {
  getClients(): Promise<{ clients?: Client[] }>;
  getOperations(params?: { clientId?: string }): Promise<{ operations?: unknown[] }>;
}

/** Obtiene clientes de plataforma mapeados a CompanyProfile */
export async function fetchPlatformCompanies(
  api: PlatformApiClient
): Promise<PlatformCompanyProfile[]> {
  try {
    const res = await api.getClients();
    const clients = res?.clients ?? [];
    return clients.map(clientToCompanyProfile);
  } catch {
    return [];
  }
}

/** Obtiene operaciones de plataforma mapeadas a DealSummary */
export async function fetchPlatformDeals(
  api: PlatformApiClient,
  clientId?: string
): Promise<PlatformDealSummary[]> {
  try {
    const res = await api.getOperations(clientId ? { clientId } : undefined);
    const ops = (res?.operations ?? []) as Record<string, unknown>[];
    return ops.map(operationToDealSummary);
  } catch {
    return [];
  }
}
