import React, { useMemo } from 'react';
import { ArrowLeft, FolderOpen, AlertTriangle } from 'lucide-react';
import type { Operation } from '../domain/types';
import { RiskLane } from '../domain/types';
import { useAppStore } from '../store/useAppStore';
import { useOperationsStore } from '../store/useOperationsStore';
import { RiskDashboard } from './RiskDashboard';
import { HazardBreakdown } from './HazardBreakdown';

function DealSuggestionCard({
  op,
  onClick,
  isRedLane,
}: {
  op: Operation;
  onClick: () => void;
  isRedLane?: boolean;
}) {
  const lane = op.analysis?.riskLane;
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full flex items-center justify-between p-4 rounded-lg border text-left transition-colors hover:shadow-md
        ${isRedLane
          ? 'border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/30 hover:bg-red-100 dark:hover:bg-red-900/50'
          : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/50'
        }`}
    >
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-slate-800 dark:text-slate-200 truncate">{op.assetName ?? op.clientName}</p>
        <p className="text-sm text-slate-500 dark:text-slate-400 truncate">
          {op.clientName} · {op.location} · {op.amount.toFixed(1)} M€
        </p>
      </div>
      {lane && (
        <span
          className={`ml-2 shrink-0 px-2 py-0.5 rounded text-xs font-bold ${
            lane === RiskLane.RED ? 'bg-red-200 dark:bg-red-900/50 text-red-800 dark:text-red-300' :
            lane === RiskLane.ORANGE ? 'bg-orange-200 dark:bg-orange-900/50 text-orange-800 dark:text-orange-300' :
            'bg-green-200 dark:bg-green-900/50 text-green-800 dark:text-green-300'
          }`}
        >
          {lane}
        </span>
      )}
    </button>
  );
}

function getSuggestedDeals(operations: Operation[]) {
  const evaluated = operations.filter((op) => op.status === 'Evaluated' && op.analysis);
  const redLane = evaluated
    .filter((op) => op.analysis?.riskLane === RiskLane.RED)
    .sort((a, b) => new Date(b.lastUpdated).getTime() - new Date(a.lastUpdated).getTime());
  const recent = evaluated
    .filter((op) => op.analysis?.riskLane !== RiskLane.RED)
    .sort((a, b) => new Date(b.lastUpdated).getTime() - new Date(a.lastUpdated).getTime())
    .slice(0, 5);
  return { redLane, recent };
}

/** Monitoring = vista de resultados de análisis. Se accede desde Portfolio al pinchar una operación evaluada. */
export const MonitoringView: React.FC = () => {
  const { activeAnalysis, activeAssetData, navigate, setActiveAnalysis, setActiveAssetData } = useAppStore();
  const setOperations = useOperationsStore((s) => s.setOperations);
  const operations = useOperationsStore((s) => s.operations);
  const currentOperations = useMemo(
    () => operations.filter((op) => op.analysis && op.analysis === activeAnalysis),
    [operations, activeAnalysis]
  );

  const suggestedDeals = useMemo(() => getSuggestedDeals(operations), [operations]);

  const handleSelectDeal = (op: Operation) => {
    if (op.analysis) {
      setActiveAnalysis(op.analysis);
      setActiveAssetData(op.data);
    }
  };

  if (!activeAnalysis) {
    const hasSuggestions = suggestedDeals.redLane.length > 0 || suggestedDeals.recent.length > 0;

    return (
      <div className="max-w-2xl mx-auto fade-in">
        <div className="text-center mb-8">
          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-200 mb-2">Selecciona un análisis</h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            Elige un deal evaluado para ver su análisis de riesgo físico.
          </p>
        </div>

        {hasSuggestions ? (
          <div className="space-y-6">
            {suggestedDeals.redLane.length > 0 && (
              <div>
                <h3 className="flex items-center gap-2 text-sm font-bold text-red-700 dark:text-red-400 mb-3">
                  <AlertTriangle className="w-4 h-4" />
                  Deals en Red Lane (prioridad)
                </h3>
                <ul className="space-y-2">
                  {suggestedDeals.redLane.map((op) => (
                    <DealSuggestionCard
                      key={op.id}
                      op={op}
                      onClick={() => handleSelectDeal(op)}
                      isRedLane
                    />
                  ))}
                </ul>
              </div>
            )}

            {suggestedDeals.recent.length > 0 && (
              <div>
                <h3 className="text-sm font-bold text-slate-600 dark:text-slate-400 mb-3">Últimos deals evaluados</h3>
                <ul className="space-y-2">
                  {suggestedDeals.recent.map((op) => (
                    <DealSuggestionCard
                      key={op.id}
                      op={op}
                      onClick={() => handleSelectDeal(op)}
                    />
                  ))}
                </ul>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-8">
            <p className="text-slate-500 dark:text-slate-400 text-sm mb-6">
              No hay deals evaluados todavía. Ejecuta un análisis o entra en Portfolio.
            </p>
            <button
              onClick={() => navigate('portfolio')}
              className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 dark:bg-cyan-600 text-white rounded-lg font-medium hover:bg-blue-700 dark:hover:bg-cyan-500 transition-colors"
            >
              <FolderOpen className="w-5 h-5" />
              Ir a Portfolio
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto fade-in space-y-6">
      <button
        onClick={() => navigate('portfolio')}
        className="mb-4 flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-cyan-400 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Portfolio
      </button>
      <RiskDashboard
        data={activeAnalysis}
        onReset={() => navigate('new-assessment')}
        onAssessmentChange={(taxonomyAssessment) => {
          if (!activeAnalysis) return;
          const newAnalysis = { ...activeAnalysis, taxonomyAssessment };
          setActiveAnalysis(newAnalysis);
          setOperations((ops) =>
            ops.map((op) => (op.analysis === activeAnalysis ? { ...op, analysis: newAnalysis } : op))
          );
        }}
      />
      <HazardBreakdown
        operations={currentOperations}
        activeAnalysis={activeAnalysis}
        activeAssetData={activeAssetData}
      />
    </div>
  );
};
