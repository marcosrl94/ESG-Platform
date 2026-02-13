/**
 * @esg-platform/api-client
 * Centralized API client for ESG Platform backend
 */

export interface ApiClientConfig {
  baseURL: string;
  /** Optional: token getter (e.g. from localStorage) */
  getToken?: () => string | null;
  /** Optional: timeout in ms */
  timeout?: number;
}

export interface ApiError {
  message: string;
  status?: number;
  code?: string;
}

export class ApiClientError extends Error {
  status?: number;
  code?: string;

  constructor(message: string, status?: number, code?: string) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.code = code;
  }
}

export class EsgApiClient {
  private baseURL: string;
  private getToken?: () => string | null;
  private timeout: number;

  constructor(config: ApiClientConfig) {
    this.baseURL = config.baseURL.replace(/\/$/, '');
    this.getToken = config.getToken;
    this.timeout = config.timeout ?? 30000;
  }

  private async request<T>(
    path: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseURL}${path}`;
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    const token = this.getToken?.();
    if (token) {
      (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeout);

    try {
      const response = await fetch(url, {
        ...options,
        headers,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        let errorMessage = `HTTP ${response.status}: ${response.statusText}`;
        try {
          const errorData = await response.json();
          errorMessage = (errorData as { error?: string; message?: string }).error
            ?? (errorData as { error?: string; message?: string }).message
            ?? errorMessage;
        } catch {
          // Response is not JSON
        }
        throw new ApiClientError(
          errorMessage,
          response.status,
          (await response.json().catch(() => ({})) as { code?: string }).code
        );
      }

      const contentType = response.headers.get('content-type');
      if (contentType?.includes('application/json')) {
        return (await response.json()) as T;
      }
      return undefined as T;
    } catch (error: unknown) {
      clearTimeout(timeoutId);
      if (error instanceof ApiClientError) throw error;
      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          throw new ApiClientError('Request timeout', 408);
        }
        throw new ApiClientError(error.message);
      }
      throw new ApiClientError('Unknown error');
    }
  }

  /** Clients */
  async getClients() {
    return this.request<{ clients: import('@esg-platform/shared-types').Client[] }>('/clients');
  }

  async createClient(body: { name: string; sector?: string; country?: string; description?: string }) {
    return this.request<{ client: import('@esg-platform/shared-types').Client }>('/clients', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  async getClient(id: string) {
    return this.request<{ client: import('@esg-platform/shared-types').Client }>(`/clients/${id}`);
  }

  /** Operations (project finance) */
  async getOperations(params?: { clientId?: string }) {
    const qs = params?.clientId ? `?clientId=${encodeURIComponent(params.clientId)}` : '';
    return this.request<{ operations: unknown[]; pagination?: unknown }>(`/operations${qs}`);
  }

  async getOperation(id: string) {
    return this.request<{ operation: unknown }>(`/operations/${id}`);
  }

  /** Assets (client-level) */
  async createClientAsset(clientId: string, body: { name?: string; address?: string; lat?: number; lon?: number; type: string; value?: number }) {
    return this.request<{ asset: import('@esg-platform/shared-types').Asset }>(
      `/clients/${clientId}/assets`,
      { method: 'POST', body: JSON.stringify(body) }
    );
  }

  /** Assessments */
  async createAssessmentRun(body: {
    clientId: string;
    type: 'onboarding' | 'physicalRisk' | 'dnsh' | 'advisory';
    inputs?: Record<string, unknown>;
    version?: string;
  }) {
    return this.request<{ assessment: import('@esg-platform/shared-types').AssessmentRun }>(
      '/assessments',
      { method: 'POST', body: JSON.stringify(body) }
    );
  }

  async getAssessments(clientId: string, type?: string) {
    const qs = type ? `?type=${encodeURIComponent(type)}` : '';
    return this.request<{ assessments: import('@esg-platform/shared-types').AssessmentRun[] }>(
      `/assessments/${clientId}${qs}`
    );
  }

  /** Advisory (recommendations) */
  async getAdvisoryRecommendations(clientId: string) {
    return this.request<{ recommendations: unknown[] }>(
      `/advisory/${clientId}/recommendations`
    );
  }

  async postAdvisoryRecommendation(clientId: string, payload: { recommendation?: unknown; inputs?: Record<string, unknown> }) {
    return this.request<{ recommendation: unknown }>(
      `/advisory/${clientId}/recommendations`,
      { method: 'POST', body: JSON.stringify(payload) }
    );
  }

  /** Generic GET for custom paths */
  get<T = unknown>(path: string): Promise<T> {
    return this.request<T>(path);
  }

  /** Generic POST for custom paths */
  post<T = unknown>(path: string, body: unknown): Promise<T> {
    return this.request<T>(path, {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }
}

/** Default API base - backend DNSH Railway prod */
export const DEFAULT_API_BASE = 'https://dnsh-evaluator-production.up.railway.app/api/v1';

/** Factory for browser usage with localStorage token. Pasa baseURL desde VITE_API_URL en cada app. */
export function createEsgApiClient(baseURL: string, options?: { timeout?: number }) {
  return new EsgApiClient({
    baseURL: baseURL.replace(/\/$/, ''),
    getToken: () => (typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null),
    timeout: options?.timeout,
  });
}

/** Unificación de datos entre módulos - compañías y contratos */
export {
  hasPlatformSession,
  clientToCompanyProfile,
  operationToDealSummary,
  fetchPlatformCompanies,
  fetchPlatformDeals,
} from './platformData';
export type {
  PlatformCompanyProfile,
  PlatformDealSummary,
} from './platformData';
