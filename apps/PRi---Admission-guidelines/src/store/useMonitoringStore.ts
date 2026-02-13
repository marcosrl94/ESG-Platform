import { create } from 'zustand';
import type {
  PhysicalRiskFactorsConfig,
  HazardFactorConfig,
  DamageFunctionConfig,
  UserPerspective,
} from '../domain/types';
import { DEFAULT_PHYSICAL_RISK_FACTORS } from '../data/defaults/defaultPhysicalRiskFactors';

interface MonitoringState {
  factors: PhysicalRiskFactorsConfig;
  activePerspective: UserPerspective;

  setFactors: (factors: PhysicalRiskFactorsConfig | ((prev: PhysicalRiskFactorsConfig) => PhysicalRiskFactorsConfig)) => void;
  setActivePerspective: (p: UserPerspective) => void;
  toggleHazard: (hazardId: string, enabled: boolean) => void;
  updateHazard: (hazardId: string, updates: Partial<HazardFactorConfig>) => void;
  updateAnchorVariable: (id: string, value: number) => void;
  updateDamageFunction: (hazardId: string, updates: Partial<DamageFunctionConfig>) => void;
  setFactorsFromJson: (json: string) => { success: boolean; error?: string };
  getFactorsAsJson: () => string;
}

export const useMonitoringStore = create<MonitoringState>((set, get) => ({
  factors: DEFAULT_PHYSICAL_RISK_FACTORS,
  activePerspective: 'Risk',

  setFactors: (factors) =>
    set({
      factors: typeof factors === 'function' ? factors(get().factors) : factors,
    }),

  setActivePerspective: (p) => set({ activePerspective: p }),

  toggleHazard: (hazardId, enabled) =>
    set({
      factors: {
        ...get().factors,
        lastModified: new Date().toISOString(),
        hazards: get().factors.hazards.map((h) =>
          h.id === hazardId ? { ...h, enabled } : h
        ),
      },
    }),

  updateHazard: (hazardId, updates) =>
    set({
      factors: {
        ...get().factors,
        lastModified: new Date().toISOString(),
        hazards: get().factors.hazards.map((h) =>
          h.id === hazardId ? { ...h, ...updates } : h
        ),
      },
    }),

  updateAnchorVariable: (id, value) =>
    set({
      factors: {
        ...get().factors,
        lastModified: new Date().toISOString(),
        anchorVariables: get().factors.anchorVariables.map((a) =>
          a.id === id ? { ...a, defaultValue: value } : a
        ),
      },
    }),

  updateDamageFunction: (hazardId, updates) =>
    set({
      factors: {
        ...get().factors,
        lastModified: new Date().toISOString(),
        damageFunctions: get().factors.damageFunctions.map((df) =>
          df.hazardId === hazardId ? { ...df, ...updates } : df
        ),
      },
    }),

  setFactorsFromJson: (json) => {
    try {
      const parsed = JSON.parse(json) as PhysicalRiskFactorsConfig;
      if (!parsed.hazards || !Array.isArray(parsed.hazards)) {
        return { success: false, error: 'Invalid structure: hazards array required' };
      }
      parsed.lastModified = new Date().toISOString();
      set({ factors: parsed });
      return { success: true };
    } catch (e) {
      return { success: false, error: e instanceof Error ? e.message : 'Invalid JSON' };
    }
  },

  getFactorsAsJson: () =>
    JSON.stringify(get().factors, null, 2),
}));
