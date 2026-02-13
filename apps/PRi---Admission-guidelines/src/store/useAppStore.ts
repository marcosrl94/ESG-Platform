import { create } from 'zustand';
import type { RiskAnalysisResult, AssetData } from '../domain/types';

export type ViewId =
  | 'dashboard'
  | 'portfolio'
  | 'new-assessment'
  | 'processing'
  | 'result'
  | 'configuration'
  | 'monitoring'
  | 'client-evaluation'
  | 'reporting'
  | 'whatif';

export type ConfigTabId = 'hazard-config' | 'file-repository' | 'scenarios' | 'thresholds' | 'perspectives';
/** Maps to ConfigurationView internal tab: hazard-config -> datasets (incl. Damage Functions) */
export const CONFIG_TAB_TO_VIEW: Record<ConfigTabId, string> = {
  'hazard-config': 'datasets',
  'file-repository': 'file-repository',
  scenarios: 'scenarios',
  thresholds: 'thresholds',
  perspectives: 'perspectives',
};
export type EvaluationTabId = 'summary' | 'taxonomy' | 'risks' | 'business';
export type MonitoringSubViewId = 'portfolio-status' | 'portfolio-exposure' | 'covenant' | 'clients';
export type WhatIfSubViewId = 'climate-layers';

interface AppState {
  currentView: ViewId;
  configTab: ConfigTabId;
  evaluationTab: EvaluationTabId;
  monitoringSubView: MonitoringSubViewId;
  whatIfSubView: WhatIfSubViewId;
  activeAnalysis: RiskAnalysisResult | null;
  activeAssetData: AssetData | null;
  initialFormData: AssetData | null;
  isProcessing: boolean;

  setCurrentView: (view: ViewId) => void;
  setConfigTab: (tab: ConfigTabId) => void;
  setEvaluationTab: (tab: EvaluationTabId) => void;
  setMonitoringSubView: (sub: MonitoringSubViewId) => void;
  setWhatIfSubView: (sub: WhatIfSubViewId) => void;
  setActiveAnalysis: (analysis: RiskAnalysisResult | null) => void;
  setActiveAssetData: (data: AssetData | null) => void;
  setInitialFormData: (data: AssetData | null) => void;
  setIsProcessing: (loading: boolean) => void;

  navigate: (view: ViewId) => void;
  /** Navega a nueva evaluación con datos prellenados (reassessment de histórico) */
  navigateToReassess: (data: AssetData) => void;
  clearFormAndAnalysis: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  currentView: 'dashboard',
  configTab: 'hazard-config',
  evaluationTab: 'summary',
  monitoringSubView: 'portfolio-status',
  whatIfSubView: 'climate-layers',
  activeAnalysis: null,
  activeAssetData: null,
  initialFormData: null,
  isProcessing: false,

  setCurrentView: (view) => set({ currentView: view }),
  setConfigTab: (tab) => set({ configTab: tab }),
  setEvaluationTab: (tab) => set({ evaluationTab: tab }),
  setMonitoringSubView: (sub) => set({ monitoringSubView: sub }),
  setWhatIfSubView: (sub) => set({ whatIfSubView: sub }),
  setActiveAnalysis: (analysis) => set({ activeAnalysis: analysis }),
  setActiveAssetData: (data) => set({ activeAssetData: data }),
  setInitialFormData: (data) => set({ initialFormData: data }),
  setIsProcessing: (loading) => set({ isProcessing: loading }),

  navigate: (view) => {
    set({ currentView: view });
    if (view === 'new-assessment') {
      set({ activeAnalysis: null, activeAssetData: null, initialFormData: null });
    }
  },

  navigateToReassess: (data) => {
    set({
      currentView: 'new-assessment',
      activeAnalysis: null,
      activeAssetData: null,
      initialFormData: data,
    });
  },

  clearFormAndAnalysis: () =>
    set({ activeAnalysis: null, activeAssetData: null }),
}));
