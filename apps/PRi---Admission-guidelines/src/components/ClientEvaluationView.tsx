import React, { useState, useMemo } from 'react';
import type { Operation } from '../domain/types';
import { RiskLane } from '../domain/types';
import { useClientsStore } from '../store/useClientsStore';
import { useAppStore } from '../store/useAppStore';
import { computeClientRiskAssessment } from '../utils/countryHazardProxy';
import {
  Users,
  ChevronDown,
  ChevronRight,
  Globe,
  Thermometer,
  Droplets,
  Flame,
  Waves,
  Wind,
  AlertTriangle,
  CheckCircle2,
  Plus,
} from 'lucide-react';

const HAZARD_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  flood: Waves,
  coastal: Waves,
  heat: Thermometer,
  drought: Droplets,
  wildfire: Flame,
};

function formatExposure(client: { countryExposure: { country: string; region?: string; exposurePct: number }[] }) {
  return client.countryExposure
    .map((e) => (e.region ? `${e.country} (${e.region})` : e.country))
    .join(', ');
}

function riskLaneBadge(lane: RiskLane) {
  const isRed = lane === RiskLane.RED;
  const isOrange = lane === RiskLane.ORANGE;
  const isGreen = lane === RiskLane.GREEN;
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium border
        ${isRed ? 'bg-red-100 dark:bg-red-900/50 text-red-700 dark:text-red-300 border-red-200 dark:border-red-800' : ''}
        ${isOrange ? 'bg-amber-100 dark:bg-amber-900/50 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800' : ''}
        ${isGreen ? 'bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800' : ''}
      `}
    >
      {isRed && <AlertTriangle className="w-3.5 h-3.5" />}
      {isOrange && <AlertTriangle className="w-3.5 h-3.5" />}
      {isGreen && <CheckCircle2 className="w-3.5 h-3.5" />}
      {lane}
    </span>
  );
}

interface ClientEvaluationViewProps {
  operations: Operation[];
}

export const ClientEvaluationView: React.FC<ClientEvaluationViewProps> = ({ operations }) => {
  const { clients } = useClientsStore();
  const { navigate } = useAppStore();
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const { unifiedClients, assessments } = useMemo(() => {
    const clientNamesFromOps = new Set(
      operations.filter((o) => o.status === 'Evaluated' && o.analysis).map((o) => o.clientName)
    );
    const clientMap = new Map<string, { client: { id: string; clientName: string; sector: string; countryExposure: { country: string; region?: string; exposurePct: number }[]; totalExposure: number }; fromOps: boolean }>();
    for (const c of clients) {
      clientMap.set(c.clientName, { client: c, fromOps: false });
    }
    for (const name of clientNamesFromOps) {
      if (!clientMap.has(name)) {
        const opsForClient = operations.filter((o) => o.clientName === name);
        const first = opsForClient[0]!;
        clientMap.set(name, {
          client: {
            id: `client-ops-${name.replace(/\s+/g, '-')}`,
            clientName: name,
            sector: first.sector,
            countryExposure: [],
            totalExposure: opsForClient.reduce((s, o) => s + o.amount, 0),
            lastUpdated: new Date().toISOString(),
          },
          fromOps: true,
        });
      } else {
        clientMap.get(name)!.fromOps = true;
      }
    }
    const unifiedClients = Array.from(clientMap.values()).map((v) => v.client);
    const assessments = unifiedClients.map((c) => computeClientRiskAssessment(c, operations));
    return { unifiedClients, assessments };
  }, [clients, operations]);

  const sourceLabels = { 'bottom-up': 'Bottom-up', proxy: 'Proxy', hybrid: 'Híbrido' } as const;

  return (
    <div className="space-y-6 fade-in">
      <div className="flex justify-between items-start">
        <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
          <Users className="w-7 h-7 text-violet-500 dark:text-violet-400" />
          Visión Clientes
        </h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">
          Composición bottom-up desde localizaciones evaluadas. Proxy país/región cuando no hay datos completos.
        </p>
        </div>
        <button
          onClick={() => navigate('client-evaluation')}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-violet-600 dark:bg-violet-500 text-white text-sm font-medium hover:bg-violet-700 dark:hover:bg-violet-600"
        >
          <Plus className="w-4 h-4" /> Nueva evaluación
        </button>
      </div>

      <div className="bg-amber-50/80 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/50 rounded-xl p-4 text-sm text-amber-900 dark:text-amber-100">
        <strong>Metodología:</strong> Bottom-up: compone desde todas las localizaciones evaluadas del cliente (EAD-weighted).
        Proxy: cuando no hay ops evaluadas o cobertura incompleta, usa score por país/región.
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700">
          <h3 className="font-bold text-slate-800 dark:text-slate-200">Visión Clientes</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {unifiedClients.length} cliente{unifiedClients.length !== 1 ? 's' : ''} · Bottom-up + Proxy
          </p>
        </div>
        <div className="divide-y divide-slate-100 dark:divide-slate-700">
          {assessments.map((a) => {
            const client = unifiedClients.find((c) => c.id === a.clientId || c.clientName === a.clientName)!;
            const isExpanded = expandedId === a.clientId;
            const topHazard = [...a.hazardWeights].sort((x, y) => y.weightedScore - x.weightedScore)[0];

            return (
              <div key={a.clientId} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50">
                <button
                  onClick={() => setExpandedId(isExpanded ? null : a.clientId)}
                  className="w-full px-6 py-4 flex items-center justify-between text-left"
                >
                  <div className="flex items-center gap-4">
                    <div className="p-2 rounded-lg bg-violet-100 dark:bg-violet-900/40">
                      <Globe className="w-5 h-5 text-violet-600 dark:text-violet-400" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-slate-800 dark:text-slate-200">{a.clientName}</h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {client.sector}
                        {client.countryExposure?.length > 0 && ` · ${formatExposure(client)}`}
                        {a.source === 'bottom-up' && a.compositionDetails && ` · ${a.compositionDetails.locations.length} loc. evaluadas`}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-slate-600 dark:text-slate-400">
                      {client.totalExposure.toFixed(1)} M€
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      Score {a.overallScore}
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400 font-medium">
                      {sourceLabels[a.source]}
                    </span>
                    <div>{riskLaneBadge(a.syntheticRiskLane)}</div>
                    {topHazard && (
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        Top: {topHazard.hazardLabel} {topHazard.weightedScore}
                      </span>
                    )}
                    {isExpanded ? (
                      <ChevronDown className="w-5 h-5 text-slate-400" />
                    ) : (
                      <ChevronRight className="w-5 h-5 text-slate-400" />
                    )}
                  </div>
                </button>
                {isExpanded && (
                  <div className="px-6 pb-4 pt-0 border-t border-slate-100 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50">
                    {a.compositionDetails && a.compositionDetails.locations.length > 0 && (
                      <div className="mb-3 p-3 rounded-lg bg-emerald-50/80 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800">
                        <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase mb-2">Localizaciones evaluadas (bottom-up)</p>
                        <ul className="text-xs space-y-1">
                          {a.compositionDetails.locations.map((loc, i) => (
                            <li key={i} className="flex justify-between">
                              <span>{loc.assetName} · {loc.location}</span>
                              <span className="font-mono">{loc.ead.toFixed(1)} M€</span>
                              {riskLaneBadge(loc.riskLane)}
                            </li>
                          ))}
                        </ul>
                        {a.compositionDetails.coveragePct < 100 && (
                          <p className="text-xs text-amber-700 dark:text-amber-400 mt-2">
                            Cobertura {a.compositionDetails.coveragePct.toFixed(0)}% · Gap cubierto por proxy
                          </p>
                        )}
                      </div>
                    )}
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase mb-2 mt-3">
                      Ponderación por hazard
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {a.hazardWeights.map((h) => {
                        const Icon = HAZARD_ICONS[h.hazardId] ?? Wind;
                        return (
                          <div
                            key={h.hazardId}
                            className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-600"
                          >
                            <div className="flex items-center gap-2 mb-1">
                              <Icon className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                              <span className="font-medium text-slate-700 dark:text-slate-300">{h.hazardLabel}</span>
                              <span className="ml-auto font-mono text-sm text-violet-600 dark:text-violet-400">
                                {h.weightedScore}
                              </span>
                            </div>
                            {h.byLocation && h.byLocation.length > 0 ? (
                              <ul className="text-xs text-slate-500 dark:text-slate-400 space-y-0.5">
                                {h.byLocation.map((bl, i) => (
                                  <li key={i}>{bl.assetName}: {bl.severityScore} × {bl.ead.toFixed(1)} M€</li>
                                ))}
                              </ul>
                            ) : (
                              <ul className="text-xs text-slate-500 dark:text-slate-400 space-y-0.5">
                                {h.byCountry.map((bc, i) => (
                                  <li key={i}>
                                    {bc.country}: {bc.exposurePct}% × {bc.score} = {bc.contribution.toFixed(1)}
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>
                        );
                      })}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-3">
                      {a.source === 'bottom-up' ? 'Composición EAD-weighted desde operaciones evaluadas.' : 'Proxy: score por país/región.'}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
