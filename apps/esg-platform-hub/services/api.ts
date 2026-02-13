/**
 * API client para autenticación - comparte backend con ecoinvest
 */
const RAILWAY_API = 'https://dnsh-evaluator-production.up.railway.app/api/v1';

function getApiBaseUrl(): string {
  const envUrl = (import.meta.env.VITE_API_URL || '').trim();
  const base = envUrl || RAILWAY_API;
  return base.replace(/\/$/, '');
}

class AuthApiClient {
  private baseURL = getApiBaseUrl();
  private token: string | null =
    typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;

  setToken(token: string | null) {
    this.token = token;
    if (typeof window !== 'undefined') {
      if (token) localStorage.setItem('auth_token', token);
      else localStorage.removeItem('auth_token');
    }
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${this.baseURL}${endpoint}`;
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    };
    if (this.token) {
      (headers as Record<string, string>)['Authorization'] = `Bearer ${this.token}`;
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000);

    try {
      const response = await fetch(url, { ...options, headers, signal: controller.signal });
      clearTimeout(timeoutId);

      if (!response.ok) {
        let msg = `HTTP ${response.status}`;
        try {
          const data = await response.json();
          msg = (data as { error?: string }).error ?? (data as { message?: string }).message ?? msg;
        } catch {
          // ignore
        }
        throw new Error(msg);
      }

      const ct = response.headers.get('content-type');
      if (ct?.includes('application/json')) {
        return (await response.json()) as T;
      }
      return undefined as T;
    } catch (e) {
      clearTimeout(timeoutId);
      if (e instanceof Error) throw e;
      throw new Error('Request failed');
    }
  }

  async login(email: string, password: string) {
    const res = await this.request<{ user: AuthUser; token: string; refreshToken?: string }>(
      '/auth/login',
      { method: 'POST', body: JSON.stringify({ email, password }) }
    );
    if (res?.token) this.setToken(res.token);
    return res;
  }

  async register(data: { email: string; password: string; name: string }) {
    const res = await this.request<{ user: AuthUser; token: string; refreshToken?: string }>(
      '/auth/register',
      { method: 'POST', body: JSON.stringify(data) }
    );
    if (res?.token) this.setToken(res.token);
    return res;
  }

  async loginWithGoogle(credential: string) {
    const res = await this.request<{ user: AuthUser; token: string; refreshToken?: string }>(
      '/auth/google',
      { method: 'POST', body: JSON.stringify({ credential }) }
    );
    if (res?.token) this.setToken(res.token);
    return res;
  }

  async getCurrentUser() {
    return this.request<{ user: AuthUser }>('/auth/me');
  }

  async logout(refreshToken?: string) {
    try {
      await this.request('/auth/logout', {
        method: 'POST',
        body: JSON.stringify({ refreshToken }),
      });
    } catch {
      // ignore
    }
    this.setToken(null);
  }
}

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: string;
  avatarUrl?: string | null;
  avatar_url?: string | null;
}

export const authApi = new AuthApiClient();
