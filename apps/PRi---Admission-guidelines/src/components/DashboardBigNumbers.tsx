import React from 'react';
import type { Operation } from '../domain/types';
import { PhysicalRiskCoverageTable } from './PhysicalRiskCoverageTable';

interface DashboardBigNumbersProps {
  operations: Operation[];
}

export const DashboardBigNumbers: React.FC<DashboardBigNumbersProps> = ({ operations }) => {
  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm p-6">
        <PhysicalRiskCoverageTable operations={operations} />
      </div>
    </div>
  );
};

