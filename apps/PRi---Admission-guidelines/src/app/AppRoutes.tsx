import React from 'react';
import { useAppStore } from '../store/useAppStore';
import { useOperationsStore } from '../store/useOperationsStore';
import { useRunAnalysis } from '../hooks/useRunAnalysis';
import { DashboardHome } from '../components/DashboardHome';
import { PortfolioView } from '../components/PortfolioView';
import { InputSection } from '../components/InputSection';
import { ProcessingState } from '../components/ProcessingState';
import { ConfigurationView } from '../components/ConfigurationView';
import { MonitoringView } from '../components/MonitoringView';
import { ReportingView } from '../components/ReportingView';
import { WhatIfView } from '../components/WhatIfView';
import { ClientEvaluationInputView } from '../components/ClientEvaluationInputView';

export const AppRoutes: React.FC = () => {
  const { currentView, initialFormData, isProcessing } = useAppStore();
  const { operations } = useOperationsStore();
  const { runAnalysis } = useRunAnalysis();

  switch (currentView) {
    case 'dashboard':
      return <DashboardHome operations={operations} />;

    case 'portfolio':
      return <PortfolioView operations={operations} />;

    case 'configuration':
      return <ConfigurationView />;

    case 'monitoring':
      return <MonitoringView />;

    case 'client-evaluation':
      return <ClientEvaluationInputView />;

    case 'reporting':
      return <ReportingView />;

    case 'whatif':
      return <WhatIfView />;

    case 'new-assessment':
      return (
        <div className="max-w-4xl mx-auto fade-in">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">New Assessment</h1>
            <p className="text-slate-500 dark:text-slate-400">Input asset data to generate a climate risk profile and financing proposal.</p>
          </div>
          <InputSection
            onAnalyze={(payload) => runAnalysis(payload.data, { documentContext: payload.documentContext })}
            isLoading={isProcessing}
            initialData={initialFormData}
          />
        </div>
      );

    case 'processing':
      return (
        <div className="flex items-center justify-center h-full fade-in">
          <ProcessingState />
        </div>
      );

    case 'result':
      return <MonitoringView />;

    default:
      return <div className="p-10 text-center text-slate-500 dark:text-slate-400">View not found</div>;
  }
};
