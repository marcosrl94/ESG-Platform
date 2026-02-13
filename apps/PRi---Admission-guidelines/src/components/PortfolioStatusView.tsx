import React from 'react';
import { Operation, RiskLane } from '../domain/types';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { AlertTriangle, CheckCircle2, Clock, Euro, History, RotateCcw, XCircle } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';

interface PortfolioStatusViewProps {
  operations: Operation[];
}

const StatCard = ({
  title,
  value,
  sub,
  icon: Icon,
  color,
}: {
  title: string;
  value: string | number;
  sub: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
}) => (
  <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
    <div className="flex justify-between items-start">
      <div>
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">{title}</p>
        <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{value}</h3>
      </div>
      <div className={`p-2 rounded-lg ${color}`}>
        <Icon className="w-5 h-5 text-white" />
      </div>
    </div>
    <p className="text-xs text-slate-400 dark:text-slate-500 mt-4">{sub}</p>
  </div>
);

export const PortfolioStatusView: React.FC<PortfolioStatusViewProps> = ({ operations }) => {
  const { navigate, navigateToReassess } = useAppStore();

  const evaluatedOps = operations.filter((op) => op.status === 'Evaluated');
  const pendingOps = operations.filter((op) => op.status === 'Pending');
  const historicalOps = operations.filter((op) => op.status === 'Approved' || op.status === 'Denied');
  const totalExposure = operations.reduce((acc, curr) => acc + curr.amount, 0);
  const redLaneCount = evaluatedOps.filter((op) => op.analysis?.riskLane === RiskLane.RED).length;

  const handleReassess = (op: Operation) => {
    navigateToReassess(op.data);
  };

  const riskDistribution = [
    { name: 'Red Lane', value: redLaneCount, color: '#ef4444' },
    { name: 'Orange Lane', value: evaluatedOps.filter((op) => op.analysis?.riskLane === RiskLane.ORANGE).length, color: '#f97316' },
    { name: 'Green Lane', value: evaluatedOps.filter((op) => op.analysis?.riskLane === RiskLane.GREEN).length, color: '#22c55e' },
    { name: 'Pending', value: pendingOps.length, color: '#94a3b8' },
  ];

  return (
    <div className="space-y-6 fade-in">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Executive Overview</h1>
        <button
          onClick={() => navigate('new-assessment')}
          className="bg-cyan-600 dark:bg-cyan-500 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-cyan-700 dark:hover:bg-cyan-600 transition-colors"
        >
          + New Analysis
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard
          title="Total Exposure"
          value={`${totalExposure.toFixed(1)} M€`}
          sub="Across all active contracts"
          icon={Euro}
          color="bg-blue-500"
        />
        <StatCard
          title="Pending Reviews"
          value={pendingOps.length}
          sub="Operations awaiting AI analysis"
          icon={Clock}
          color="bg-slate-500"
        />
        <StatCard
          title="High Risk Assets"
          value={redLaneCount}
          sub="Red Lane Classification"
          icon={AlertTriangle}
          color="bg-red-500"
        />
        <StatCard
          title="Evaluated"
          value={evaluatedOps.length}
          sub="Completed this month"
          icon={CheckCircle2}
          color="bg-green-500"
        />
        <StatCard
          title="Historical"
          value={historicalOps.length}
          sub="Préstamos concedidos/denegados"
          icon={History}
          color="bg-violet-500"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm lg:col-span-1">
          <h3 className="font-bold text-slate-800 dark:text-slate-200 mb-4">Portfolio Risk Distribution</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={riskDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {riskDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap justify-center gap-4 text-xs">
            {riskDistribution.map((item) => (
              <div key={item.name} className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                <span className="text-slate-600 dark:text-slate-400 font-medium">{item.name} ({item.value})</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm lg:col-span-2 overflow-hidden flex flex-col">
          <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center">
            <h3 className="font-bold text-slate-800 dark:text-slate-200">Priority Attention (Red Lane / Pending)</h3>
            <button onClick={() => navigate('portfolio')} className="text-xs text-cyan-600 dark:text-cyan-400 hover:underline font-medium">
              View All
            </button>
          </div>
          <div className="overflow-y-auto flex-1">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-slate-500 dark:text-slate-400 uppercase bg-slate-50 dark:bg-slate-800/80 sticky top-0">
                <tr>
                  <th className="px-6 py-3">Client / Contract</th>
                  <th className="px-6 py-3">Asset</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3 text-right">Exposure</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                {[...pendingOps, ...evaluatedOps.filter((o) => o.analysis?.riskLane === RiskLane.RED)]
                  .slice(0, 10)
                  .map((op) => (
                    <tr key={op.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                      <td className="px-6 py-3">
                        <div className="font-medium text-slate-900 dark:text-slate-100">{op.clientName}</div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">{op.contractId}</div>
                      </td>
                      <td className="px-6 py-3 text-slate-600 dark:text-slate-400">
                        <div>{op.assetName}</div>
                        <div className="text-xs text-slate-400 dark:text-slate-500">{op.location}</div>
                      </td>
                      <td className="px-6 py-3">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border
                          ${op.status === 'Pending' ? 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-600' : ''}
                          ${op.analysis?.riskLane === RiskLane.RED ? 'bg-red-100 dark:bg-red-900/50 text-red-700 dark:text-red-300 border-red-200 dark:border-red-800' : ''}
                        `}
                        >
                          {op.status === 'Pending' ? 'Pending Review' : 'High Risk'}
                        </span>
                      </td>
                      <td className="px-6 py-3 text-right font-medium text-slate-700 dark:text-slate-300">
                        {op.amount.toFixed(1)} M€
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Historical: préstamos concedidos/denegados y selección para reassessment */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-violet-500 dark:text-violet-400" />
            <h3 className="font-bold text-slate-800 dark:text-slate-200">Préstamos históricos</h3>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Casos ya concedidos o denegados. Selecciona para reassessment.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-slate-500 dark:text-slate-400 uppercase bg-slate-50 dark:bg-slate-800/80 sticky top-0">
              <tr>
                <th className="px-6 py-3">Cliente / Contrato</th>
                <th className="px-6 py-3">Activo</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3">Fecha decisión</th>
                <th className="px-6 py-3 text-right">Exposure</th>
                <th className="px-6 py-3 text-right">Reassessment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
              {historicalOps.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-slate-500 dark:text-slate-400">
                    No hay préstamos históricos (concedidos/denegados) en el portfolio.
                  </td>
                </tr>
              ) : (
                historicalOps.map((op) => (
                  <tr key={op.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <td className="px-6 py-3">
                      <div className="font-medium text-slate-900 dark:text-slate-100">{op.clientName}</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">{op.contractId}</div>
                    </td>
                    <td className="px-6 py-3 text-slate-600 dark:text-slate-400">
                      <div>{op.assetName}</div>
                      <div className="text-xs text-slate-400 dark:text-slate-500">{op.location}</div>
                    </td>
                    <td className="px-6 py-3">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium border
                          ${op.status === 'Approved'
                            ? 'bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                            : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-600'}
                        `}
                      >
                        {op.status === 'Approved' ? (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        ) : (
                          <XCircle className="w-3.5 h-3.5" />
                        )}
                        {op.status === 'Approved' ? 'Concedido' : 'Denegado'}
                      </span>
                      {op.analysis?.riskLane && (
                        <div className="text-xs mt-0.5 text-slate-500 dark:text-slate-400">
                          {op.analysis.riskLane}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-3 text-slate-600 dark:text-slate-400">
                      {new Date(op.lastUpdated).toLocaleDateString('es-ES', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      })}
                    </td>
                    <td className="px-6 py-3 text-right font-medium text-slate-700 dark:text-slate-300">
                      {op.amount.toFixed(1)} M€
                    </td>
                    <td className="px-6 py-3 text-right">
                      <button
                        onClick={() => handleReassess(op)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium
                          bg-violet-50 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300
                          hover:bg-violet-100 dark:hover:bg-violet-900/50 border border-violet-200 dark:border-violet-700
                          transition-colors"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Reassess
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
