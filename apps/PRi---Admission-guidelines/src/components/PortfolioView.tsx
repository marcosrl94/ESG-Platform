import React, { useState, useMemo } from 'react';
import { Operation, RiskLane, BusinessLine } from '../domain/types';
import { Search, Filter, FileText, Eye, Play, X } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { applyDashboardFilter } from '../utils/hazardAggregation';
import type { DashboardFilter } from '../utils/hazardAggregation';

interface PortfolioViewProps {
  operations: Operation[];
}

export const PortfolioView: React.FC<PortfolioViewProps> = ({ operations }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [filter, setFilter] = useState<DashboardFilter>({
    businessLine: 'all',
    assetType: 'all',
    status: 'all',
  });
  const { setActiveAnalysis, setActiveAssetData, setInitialFormData, navigate } = useAppStore();

  const filteredByFilter = useMemo(() => applyDashboardFilter(operations, filter), [operations, filter]);
  const filteredOps = useMemo(() =>
    filteredByFilter.filter(op =>
      op.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      op.contractId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      op.location.toLowerCase().includes(searchTerm.toLowerCase())
    ),
    [filteredByFilter, searchTerm]
  );

  const businessLines = useMemo(() =>
    Array.from(new Set(operations.map((o) => o.businessLine).filter(Boolean))) as BusinessLine[],
    [operations]
  );
  const assetTypes = useMemo(() => {
    const base = filter.businessLine === 'all' ? operations : operations.filter((o) => o.businessLine === filter.businessLine);
    return Array.from(new Set(base.map((o) => o.data?.assetType).filter(Boolean))) as string[];
  }, [operations, filter.businessLine]);

  const hasActiveFilters = filter.businessLine !== 'all' || filter.assetType !== 'all' || filter.status !== 'all';
  const clearFilters = () => setFilter({ businessLine: 'all', assetType: 'all', status: 'all' });

  const getLaneBadge = (lane?: RiskLane) => {
    switch (lane) {
      case RiskLane.RED: return <span className="bg-red-100 dark:bg-red-900/50 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-800 px-2 py-1 rounded text-xs font-bold">RED LANE</span>;
      case RiskLane.ORANGE: return <span className="bg-orange-100 dark:bg-orange-900/50 text-orange-700 dark:text-orange-300 border border-orange-200 dark:border-orange-800 px-2 py-1 rounded text-xs font-bold">ORANGE LANE</span>;
      case RiskLane.GREEN: return <span className="bg-green-100 dark:bg-green-900/50 text-green-700 dark:text-green-300 border border-green-200 dark:border-green-800 px-2 py-1 rounded text-xs font-bold">GREEN LANE</span>;
      default: return <span className="bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-600 px-2 py-1 rounded text-xs font-bold">N/A</span>;
    }
  };

  const handleViewAnalysis = (op: Operation) => {
    if (op.analysis) {
      setActiveAnalysis(op.analysis);
      setActiveAssetData(op.data);
      navigate('monitoring');
    }
  };

  const handleAnalyzePending = (op: Operation) => {
    setInitialFormData(op.data);
    navigate('new-assessment');
  };

  return (
    <div className="space-y-6 fade-in h-full flex flex-col">
      <div className="flex justify-between items-center">
        <div>
           <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Portfolio Management</h1>
           <p className="text-slate-500 dark:text-slate-400 text-sm">Manage assessments across Client, Asset, and Contract hierarchies.</p>
        </div>
        <div className="flex gap-2">
           <button className="flex items-center gap-2 px-4 py-2 border border-slate-200 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-sm hover:bg-slate-50 dark:hover:bg-slate-700 font-medium">
             <FileText className="w-4 h-4" /> Export Report
           </button>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm flex-1 flex flex-col overflow-hidden">
        <div className="p-4 border-b border-slate-200 dark:border-slate-700 flex flex-col gap-4 bg-slate-50/50 dark:bg-slate-800/50">
          <div className="flex gap-4 flex-wrap">
            <div className="relative flex-1 min-w-[200px] max-w-md">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search by Client, Contract or Location..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm focus:ring-2 focus:ring-blue-500 dark:focus:ring-cyan-500 outline-none placeholder-slate-400 dark:placeholder-slate-500"
              />
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowFilters(!showFilters)}
                className={`flex items-center gap-2 px-3 py-2 border rounded-lg text-sm transition-colors
                  ${showFilters || hasActiveFilters
                    ? 'border-cyan-500 dark:border-cyan-500 bg-cyan-50 dark:bg-cyan-900/30 text-cyan-700 dark:text-cyan-300'
                    : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'
                  }`}
              >
                <Filter className="w-4 h-4" /> Filter
                {hasActiveFilters && <span className="w-2 h-2 rounded-full bg-cyan-500" />}
              </button>
              {hasActiveFilters && (
                <button type="button" onClick={clearFilters} className="flex items-center gap-1 px-2 py-1 text-xs text-slate-500 hover:text-slate-700 dark:hover:text-slate-300" title="Clear filters">
                  <X className="w-3.5 h-3.5" /> Clear
                </button>
              )}
            </div>
          </div>
          {showFilters && (
            <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-slate-200 dark:border-slate-600">
              <div>
                <label className="text-xs text-slate-500 dark:text-slate-400 block mb-1">Business Line</label>
                <select
                  value={filter.businessLine}
                  onChange={(e) => setFilter((f) => ({ ...f, businessLine: e.target.value as DashboardFilter['businessLine'], assetType: 'all' }))}
                  className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm"
                >
                  <option value="all">All</option>
                  {businessLines.map((bl) => (
                    <option key={bl} value={bl}>{bl}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs text-slate-500 dark:text-slate-400 block mb-1">Asset Type</label>
                <select
                  value={filter.assetType}
                  onChange={(e) => setFilter((f) => ({ ...f, assetType: e.target.value }))}
                  className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm"
                >
                  <option value="all">All</option>
                  {assetTypes.map((at) => (
                    <option key={at} value={at}>{at}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs text-slate-500 dark:text-slate-400 block mb-1">Status</label>
                <select
                  value={filter.status}
                  onChange={(e) => setFilter((f) => ({ ...f, status: e.target.value }))}
                  className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm"
                >
                  <option value="all">All</option>
                  <option value="Evaluated">Evaluated</option>
                  <option value="Pending">Pending</option>
                  <option value="Approved">Approved</option>
                  <option value="Denied">Denied</option>
                </select>
              </div>
            </div>
          )}
        </div>

        <div className="overflow-auto flex-1">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-slate-500 dark:text-slate-400 uppercase bg-slate-50 dark:bg-slate-800/80 sticky top-0 z-10 shadow-sm">
              <tr>
                <th className="px-6 py-4 text-slate-600 dark:text-slate-300">Contract ID</th>
                <th className="px-6 py-4 text-slate-600 dark:text-slate-300">Client / Asset</th>
                <th className="px-6 py-4 text-slate-600 dark:text-slate-300">Sector / Loc</th>
                <th className="px-6 py-4 text-slate-600 dark:text-slate-300">Exposure</th>
                <th className="px-6 py-4 text-slate-600 dark:text-slate-300">Status</th>
                <th className="px-6 py-4 text-slate-600 dark:text-slate-300">Risk Lane</th>
                <th className="px-6 py-4 text-center text-slate-600 dark:text-slate-300">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
              {filteredOps.map((op) => (
                <tr key={op.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 group transition-colors">
                  <td className="px-6 py-4 font-mono text-slate-500 dark:text-slate-400 text-xs">
                    {op.contractId}
                  </td>
                  <td className="px-6 py-4">
                    <div className="font-bold text-slate-900 dark:text-slate-100">{op.clientName}</div>
                    <div className="text-slate-500 dark:text-slate-400 text-xs flex items-center gap-1">
                       <span className="w-3 h-3" />{op.assetName}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-slate-600 dark:text-slate-400">
                    <div className="font-medium text-slate-800 dark:text-slate-200">{op.sector}</div>
                    <div className="text-xs text-slate-400 dark:text-slate-500">{op.location}</div>
                  </td>
                  <td className="px-6 py-4 font-medium text-slate-900 dark:text-slate-100">
                    {op.amount.toFixed(1)} M€
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium
                      ${op.status === 'Evaluated' ? 'bg-blue-50 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400'}
                    `}>
                      <span className={`w-1.5 h-1.5 rounded-full ${op.status === 'Evaluated' ? 'bg-blue-600' : 'bg-slate-500'}`}></span>
                      {op.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    {op.status === 'Evaluated' ? getLaneBadge(op.analysis?.riskLane) : <span className="text-slate-400 dark:text-slate-500 text-xs italic">Pending Analysis</span>}
                  </td>
                  <td className="px-6 py-4 text-center">
                    {op.status === 'Evaluated' ? (
                      <button 
                        onClick={() => handleViewAnalysis(op)}
                        className="text-blue-600 dark:text-cyan-400 hover:text-blue-800 dark:hover:text-cyan-300 hover:bg-blue-50 dark:hover:bg-cyan-900/30 p-2 rounded transition-colors"
                        title="View Analysis"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    ) : (
                      <button 
                         onClick={() => handleAnalyzePending(op)}
                         className="text-green-600 dark:text-emerald-400 hover:text-green-800 dark:hover:text-emerald-300 hover:bg-green-50 dark:hover:bg-emerald-900/30 p-2 rounded transition-colors flex items-center gap-1 mx-auto"
                         title="Run Analysis"
                      >
                         <Play className="w-4 h-4 fill-current" />
                         <span className="text-xs font-bold">Analyze</span>
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {filteredOps.length === 0 && (
                <tr>
                   <td colSpan={7} className="text-center py-12 text-slate-400 dark:text-slate-500">
                      No operations found matching your filters.
                   </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
