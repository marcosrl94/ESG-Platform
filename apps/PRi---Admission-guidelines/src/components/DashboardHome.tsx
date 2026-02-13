import React from 'react';
import type { Operation } from '../domain/types';
import { useAppStore } from '../store/useAppStore';
import { PortfolioStatusView } from './PortfolioStatusView';
import { PortfolioExposureView } from './PortfolioExposureView';
import { CovenantMonitoringView } from './CovenantMonitoringView';
import { ClientEvaluationView } from './ClientEvaluationView';

interface DashboardHomeProps {
  operations: Operation[];
}

export const DashboardHome: React.FC<DashboardHomeProps> = ({ operations }) => {
  const { monitoringSubView } = useAppStore();

  switch (monitoringSubView) {
    case 'portfolio-status':
      return <PortfolioStatusView operations={operations} />;
    case 'portfolio-exposure':
      return <PortfolioExposureView operations={operations} />;
    case 'covenant':
      return <CovenantMonitoringView />;
    case 'clients':
      return <ClientEvaluationView operations={operations} />;
    default:
      return <PortfolioStatusView operations={operations} />;
  }
};
