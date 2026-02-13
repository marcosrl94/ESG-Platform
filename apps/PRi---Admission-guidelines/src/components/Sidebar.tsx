import React from 'react';
import {
  Upload,
  LayoutDashboard,
  FolderOpen,
  PlusCircle,
  Activity,
  BarChart3,
  Settings,
  LogOut,
  ChevronRight,
  FileText,
  TrendingDown,
  Briefcase,
  Database,
  Layers,
  AlertTriangle,
  Users,
  Shield,
  Map,
  Sun,
  Moon,
  FlaskConical,
} from 'lucide-react';
import { ModuleSwitcher } from '@esg-platform/ui';
import { useAppStore, type ViewId, type ConfigTabId, type EvaluationTabId, type MonitoringSubViewId, type WhatIfSubViewId } from '../store/useAppStore';
import { useThemeStore } from '../store/useThemeStore';

type MenuSectionId = 'carga' | 'monitoring' | 'clientes' | 'evaluacion' | 'whatif' | 'reporting' | 'configuracion';

interface SubItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  action: () => void;
}

interface SectionDef {
  id: MenuSectionId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  defaultView?: ViewId;
  subItems: SubItem[];
}

function getActiveSection(currentView: ViewId): MenuSectionId {
  if (currentView === 'new-assessment' || currentView === 'portfolio') return 'carga';
  if (currentView === 'dashboard') return 'monitoring';
  if (currentView === 'client-evaluation') return 'clientes';
  if (currentView === 'monitoring' || currentView === 'result') return 'evaluacion';
  if (currentView === 'whatif') return 'whatif';
  if (currentView === 'reporting') return 'reporting';
  if (currentView === 'configuration') return 'configuracion';
  return 'monitoring';
}

export const Sidebar: React.FC = () => {
  const { mode, toggle } = useThemeStore();
  const {
    currentView,
    configTab,
    evaluationTab,
    monitoringSubView,
    whatIfSubView,
    navigate,
    setConfigTab,
    setEvaluationTab,
    setMonitoringSubView,
    setWhatIfSubView,
  } = useAppStore();

  const activeSection = getActiveSection(currentView);

  const sections: SectionDef[] = [
    {
      id: 'carga',
      label: 'Carga',
      icon: Upload,
      defaultView: 'new-assessment',
      subItems: [
        {
          id: 'new-assessment',
          label: 'Nueva evaluación',
          icon: PlusCircle,
          action: () => navigate('new-assessment'),
        },
        {
          id: 'portfolio',
          label: 'Portfolio',
          icon: FolderOpen,
          action: () => navigate('portfolio'),
        },
      ],
    },
    {
      id: 'monitoring',
      label: 'Monitoring',
      icon: LayoutDashboard,
      defaultView: 'dashboard',
      subItems: [
        {
          id: 'portfolio-status',
          label: 'Portfolio Status',
          icon: LayoutDashboard,
          action: () => {
            navigate('dashboard');
            setMonitoringSubView('portfolio-status');
          },
        },
        {
          id: 'portfolio-exposure',
          label: 'Portfolio Exposure',
          icon: Map,
          action: () => {
            navigate('dashboard');
            setMonitoringSubView('portfolio-exposure');
          },
        },
        {
          id: 'covenant',
          label: 'Covenant Monitoring',
          icon: Shield,
          action: () => {
            navigate('dashboard');
            setMonitoringSubView('covenant');
          },
        },
        {
          id: 'clients',
          label: 'Visión Clientes',
          icon: Users,
          action: () => {
            navigate('dashboard');
            setMonitoringSubView('clients');
          },
        },
      ],
    },
    {
      id: 'clientes',
      label: 'Evaluación Clientes',
      icon: Users,
      defaultView: 'client-evaluation',
      subItems: [
        {
          id: 'client-evaluation',
          label: 'Nueva evaluación',
          icon: PlusCircle,
          action: () => navigate('client-evaluation'),
        },
      ],
    },
    {
      id: 'evaluacion',
      label: 'Evaluación Operaciones',
      icon: Activity,
      defaultView: 'monitoring',
      subItems: [
        {
          id: 'summary',
          label: 'Summary',
          icon: LayoutDashboard,
          action: () => {
            navigate('monitoring');
            setEvaluationTab('summary');
          },
        },
        {
          id: 'taxonomy',
          label: 'Taxonomy Assessment',
          icon: FileText,
          action: () => {
            navigate('monitoring');
            setEvaluationTab('taxonomy');
          },
        },
        {
          id: 'risks',
          label: 'Risk Overlay',
          icon: TrendingDown,
          action: () => {
            navigate('monitoring');
            setEvaluationTab('risks');
          },
        },
        {
          id: 'business',
          label: 'Business Conclusion',
          icon: Briefcase,
          action: () => {
            navigate('monitoring');
            setEvaluationTab('business');
          },
        },
      ],
    },
    {
      id: 'whatif',
      label: 'What-if analysis',
      icon: FlaskConical,
      defaultView: 'whatif',
      subItems: [
        {
          id: 'climate-layers',
          label: 'Climate Layers',
          icon: Layers,
          action: () => {
            navigate('whatif');
            setWhatIfSubView('climate-layers');
          },
        },
      ],
    },
    {
      id: 'reporting',
      label: 'Reporting',
      icon: BarChart3,
      defaultView: 'reporting',
      subItems: [
        {
          id: 'reporting',
          label: 'Informes',
          icon: BarChart3,
          action: () => navigate('reporting'),
        },
      ],
    },
    {
      id: 'configuracion',
      label: 'Configuración',
      icon: Settings,
      defaultView: 'configuration',
      subItems: [
        {
          id: 'hazard-config',
          label: 'Hazard Configuration',
          icon: Database,
          action: () => {
            navigate('configuration');
            setConfigTab('hazard-config');
          },
        },
        {
          id: 'file-repository',
          label: 'Repositorio de escenarios',
          icon: FileText,
          action: () => {
            navigate('configuration');
            setConfigTab('file-repository');
          },
        },
        {
          id: 'scenarios',
          label: 'Climate Scenarios',
          icon: Layers,
          action: () => {
            navigate('configuration');
            setConfigTab('scenarios');
          },
        },
        {
          id: 'thresholds',
          label: 'Risk Thresholds',
          icon: AlertTriangle,
          action: () => {
            navigate('configuration');
            setConfigTab('thresholds');
          },
        },
        {
          id: 'perspectives',
          label: 'Perspectives',
          icon: Users,
          action: () => {
            navigate('configuration');
            setConfigTab('perspectives');
          },
        },
      ],
    },
  ];

  const isSubActive = (section: SectionDef, sub: SubItem) => {
    if (section.id === 'clientes' && currentView === 'client-evaluation') {
      return sub.id === 'client-evaluation';
    }
    if (section.id === 'evaluacion' && currentView === 'monitoring') {
      return sub.id === evaluationTab;
    }
    if (section.id === 'configuracion' && currentView === 'configuration') {
      return sub.id === configTab;
    }
    if (section.id === 'monitoring' && currentView === 'dashboard') {
      return sub.id === monitoringSubView;
    }
    if (section.id === 'whatif' && currentView === 'whatif') {
      return sub.id === whatIfSubView;
    }
    if (sub.id === 'new-assessment' || sub.id === 'portfolio' || sub.id === 'reporting' || sub.id === 'client-evaluation') {
      return currentView === sub.id;
    }
    return false;
  };

  return (
    <div className="w-64 bg-[#0a0a0a] dark:bg-[#0a0a0a] text-slate-300 flex flex-col h-screen sticky top-0 border-r border-[#1a1a1a]">
      <div className="p-6 flex items-center gap-3 text-white border-b border-[#1a1a1a]">
        <div className="w-9 h-9 rounded-lg flex items-center justify-center font-bold text-sm bg-[#00ff88] text-black">
          360
        </div>
        <div>
          <span className="font-bold text-lg tracking-tight block">ESG Platform</span>
          <span className="text-xs text-slate-500 font-normal">Physical Risk</span>
        </div>
      </div>

      <div className="flex-1 py-4 px-3 overflow-y-auto space-y-0.5">
        {sections.map((section) => {
          const isExpanded = activeSection === section.id;
          const Icon = section.icon;

          return (
            <div key={section.id} className="space-y-0.5">
              <button
                onClick={() => {
                  section.defaultView && navigate(section.defaultView);
                  if (section.id === 'configuracion') setConfigTab(section.subItems[0].id as ConfigTabId);
                  if (section.id === 'evaluacion') setEvaluationTab('summary');
                  if (section.id === 'clientes') navigate('client-evaluation');
                  if (section.id === 'monitoring') setMonitoringSubView(section.subItems[0].id as MonitoringSubViewId);
                  if (section.id === 'whatif') setWhatIfSubView(section.subItems[0].id as WhatIfSubViewId);
                }}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg transition-colors text-sm font-semibold
                  ${isExpanded
                    ? 'bg-slate-800 dark:bg-slate-800/80 text-white'
                    : 'hover:bg-slate-800/70 dark:hover:bg-slate-700/50 text-slate-300 dark:text-slate-400 hover:text-white'
                  }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Icon className="w-5 h-5 shrink-0 text-slate-400 dark:text-slate-500" />
                  <span className="truncate whitespace-nowrap">{section.label}</span>
                </div>
                <ChevronRight
                  className={`w-4 h-4 text-slate-500 dark:text-slate-400 transition-transform ${isExpanded ? 'rotate-90' : ''}`}
                />
              </button>

              {isExpanded && (
                <div className="ml-4 pl-4 border-l border-slate-700 dark:border-slate-800 space-y-0.5">
                  {section.subItems.map((sub) => {
                    const SubIcon = sub.icon;
                    const active = isSubActive(section, sub);

                    return (
                      <button
                        key={sub.id}
                        onClick={sub.action}
                        className={`w-full flex items-center gap-2 px-2 py-2 rounded-lg transition-colors text-sm font-medium
                          ${active
                            ? 'bg-[#00ff88]/20 text-[#00ff88] border-l-2 border-[#00ff88]'
                            : 'text-slate-400 hover:bg-[#111111] hover:text-white'
                          }`}
                      >
                        <SubIcon className="w-4 h-4 shrink-0" />
                        <span className="truncate whitespace-nowrap">{sub.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="p-4 border-t border-[#1a1a1a] space-y-1">
        <div className="px-1">
          <ModuleSwitcher currentModuleId="physical-risk" theme="dark" />
        </div>
        <button
          type="button"
          onClick={toggle}
          className="flex items-center gap-3 w-full px-3 py-2 text-sm font-medium text-slate-400 dark:text-slate-500 hover:text-white rounded-lg hover:bg-slate-800 dark:hover:bg-slate-700 transition-colors"
          title={mode === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
        >
          {mode === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          {mode === 'dark' ? 'Modo claro' : 'Modo oscuro'}
        </button>
        <button className="flex items-center gap-3 w-full px-3 py-2 text-sm font-medium text-slate-400 dark:text-slate-500 hover:text-white rounded-lg hover:bg-slate-800 dark:hover:bg-slate-700 transition-colors">
          <LogOut className="w-5 h-5" />
          Sign Out
        </button>
      </div>
    </div>
  );
};
