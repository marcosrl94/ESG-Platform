/**
 * Demo Mode - Acceso directo a la app con datos pre-cargados, sin login ni backend
 * Activar con: /demo o ?demo=1
 */

export function isDemoMode(): boolean {
  if (typeof window === 'undefined') return false;
  if (window.location.pathname === '/demo') return true;
  const params = new URLSearchParams(window.location.search);
  return params.get('demo') === '1' || params.get('demo') === 'true';
}

export function getDemoModeUrl(): string {
  if (typeof window === 'undefined') return '/demo';
  const base = window.location.origin;
  return `${base}/demo`;
}
