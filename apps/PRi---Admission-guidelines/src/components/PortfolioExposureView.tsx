import React, { useState, useMemo } from 'react';
import type { Operation } from '../domain/types';
import type { BusinessLine } from '../domain/types';
import { Filter, Layers } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { DashboardExposureMap } from './DashboardExposureMap';
import { DashboardBigNumbers } from './DashboardBigNumbers';
import { applyDashboardFilter } from '../utils/hazardAggregation';
import type { DashboardFilter, FilterLevel } from '../utils/hazardAggregation';
import type { ExposureMetricKey } from '../utils/exposureMetrics';

interface PortfolioExposureViewProps {
  operations: Operation[];
}

export const PortfolioExposureView: React.FC<PortfolioExposureViewProps> = ({ operations }) => {
  const { navigate, setMonitoringSubView } = useAppStore();

  const [filter, setFilter] = useState<DashboardFilter & { metric: ExposureMetricKey }>({
    businessLine: 'all',
    assetType: 'all',
    status: 'all',
    metric: 'ead',
  });

  const filteredOps = useMemo(() => applyDashboardFilter(operations, filter), [operations, filter]);

  const businessLines = useMemo(
    () => Array.from(new Set(operations.map((o) => o.businessLine).filter(Boolean))) as BusinessLine[],
    [operations]
  );

  const assetTypes = useMemo(() => {
    const base =
      filter.businessLine === 'all'
        ? operations
        : operations.filter((o) => o.businessLine === filter.businessLine);
    return Array.from(new Set(base.map((o) => o.data.assetType).filter(Boolean)));
  }, [operations, filter.businessLine]);

  const zoomLabel = useMemo(() => {
    const parts: string[] = [];
    if (filter.businessLine !== 'all') parts.push(filter.businessLine);
    if (filter.assetType !== 'all') parts.push(filter.assetType);
    if (filter.status !== 'all') parts.push(filter.status === 'Evaluated' ? 'Evaluado' : 'Pendiente');
    return parts.length ? parts.join(' › ') : 'Portfolio completo';
  }, [filter]);

  return (
    <div className="space-y-6 fade-in">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Portfolio Exposure</h1>
        <button
          onClick={() => setMonitoringSubView('portfolio-status')}
          className="text-sm text-slate-500 dark:text-slate-400 hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors"
        >
          ← Portfolio Status
        </button>
      </div>

      <div className="bg-slate-200 dark:bg-slate-900 text-slate-800 dark:text-white rounded-xl p-5 shadow-lg border border-slate-300 dark:border-slate-700">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <Filter className="w-5 h-5 text-slate-500 dark:text-slate-400" />
            <span className="font-semibold text-slate-700 dark:text-slate-200">Filtros</span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <div>
              <label className="text-xs text-slate-500 dark:text-slate-400 block mb-1">Negocio (1º)</label>
              <select
                value={filter.businessLine}
                onChange={(e) =>
                  setFilter((f) => ({
                    ...f,
                    businessLine: e.target.value as FilterLevel['businessLine'],
                    assetType: 'all',
                  }))
                }
                className="bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg px-4 py-2 text-sm font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-cyan-500 outline-none"
              >
                <option value="all">Todos</option>
                {businessLines.map((bl) => (
                  <option key={bl} value={bl}>
                    {bl}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs text-slate-500 dark:text-slate-400 block mb-1">Tipo activo (2º)</label>
              <select
                value={filter.assetType}
                onChange={(e) => setFilter((f) => ({ ...f, assetType: e.target.value }))}
                className="bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg px-4 py-2 text-sm font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-cyan-500 outline-none"
              >
                <option value="all">Todos</option>
                {assetTypes.map((at) => (
                  <option key={at} value={at}>
                    {at}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs text-slate-500 dark:text-slate-400 block mb-1">Estado</label>
              <select
                value={filter.status}
                onChange={(e) => setFilter((f) => ({ ...f, status: e.target.value }))}
                className="bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg px-4 py-2 text-sm font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-cyan-500 outline-none"
              >
                <option value="all">Todos</option>
                <option value="Evaluated">Evaluado</option>
                <option value="Pending">Pendiente</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-slate-500 dark:text-slate-400 block mb-1">Métrica (mapa)</label>
              <select
                value={filter.metric}
                onChange={(e) =>
                  setFilter((f) => ({ ...f, metric: e.target.value as ExposureMetricKey }))
                }
                className="bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg px-4 py-2 text-sm font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-cyan-500 outline-none"
              >
                <option value="ead">EAD (M€)</option>
                <option value="pdTtc">PD TTC (bps)</option>
                <option value="aal">AAL (M€)</option>
                <option value="ebitdaImpact">EBITDA Impact</option>
                <option value="opexImpact">OPEX Impact</option>
                <option value="capexImpact">CAPEX Impact</option>
              </select>
            </div>
          </div>
          <div className="ml-auto flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
            <Layers className="w-4 h-4" />
            {zoomLabel}
          </div>
        </div>
      </div>

      <DashboardExposureMap
        operations={filteredOps}
        metricFilter={filter.metric}
        onNavigateToPortfolio={() => navigate('portfolio')}
      />

      <DashboardBigNumbers operations={filteredOps} />
    </div>
  );
};
