import React, { useMemo, useState } from 'react';
import {
  Shield,
  AlertTriangle,
  CheckCircle,
  FileCheck,
  Flag,
  ChevronDown,
  ChevronUp,
  FileText,
  Calendar,
  ExternalLink,
  Upload,
  Send,
  ClipboardList,
  FileWarning,
  X,
} from 'lucide-react';
import type { EvidenceDocument } from '../domain/types';
import { useAppStore } from '../store/useAppStore';
import { useOperationsStore } from '../store/useOperationsStore';
import type { Operation } from '../domain/types';

export type CovenantStatus = 'compliant' | 'review' | 'flag';

function getDealsWithAdaptationCovenants(operations: Operation[]): Operation[] {
  return operations.filter((op) => {
    if (op.status !== 'Evaluated' || !op.analysis) return false;
    const tax = op.analysis.taxonomyAssessment;
    const fin = op.analysis.financingProposal;
    const hasAdaptationMeasures = tax.adaptationSolutions?.planDescription?.length > 0;
    const hasCovenants = (fin.covenants?.length ?? 0) > 0;
    const isAdaptationObjective = tax.environmentalObjective === 'Climate Change Adaptation';
    return hasAdaptationMeasures && (hasCovenants || isAdaptationObjective);
  });
}

function deriveCovenantStatus(op: Operation): CovenantStatus {
  if (!op.analysis) return 'review';
  const docs = op.analysis.taxonomyAssessment.evidence?.documents ?? [];
  const gapAnalysis = op.analysis.taxonomyAssessment.evidence?.gapAnalysis ?? '';
  const hasMissing = docs.some((d) => d.status === 'Missing');
  const hasPending = docs.some((d) => d.status === 'Pending Review');
  const allAttached = docs.length > 0 && docs.every((d) => d.status === 'Attached');

  if (allAttached && !gapAnalysis.toLowerCase().includes('missing') && !gapAnalysis.toLowerCase().includes('gap')) {
    return 'compliant';
  }
  if (hasMissing && (gapAnalysis.includes('Missing') || gapAnalysis.includes('lacks') || gapAnalysis.includes('gap'))) {
    return 'flag';
  }
  return 'review';
}

export const CovenantMonitoringView: React.FC = () => {
  const { setMonitoringSubView, navigate, setActiveAnalysis, setActiveAssetData } = useAppStore();
  const operations = useOperationsStore((s) => s.operations);

  const dealsWithCovenants = useMemo(() => getDealsWithAdaptationCovenants(operations), [operations]);

  const counts = useMemo(() => {
    const compliant = dealsWithCovenants.filter((op) => deriveCovenantStatus(op) === 'compliant').length;
    const review = dealsWithCovenants.filter((op) => deriveCovenantStatus(op) === 'review').length;
    const flag = dealsWithCovenants.filter((op) => deriveCovenantStatus(op) === 'flag').length;
    return { compliant, review, flag };
  }, [dealsWithCovenants]);

  const [statusFilter, setStatusFilter] = useState<CovenantStatus | 'all'>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [drawer, setDrawer] = useState<{
    action: 'upload' | 'request';
    op: Operation;
    doc: EvidenceDocument;
  } | null>(null);

  const filteredDeals = useMemo(() => {
    if (statusFilter === 'all') return dealsWithCovenants;
    return dealsWithCovenants.filter((op) => deriveCovenantStatus(op) === statusFilter);
  }, [dealsWithCovenants, statusFilter]);

  const handleOpenAnalysis = (op: Operation) => {
    if (op.analysis) {
      setActiveAnalysis(op.analysis);
      setActiveAssetData(op.data);
      navigate('monitoring');
    }
  };

  return (
    <div className="space-y-6 fade-in">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
          <Shield className="w-6 h-6 text-slate-400 dark:text-slate-500" />
          Covenant Monitoring
        </h1>
        <button
          onClick={() => setMonitoringSubView('portfolio-status')}
          className="text-sm text-slate-500 dark:text-slate-400 hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors"
        >
          ← Portfolio Status
        </button>
      </div>

      <p className="text-slate-600 dark:text-slate-400 max-w-2xl">
        Tracking de operaciones en cartera con préstamos ligados a adaptación climática. Gestión de flags, evidencias
        y cumplimiento de las medidas de adaptación pactadas.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={() => setStatusFilter(statusFilter === 'compliant' ? 'all' : 'compliant')}
          className={`bg-white dark:bg-slate-900 p-6 rounded-xl border shadow-sm text-left transition-all ${
            statusFilter === 'compliant' ? 'border-emerald-300 dark:border-emerald-600 ring-2 ring-emerald-200 dark:ring-emerald-900/50' : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
          }`}
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-emerald-100 dark:bg-emerald-900/50">
              <CheckCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            </div>
            <h3 className="font-bold text-slate-800 dark:text-slate-200">Compliant</h3>
          </div>
          <p className="text-3xl font-bold text-slate-900 dark:text-slate-100">{counts.compliant}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Evidencias al día</p>
        </button>
        <button
          type="button"
          onClick={() => setStatusFilter(statusFilter === 'review' ? 'all' : 'review')}
          className={`bg-white dark:bg-slate-900 p-6 rounded-xl border shadow-sm text-left transition-all ${
            statusFilter === 'review' ? 'border-amber-300 dark:border-amber-600 ring-2 ring-amber-200 dark:ring-amber-900/50' : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
          }`}
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-amber-100 dark:bg-amber-900/50">
              <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400" />
            </div>
            <h3 className="font-bold text-slate-800 dark:text-slate-200">En revisión</h3>
          </div>
          <p className="text-3xl font-bold text-slate-900 dark:text-slate-100">{counts.review}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Pendiente documentación</p>
        </button>
        <button
          type="button"
          onClick={() => setStatusFilter(statusFilter === 'flag' ? 'all' : 'flag')}
          className={`bg-white dark:bg-slate-900 p-6 rounded-xl border shadow-sm text-left transition-all ${
            statusFilter === 'flag' ? 'border-red-300 dark:border-red-600 ring-2 ring-red-200 dark:ring-red-900/50' : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
          }`}
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-red-100 dark:bg-red-900/50">
              <Flag className="w-5 h-5 text-red-600 dark:text-red-400" />
            </div>
            <h3 className="font-bold text-slate-800 dark:text-slate-200">Flag</h3>
          </div>
          <p className="text-3xl font-bold text-slate-900 dark:text-slate-100">{counts.flag}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Posible incumplimiento</p>
        </button>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700 flex flex-wrap items-center justify-between gap-4">
          <h3 className="font-bold text-slate-800 dark:text-slate-200">Deals con covenants de adaptación</h3>
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 dark:text-slate-400">Filtro:</span>
            <button
              type="button"
              onClick={() => setStatusFilter('all')}
              className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                statusFilter === 'all' ? 'bg-slate-800 dark:bg-slate-600 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600'
              }`}
            >
              Todos
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter('compliant')}
              className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                statusFilter === 'compliant' ? 'bg-emerald-600 dark:bg-emerald-500 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600'
              }`}
            >
              Compliant
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter('review')}
              className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                statusFilter === 'review' ? 'bg-amber-500 dark:bg-amber-600 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600'
              }`}
            >
              En revisión
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter('flag')}
              className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                statusFilter === 'flag' ? 'bg-red-600 dark:bg-red-500 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600'
              }`}
            >
              Flag
            </button>
          </div>
        </div>

        {dealsWithCovenants.length === 0 ? (
          <div className="p-8 text-center">
            <FileCheck className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
            <p className="text-slate-500 dark:text-slate-400 text-sm">
              No hay operaciones evaluadas con covenants de adaptación en cartera.
            </p>
            <p className="text-slate-400 dark:text-slate-500 text-xs mt-2">
              Los deals con préstamos Green/SLL/Transition que incluyan medidas de adaptación aparecerán aquí.
            </p>
          </div>
        ) : filteredDeals.length === 0 ? (
          <div className="p-6 text-center text-slate-500 dark:text-slate-400 text-sm">
            No hay deals con el filtro seleccionado.
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-700">
            {filteredDeals.map((op) => {
              const status = deriveCovenantStatus(op);
              const covenants = op.analysis!.financingProposal.covenants ?? [];
              const evidence = op.analysis!.taxonomyAssessment.evidence?.documents ?? [];
              const isExpanded = expandedId === op.id;

              const StatusBadge = () => (
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold uppercase ${
                    status === 'compliant'
                      ? 'bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300'
                      : status === 'flag'
                      ? 'bg-red-100 dark:bg-red-900/50 text-red-700 dark:text-red-300'
                      : 'bg-amber-100 dark:bg-amber-900/50 text-amber-700 dark:text-amber-300'
                  }`}
                >
                  {status === 'compliant' && <CheckCircle className="w-3 h-3" />}
                  {status === 'flag' && <Flag className="w-3 h-3" />}
                  {status === 'review' && <AlertTriangle className="w-3 h-3" />}
                  {status === 'compliant' ? 'Compliant' : status === 'flag' ? 'Flag' : 'En revisión'}
                </span>
              );

              return (
                <div key={op.id} className="bg-white dark:bg-slate-900/50">
                  <div
                    className="px-6 py-4 flex items-center justify-between hover:bg-slate-50/50 dark:hover:bg-slate-800/50 cursor-pointer transition-colors"
                    onClick={() => setExpandedId(isExpanded ? null : op.id)}
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-800 dark:text-slate-200 truncate">{op.assetName ?? op.clientName}</p>
                        <p className="text-sm text-slate-500 dark:text-slate-400 truncate">
                          {op.clientName} · {op.contractId} · {op.amount.toFixed(1)} M€
                        </p>
                      </div>
                      <StatusBadge />
                      <span className="text-xs text-slate-400 dark:text-slate-500 shrink-0">
                        {op.analysis!.financingProposal.productType}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenAnalysis(op);
                        }}
                        className="text-xs text-cyan-600 dark:text-cyan-400 hover:underline font-medium flex items-center gap-1"
                      >
                        <ExternalLink className="w-3 h-3" /> Ver análisis
                      </button>
                      {isExpanded ? <ChevronUp className="w-4 h-4 text-slate-400 dark:text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-400 dark:text-slate-500" />}
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="px-6 pb-6 pt-0 border-t border-slate-100 dark:border-slate-700 bg-slate-50/30 dark:bg-slate-800/50">
                      {/* Progress & status summary */}
                      <div className="pt-4 mb-6">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase">Cumplimiento documental</span>
                          <span className="text-sm font-bold text-slate-800 dark:text-slate-200">
                            {evidence.filter((d) => d.status === 'Attached').length}/{evidence.length} documentos
                          </span>
                        </div>
                        <div className="h-2 w-full bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              evidence.every((d) => d.status === 'Attached')
                                ? 'bg-emerald-500'
                                : evidence.some((d) => d.status === 'Missing')
                                ? 'bg-red-500'
                                : 'bg-amber-500'
                            }`}
                            style={{
                              width: `${evidence.length ? (evidence.filter((d) => d.status === 'Attached').length / evidence.length) * 100 : 0}%`,
                            }}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Covenants pactados */}
                        <div className="lg:col-span-1">
                          <h5 className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase mb-3 flex items-center gap-2">
                            <FileText className="w-3.5 h-3.5" /> Covenants pactados
                          </h5>
                          <ul className="space-y-2">
                            {covenants.map((c, i) => (
                              <li
                                key={i}
                                className="text-sm text-slate-700 dark:text-slate-300 flex items-start gap-2 p-2 rounded-lg bg-white dark:bg-slate-900/50 border border-slate-100 dark:border-slate-700"
                              >
                                <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 shrink-0 mt-1.5" />
                                {c}
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* Gestión documental */}
                        <div className="lg:col-span-2">
                          <h5 className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase mb-3 flex items-center gap-2">
                            <FileCheck className="w-3.5 h-3.5" /> Evidencias requeridas · Gestión
                          </h5>
                          <div className="space-y-3">
                            {evidence.map((doc, i) => {
                              const isAttached = doc.status === 'Attached';
                              const isMissing = doc.status === 'Missing';
                              const isPending = doc.status === 'Pending Review';
                              return (
                                <div
                                  key={i}
                                  className={`flex items-center justify-between gap-4 p-3 rounded-lg border ${
                                    isAttached
                                      ? 'bg-emerald-50/50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800'
                                      : isMissing
                                      ? 'bg-red-50/50 dark:bg-red-900/20 border-red-200 dark:border-red-800'
                                      : 'bg-amber-50/50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800'
                                  }`}
                                >
                                  <div className="flex items-center gap-3 min-w-0">
                                    <FileText className={`w-4 h-4 shrink-0 ${isAttached ? 'text-emerald-600 dark:text-emerald-400' : isMissing ? 'text-red-600 dark:text-red-400' : 'text-amber-600 dark:text-amber-400'}`} />
                                    <div>
                                      <p className="font-medium text-slate-800 dark:text-slate-200 text-sm truncate">{doc.name}</p>
                                      <p className="text-[10px] text-slate-500 dark:text-slate-400">{doc.type}</p>
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-2 shrink-0">
                                    <span
                                      className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase ${
                                        isAttached
                                          ? 'bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300'
                                          : isMissing
                                          ? 'bg-red-100 dark:bg-red-900/50 text-red-700 dark:text-red-300'
                                          : 'bg-amber-100 dark:bg-amber-900/50 text-amber-700 dark:text-amber-300'
                                      }`}
                                    >
                                      {doc.status}
                                    </span>
                                    {!isAttached && (
                                      <div className="flex gap-1">
                                        <button
                                          type="button"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            setDrawer({ action: 'upload', op, doc });
                                          }}
                                          className="p-1.5 rounded border border-slate-200 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-400 transition-colors"
                                          title="Subir documento"
                                        >
                                          <Upload className="w-3.5 h-3.5" />
                                        </button>
                                        <button
                                          type="button"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            setDrawer({ action: 'request', op, doc });
                                          }}
                                          className="p-1.5 rounded border border-slate-200 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-400 transition-colors"
                                          title="Solicitar al cliente"
                                        >
                                          <Send className="w-3.5 h-3.5" />
                                        </button>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>

                      {/* Acciones pendientes / Flags */}
                      {(evidence.some((d) => d.status !== 'Attached') || op.analysis!.taxonomyAssessment.evidence?.gapAnalysis) && (
                        <div className="mt-6 p-4 rounded-xl border-2 border-amber-200 dark:border-amber-800 bg-amber-50/80 dark:bg-amber-900/20">
                          <h5 className="text-xs font-bold text-amber-800 dark:text-amber-300 uppercase mb-3 flex items-center gap-2">
                            <ClipboardList className="w-3.5 h-3.5" /> Acciones pendientes · Subsanar
                          </h5>
                          <ul className="space-y-2 mb-3">
                            {evidence
                              .filter((d) => d.status === 'Missing')
                              .map((doc, i) => (
                                <li key={i} className="flex items-center gap-2 text-sm text-amber-900 dark:text-amber-200">
                                  <FileWarning className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                                  <span>Solicitar <strong>{doc.name}</strong> al cliente</span>
                                </li>
                              ))}
                            {evidence
                              .filter((d) => d.status === 'Pending Review')
                              .map((doc, i) => (
                                <li key={i} className="flex items-center gap-2 text-sm text-amber-900 dark:text-amber-200">
                                  <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                                  <span>Revisar <strong>{doc.name}</strong> y confirmar adjunto</span>
                                </li>
                              ))}
                          </ul>
                          {op.analysis!.taxonomyAssessment.evidence?.gapAnalysis && (
                            <div className="p-3 rounded-lg bg-amber-100/50 dark:bg-amber-900/30 border border-amber-200 dark:border-amber-700">
                              <p className="text-sm text-amber-900 dark:text-amber-200">{op.analysis!.taxonomyAssessment.evidence.gapAnalysis}</p>
                            </div>
                          )}
                          <div className="mt-3 flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => handleOpenAnalysis(op)}
                              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold bg-amber-600 dark:bg-amber-500 text-white hover:bg-amber-700 dark:hover:bg-amber-600 transition-colors"
                            >
                              <ExternalLink className="w-3.5 h-3.5" /> Ir a evidencia en análisis
                            </button>
                          </div>
                        </div>
                      )}

                      <div className="mt-4 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <Calendar className="w-3.5 h-3.5" />
                        Próxima revisión anual según condiciones del préstamo
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Drawer lateral: Subir documento / Solicitar al cliente — sin navegar fuera */}
      {drawer && (
        <>
          <div
            className="fixed inset-0 bg-slate-900/40 dark:bg-slate-950/60 z-40 backdrop-blur-sm"
            aria-hidden="true"
            onClick={() => setDrawer(null)}
          />
          <div className="fixed top-0 right-0 h-full w-full max-w-md bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-700 shadow-xl z-50 flex flex-col animate-[slideInRight_0.2s_ease-out]">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-700 shrink-0">
              <h3 className="font-bold text-slate-900 dark:text-slate-100">
                {drawer.action === 'upload' ? 'Subir documento' : 'Solicitar al cliente'}
              </h3>
              <button
                type="button"
                onClick={() => setDrawer(null)}
                className="p-2 rounded-lg border border-slate-200 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-400 transition-colors"
                aria-label="Cerrar"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
                <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Operación</p>
                <p className="font-medium text-slate-800 dark:text-slate-200">{drawer.op.assetName ?? drawer.op.clientName}</p>
                <p className="text-sm text-slate-600 dark:text-slate-400">{drawer.doc.name} · {drawer.doc.type}</p>
              </div>

              {drawer.action === 'upload' ? (
                <>
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Subir archivo</label>
                    <label className="block border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-xl p-8 text-center hover:border-cyan-500 dark:hover:border-cyan-500 transition-colors cursor-pointer bg-slate-50/50 dark:bg-slate-800/30 relative">
                      <Upload className="w-10 h-10 text-slate-400 dark:text-slate-500 mx-auto mb-2" />
                      <p className="text-sm text-slate-600 dark:text-slate-400">Arrastra un archivo aquí o haz clic para seleccionar</p>
                      <input type="file" className="sr-only" />
                    </label>
                  </div>
                  <button
                    type="button"
                    className="w-full py-2.5 rounded-lg bg-cyan-600 dark:bg-cyan-500 text-white font-medium hover:bg-cyan-700 dark:hover:bg-cyan-600 transition-colors"
                  >
                    Confirmar subida
                  </button>
                </>
              ) : (
                <>
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Mensaje al cliente</label>
                    <textarea
                      rows={4}
                      placeholder="Solicita al cliente la documentación requerida..."
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:ring-2 focus:ring-cyan-500 dark:focus:ring-cyan-500 focus:border-transparent"
                    />
                  </div>
                  <button
                    type="button"
                    className="w-full py-2.5 rounded-lg bg-cyan-600 dark:bg-cyan-500 text-white font-medium hover:bg-cyan-700 dark:hover:bg-cyan-600 transition-colors flex items-center justify-center gap-2"
                  >
                    <Send className="w-4 h-4" /> Enviar solicitud
                  </button>
                </>
              )}
            </div>
          </div>
          <style>{`
            @keyframes slideInRight {
              from { transform: translateX(100%); }
              to { transform: translateX(0); }
            }
          `}</style>
        </>
      )}
    </div>
  );
};
