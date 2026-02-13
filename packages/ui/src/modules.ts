/**
 * Configuración compartida de módulos ESG Platform 360
 * Fuente única para navegación entre apps
 */

export interface ModuleConfig {
  id: string;
  name: string;
  description?: string;
  icon: string;
  url: string;
  color: string;
  external?: boolean;
}

function isLocalhost(): boolean {
  if (typeof window === 'undefined') return false;
  const h = window.location.hostname;
  return h === 'localhost' || h === '127.0.0.1';
}

/** URLs base - detecta entorno por hostname */
export const HUB_URL = isLocalhost() ? 'http://localhost:4000' : '/';
export const PLATFORM_API_BASE = isLocalhost() ? 'http://localhost:3001/api/v1' : 'https://dnsh-evaluator-production.up.railway.app/api/v1';

/** Lista de módulos para el switcher */
export function getPlatformModules(): ModuleConfig[] {
  const dev = isLocalhost();
  return [
    { id: 'hub', name: 'Hub', description: 'App Launcher', icon: 'Grid3X3', url: dev ? 'http://localhost:4000' : '/', color: 'from-[#00ff88] to-emerald-500' },
    { id: 'dnsh', name: 'DNSH Evaluator', description: 'Do No Significant Harm', icon: 'ShieldCheck', url: dev ? 'http://localhost:3000' : '/dnsh', color: 'from-emerald-500 to-teal-600' },
    { id: 'physical-risk', name: 'Physical Risk', description: 'Riesgo climático', icon: 'Map', url: dev ? 'http://localhost:3011' : '/physical-risk', color: 'from-amber-500 to-orange-600' },
    { id: 'greenflow', name: 'Greenflow Advisor', description: 'Recomendaciones ESG', icon: 'Leaf', url: dev ? 'http://localhost:3002' : '/greenflow', color: 'from-green-500 to-emerald-600' },
    { id: 'bbva-spo', name: 'BBVA SPO Generator', description: 'Generación SPO', icon: 'FileText', url: dev ? 'http://localhost:3003' : '/bbva-spo', color: 'from-blue-500 to-indigo-600' },
  ];
}

/** Construye URL con token de sesión para SSO entre módulos (hash, compatible con Hub) */
export function buildModuleUrl(moduleUrl: string, opts?: { token?: string | null }): string {
  const token = opts?.token ?? (typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null);
  if (!token) return moduleUrl;
  const sep = moduleUrl.includes('#') ? '&' : '#';
  return `${moduleUrl}${sep}esg_token=${encodeURIComponent(token)}`;
}
