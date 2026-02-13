/**
 * Configuración de URLs de cada módulo de la plataforma.
 * Usa getPlatformModules de @esg-platform/ui + ALQUID externo
 */
import { getPlatformModules } from '@esg-platform/ui';

const platformModules = getPlatformModules();
export const MODULES = [
  ...platformModules.filter((m) => m.id !== 'hub'),
  {
    id: 'alquid-net-zero',
    name: 'ALQUID Net Zero',
    description: 'Net Zero, transition risk y portfolio alignment. Complementa Physical Risk',
    icon: 'Target',
    url: 'https://www.alquid.io/solution/net-zero',
    color: 'from-violet-500 to-purple-600',
    external: true,
  },
];
