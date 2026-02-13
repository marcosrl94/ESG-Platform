import type { Client } from '../../domain/types';

/** Clientes sin activo vinculado: evaluación por proxy país/región */
export const MOCK_CLIENTS: Client[] = [
  {
    id: 'cli-1',
    clientName: 'Global Agro Holdings',
    sector: 'Agriculture',
    totalExposure: 45.0,
    lastUpdated: '2024-02-15T10:00:00Z',
    countryExposure: [
      { country: 'Spain', region: 'Andalucía', exposurePct: 55, amountMeur: 24.75 },
      { country: 'Spain', region: 'Valencia', exposurePct: 25, amountMeur: 11.25 },
      { country: 'Portugal', exposurePct: 20, amountMeur: 9.0 },
    ],
  },
  {
    id: 'cli-2',
    clientName: 'Nordic Industrial Group',
    sector: 'Manufacturing',
    totalExposure: 120.0,
    lastUpdated: '2024-02-10T14:30:00Z',
    countryExposure: [
      { country: 'Germany', exposurePct: 40, amountMeur: 48 },
      { country: 'Netherlands', exposurePct: 30, amountMeur: 36 },
      { country: 'Poland', exposurePct: 30, amountMeur: 36 },
    ],
  },
  {
    id: 'cli-3',
    clientName: 'Mediterranean Hospitality Corp',
    sector: 'Hospitality',
    totalExposure: 85.0,
    lastUpdated: '2024-02-08T09:00:00Z',
    countryExposure: [
      { country: 'Spain', region: 'Costa del Sol', exposurePct: 45, amountMeur: 38.25 },
      { country: 'Spain', region: 'Baleares', exposurePct: 30, amountMeur: 25.5 },
      { country: 'Italy', exposurePct: 25, amountMeur: 21.25 },
    ],
  },
  {
    id: 'cli-4',
    clientName: 'Americas Energy Partners',
    sector: 'Energy',
    totalExposure: 200.0,
    lastUpdated: '2024-02-01T11:00:00Z',
    countryExposure: [
      { country: 'United States', region: 'Texas', exposurePct: 50, amountMeur: 100 },
      { country: 'United States', region: 'California', exposurePct: 30, amountMeur: 60 },
      { country: 'Mexico', exposurePct: 20, amountMeur: 40 },
    ],
  },
];
