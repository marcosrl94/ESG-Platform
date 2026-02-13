import React, { useState, useMemo } from 'react';
import type { Operation, RiskAnalysisResult, AssetData } from '../domain/types';
import { aggregateByHazard, type HazardAggregate } from '../utils/hazardAggregation';
import { computeExposureMetricsFromAnalysis } from '../utils/exposureMetrics';
import {
  ChevronDown,
  Waves,
  Thermometer,
  Droplets,
  Flame,
  Wind,
  ShieldCheck,
} from 'lucide-react';

const HAZARD_ICONS: Record<string, typeof Waves> = {
  flood: Waves,
  coastal: Waves,
  heat: Thermometer,
  drought: Droplets,
  wildfire: Flame,
};

/** Mapeo material risk (Appendix A) → key hazard para canales de transmisión */
const MATERIAL_RISK_TO_HAZARD: Record<string, string> = {
  'Flood (riverine, pluvial, coastal)': 'Flood',
  'Heat stress / Extreme temperature': 'Heat Stress',
  'Drought / Water scarcity': 'Drought',
  'Wildfire': 'Wildfire',
  'Soil and subsidence': 'Soil and subsidence',
  'Storm and wind': 'Storm and wind',
  'Sea level rise': 'Sea level rise',
  'Cascading effects': 'Cascading',
  'Temperature Variability': 'Heat Stress',
  'Solar Radiation': 'Heat Stress',
  'Water Stress': 'Drought',
};

const PD_MAP: Record<string, number> = { Low: 70, Medium: 100, High: 150, Stable: 50 };

function computePostPd(analysis: RiskAnalysisResult): number {
  return PD_MAP[analysis.financialImpact.postAdaptationShadowPd] ?? 50;
}

function computePostAal(analysis: RiskAnalysisResult, assetData?: AssetData | null): number {
  const fin = analysis.financialImpact;
  const currentEbitda = assetData?.currentEbitda ?? fin.stressedEbitda / (1 - fin.stressedRevenueDropPercentage / 100);
  const ebitdaDropPost = Math.max(0, currentEbitda - fin.postAdaptationEbitda);
  return ebitdaDropPost > 0 ? ebitdaDropPost * 0.25 : 0;
}

function hazardNameToIconKey(name: string): string {
  const n = name.toLowerCase();
  if (n.includes('flood') && !n.includes('coastal') && !n.includes('sea')) return 'flood';
  if (n.includes('coastal') || n.includes('sea')) return 'coastal';
  if (n.includes('heat') || n.includes('temperature') || n.includes('solar')) return 'heat';
  if (n.includes('drought') || n.includes('water')) return 'drought';
  if (n.includes('wildfire') || n.includes('fire')) return 'wildfire';
  return 'heat';
}

interface ScreeningHazardRow {
  hazardLabel: string; // material risk name (e.g. "Temperature Variability")
  hazardKey: string;   // for matching transmission channels
  transmissionChannels: { mechanism: string; financialImpact: string }[];
}

interface HazardBreakdownProps {
  operations: Operation[];
  /** Cuando hay un análisis activo (vista de un deal), usar sus hazards del screening */
  activeAnalysis?: RiskAnalysisResult | null;
  activeAssetData?: AssetData | null;
}

export const HazardBreakdown: React.FC<HazardBreakdownProps> = ({
  operations,
  activeAnalysis,
  activeAssetData,
}) => {
  const byHazardAggregate = useMemo(() => aggregateByHazard(operations), [operations]);

  const screeningHazards = useMemo((): ScreeningHazardRow[] => {
    if (!activeAnalysis) return [];
    const materialRisks = activeAnalysis.taxonomyAssessment?.riskScreening?.materialRisks ?? [];
    const hazardsInScope = activeAnalysis.hazards?.filter((h) => h.status === 'In-Scope').map((h) => h.name) ?? [];
    const tcs = activeAnalysis.financialImpact?.transmissionChannels ?? [];

    const hazardLabels = materialRisks.length > 0
      ? materialRisks
      : [...new Set([...hazardsInScope, ...tcs.map((tc) => tc.hazard)])];

    return hazardLabels.map((risk) => {
      const hazardKey = MATERIAL_RISK_TO_HAZARD[risk] ?? risk;
      const matchingTcs = tcs.filter(
        (tc) =>
          tc.hazard.toLowerCase() === hazardKey.toLowerCase() ||
          risk.toLowerCase().includes(tc.hazard.toLowerCase()) ||
          tc.hazard.toLowerCase().includes(risk.toLowerCase())
      );
      return {
        hazardLabel: risk,
        hazardKey,
        transmissionChannels: matchingTcs.map((tc) => ({
          mechanism: tc.mechanism,
          financialImpact: tc.financialImpact,
        })),
      };
    });
  }, [activeAnalysis]);

  const exposureMetrics = useMemo(() => {
    if (!activeAnalysis) return null;
    return computeExposureMetricsFromAnalysis(activeAnalysis, activeAssetData);
  }, [activeAnalysis, activeAssetData]);

  const adaptationSummary = activeAnalysis?.taxonomyAssessment?.adaptationSolutions;

  const useScreeningMode = activeAnalysis && screeningHazards.length > 0;

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700">
        <h3 className="font-bold text-slate-800 dark:text-slate-200">Desglose por hazard</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          {useScreeningMode
            ? 'Hazards materiales del Risk Screening (paso 2). Exposición PRE vs POST adaptación por hazard, con justificación de mitigación de canales de transmisión.'
            : 'Exposición PRE vs POST adaptación. Las decisiones de medidas se reflejan en Risk Overlay y Business Conclusion.'}
        </p>
        {useScreeningMode && activeAnalysis && exposureMetrics && (
          <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
            <div className="bg-red-50 dark:bg-red-900/20 rounded-lg p-3 border border-red-100 dark:border-red-800/50">
              <span className="text-red-600 dark:text-red-400 font-semibold uppercase">PRE adaptación</span>
              <div className="mt-1 font-mono text-slate-700 dark:text-slate-300">
                AAL {exposureMetrics.aalTotal.toFixed(2)} M€ · PD {Math.round(exposureMetrics.pdTtc)} bps
              </div>
              {!exposureMetrics.isCompany && (
                <div className="text-slate-600 dark:text-slate-400">EBITDA impact −{exposureMetrics.ebitdaImpact.toFixed(2)} M€</div>
              )}
            </div>
            <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-3 border border-green-100 dark:border-green-800/50">
              <span className="text-green-600 dark:text-green-400 font-semibold uppercase">POST adaptación</span>
              <div className="mt-1 font-mono text-slate-700 dark:text-slate-300">
                AAL {computePostAal(activeAnalysis, activeAssetData).toFixed(2)} M€ · PD {computePostPd(activeAnalysis)} bps
              </div>
              <div className="text-slate-600 dark:text-slate-400">
                Revenue drop: {activeAnalysis.financialImpact.stressedRevenueDropPercentage.toFixed(1)}% → {activeAnalysis.financialImpact.postAdaptationRevenueDropPercentage.toFixed(1)}%
              </div>
            </div>
          </div>
        )}
      </div>

      {useScreeningMode && (
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700 bg-emerald-50/50 dark:bg-emerald-900/20">
          <h4 className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase mb-2">
            Resumen de decisiones (Taxonomy Assessment)
          </h4>
          <div className="text-sm space-y-1 text-slate-700 dark:text-slate-300">
            {adaptationSummary?.planDescription && (
              <p className="text-xs">{adaptationSummary.planDescription}</p>
            )}
            <div className="flex flex-wrap gap-2 mt-2">
              {adaptationSummary?.substantiallyReducesRisk && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-900/50 text-emerald-800 dark:text-emerald-200 text-xs">
                  <ShieldCheck className="w-3 h-3" /> Reduce riesgo sustancialmente
                </span>
              )}
              {adaptationSummary?.natureBasedSolution && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-green-100 dark:bg-green-900/50 text-green-800 dark:text-green-200 text-xs">
                  Solución basada en naturaleza
                </span>
              )}
              {adaptationSummary?.dnshCompliant && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-900/50 text-blue-800 dark:text-blue-200 text-xs">
                  DNSH compliant
                </span>
              )}
              {adaptationSummary?.insuranceCoverage?.hasCoverage && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-cyan-100 dark:bg-cyan-900/50 text-cyan-800 dark:text-cyan-200 text-xs">
                  Seguro como mitigante
                </span>
              )}
              {adaptationSummary?.insuranceCoverage && !adaptationSummary.insuranceCoverage.hasCoverage && adaptationSummary.insuranceCoverage.recommendedAction && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-200 text-xs">
                  {adaptationSummary.insuranceCoverage.recommendedAction}
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="divide-y divide-slate-100 dark:divide-slate-700">
        {useScreeningMode ? (
          screeningHazards.map((sh) => (
            <ScreeningHazardRow
              key={sh.hazardLabel}
              row={sh}
              exposureMetrics={exposureMetrics}
              hazardCount={screeningHazards.length}
              activeAnalysis={activeAnalysis}
              activeAssetData={activeAssetData}
              adaptationSummary={adaptationSummary}
            />
          ))
        ) : byHazardAggregate.length === 0 ? (
          <div className="px-6 py-12 text-center text-slate-500 dark:text-slate-400 text-sm">
            Sin datos evaluados. Selecciona un deal o ejecuta un análisis. Los hazards del screening aparecerán al evaluar un activo.
          </div>
        ) : (
          byHazardAggregate.map((h) => (
            <AggregateHazardRow key={h.hazardId} aggregate={h} />
          ))
        )}
      </div>
    </div>
  );
};

function ScreeningHazardRow({
  row,
  exposureMetrics,
  hazardCount,
  activeAnalysis,
  activeAssetData,
  adaptationSummary,
}: {
  row: ScreeningHazardRow;
  exposureMetrics: ReturnType<typeof computeExposureMetricsFromAnalysis> | null;
  hazardCount: number;
  activeAnalysis?: RiskAnalysisResult | null;
  activeAssetData?: AssetData | null;
  adaptationSummary?: NonNullable<RiskAnalysisResult['taxonomyAssessment']>['adaptationSolutions'];
}) {
  const [expanded, setExpanded] = useState(false);
  const iconKey = hazardNameToIconKey(row.hazardLabel);
  const Icon = HAZARD_ICONS[iconKey] ?? Thermometer;

  const share = hazardCount > 0 ? 1 / hazardCount : 0;
  const aalPre = exposureMetrics?.aalTotal ? exposureMetrics.aalTotal * share : 0;
  const pdPre = exposureMetrics?.pdTtc ?? 0;
  const aalPost = activeAnalysis ? computePostAal(activeAnalysis, activeAssetData) * share : 0;
  const pdPost = activeAnalysis ? computePostPd(activeAnalysis) : 0;

  return (
    <div className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full px-6 py-4 flex items-center justify-between text-left"
      >
        <div className="flex items-center gap-4">
          <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-700">
            <Icon className="w-5 h-5 text-slate-600 dark:text-slate-300" />
          </div>
          <div>
            <h4 className="font-semibold text-slate-800 dark:text-slate-200">{row.hazardLabel}</h4>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Hazard material del screening
              {row.transmissionChannels.length > 0 &&
                ` · ${row.transmissionChannels.length} canal${row.transmissionChannels.length !== 1 ? 'es' : ''} de transmisión`}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-6 text-sm">
          <span className="text-red-600 dark:text-red-400">
            PRE: AAL {aalPre.toFixed(2)} · PD {Math.round(pdPre)}
          </span>
          <span className="text-green-600 dark:text-green-400">
            POST: AAL {aalPost.toFixed(2)} · PD {Math.round(pdPost)}
          </span>
          <ChevronDown
            className={`w-5 h-5 text-slate-400 transition-transform ${expanded ? 'rotate-180' : ''}`}
          />
        </div>
      </button>
      {expanded && row.transmissionChannels.length > 0 && (
        <div className="px-6 pb-4 pt-0 border-t border-slate-100 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50">
          {adaptationSummary?.planDescription && (
            <p className="text-xs text-slate-600 dark:text-slate-400 mb-3">
              <strong>Mitigación:</strong> Los canales de transmisión se mitigan mediante {adaptationSummary.planDescription}
              {activeAnalysis?.financialImpact && (
                <span className="block mt-1">
                  Impacto revenue: {activeAnalysis.financialImpact.stressedRevenueDropPercentage.toFixed(1)}% →
                  {activeAnalysis.financialImpact.postAdaptationRevenueDropPercentage.toFixed(1)}% (post adaptación)
                </span>
              )}
            </p>
          )}
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase mb-2">
            Canales de transmisión
          </p>
          <ul className="space-y-2">
            {row.transmissionChannels.map((d, i) => (
              <li key={i} className="flex flex-col gap-1 text-sm">
                <span className="text-slate-700 dark:text-slate-300">{d.mechanism}</span>
                <span className="text-slate-500 dark:text-slate-400 font-mono text-xs">{d.financialImpact}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function AggregateHazardRow({ aggregate }: { aggregate: HazardAggregate }) {
  const [expanded, setExpanded] = useState(false);
  const Icon = HAZARD_ICONS[aggregate.hazardId] ?? Wind;

  return (
    <div className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full px-6 py-4 flex items-center justify-between text-left"
      >
        <div className="flex items-center gap-4">
          <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-700">
            <Icon className="w-5 h-5 text-slate-600 dark:text-slate-300" />
          </div>
          <div>
            <h4 className="font-semibold text-slate-800 dark:text-slate-200">{aggregate.hazardLabel}</h4>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {aggregate.assetCount} activos · EAD {aggregate.ead.toFixed(1)} M€
            </p>
          </div>
        </div>
        <div className="flex items-center gap-6 text-sm">
          <span className="text-slate-600 dark:text-slate-300">
            AAL <strong>{aggregate.aal.toFixed(2)} M€</strong>
          </span>
          <span className="text-slate-600 dark:text-slate-300">
            EBITDA <strong>{aggregate.ebitdaImpact.toFixed(2)} M€</strong>
          </span>
          <span className="text-slate-600 dark:text-slate-300">
            PD <strong>{Math.round(aggregate.pdTtcWeighted)} bps</strong>
          </span>
          <ChevronDown
            className={`w-5 h-5 text-slate-400 transition-transform ${expanded ? 'rotate-180' : ''}`}
          />
        </div>
      </button>
      {expanded && (
        <div className="px-6 pb-4 pt-0 border-t border-slate-100 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50">
          {aggregate.mitigated && (
            <div className="mt-3 mb-3 p-3 rounded bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-600 text-xs text-slate-600 dark:text-slate-400">
              Con medidas de adaptación: AAL {aggregate.mitigated.aal.toFixed(2)} M€ · EBITDA
              −{aggregate.mitigated.ebitdaImpact.toFixed(2)} M€ · PD{' '}
              {Math.round(aggregate.mitigated.pdTtcWeighted)} bps
            </div>
          )}
          {aggregate.details.length > 0 && (
            <div className="mt-3">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase mb-2">
                Canales de transmisión
              </p>
              <ul className="space-y-2">
                {aggregate.details.map((d, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm">
                    <span className="text-slate-400">•</span>
                    <span className="text-slate-700 dark:text-slate-300">{d.mechanism}</span>
                    <span className="text-slate-500 dark:text-slate-400 font-mono text-xs">{d.financialImpact}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
