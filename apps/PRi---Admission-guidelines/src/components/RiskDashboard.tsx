import React, { useState, useEffect, useRef, useMemo } from 'react';
import { RiskAnalysisResult, RiskLane } from '../domain/types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { AlertTriangle, TrendingDown, Briefcase, ArrowRight, Map as MapIcon, LayoutDashboard, FileText, Printer, Download, Building, FileCheck, Percent, FlaskConical, DollarSign } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { HazardMap } from './HazardMap';
import { TaxonomyReport } from './TaxonomyReport';
import { useAppStore } from '../store/useAppStore';
import { computeExposureMetricsFromAnalysis } from '../utils/exposureMetrics';
import {
  computeStressOutputs,
  buildChartData,
  getSeverityMultiplier,
} from '../services/financial/stressCalculator';
import { exportCommercialPitchToPdf } from '../services/pdf/pdfExportService';

interface RiskDashboardProps {
  data: RiskAnalysisResult;
  onReset?: () => void; // Optional, uses store if not provided
  onAssessmentChange?: (assessment: RiskAnalysisResult['taxonomyAssessment']) => void;
}

export const RiskDashboard: React.FC<RiskDashboardProps> = ({ data, onReset, onAssessmentChange }) => {
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const termSheetRef = useRef<HTMLDivElement>(null);
  const { navigate, activeAssetData, evaluationTab: activeTab, setEvaluationTab } = useAppStore();

  const exposureMetrics = useMemo(
    () => computeExposureMetricsFromAnalysis(data, activeAssetData),
    [data, activeAssetData]
  );

  const handleExportPdf = async () => {
    if (!termSheetRef.current) return;
    setIsExportingPdf(true);
    try {
      await exportCommercialPitchToPdf(termSheetRef.current, data);
    } catch (e) {
      console.error('PDF export failed', e);
      alert('Failed to export PDF. Please try again.');
    } finally {
      setIsExportingPdf(false);
    }
  };

  const handlePrint = () => window.print();

  const scenarios = data.taxonomyAssessment.climateScenarios.scenariosUsed;
  const [selectedScenario, setSelectedScenario] = useState<string>(scenarios[0] || 'IPCC RCP 8.5');

  const [isLabMode, setIsLabMode] = useState(false);
  const [manualShock, setManualShock] = useState(data.financialImpact.stressedRevenueDropPercentage);
  const [manualRecovery, setManualRecovery] = useState(0.8);

  const isRed = data.riskLane === RiskLane.RED;
  const isGreen = data.riskLane === RiskLane.GREEN;
  const isRealEstate = data.financialImpact.initialLtv !== undefined;

  useEffect(() => {
    if (scenarios.length > 0) {
      setSelectedScenario(scenarios[scenarios.length - 1]);
    }
    setManualShock(data.financialImpact.stressedRevenueDropPercentage);
    const impliedRecovery =
      1 -
      data.financialImpact.postAdaptationRevenueDropPercentage /
        data.financialImpact.stressedRevenueDropPercentage;
    setManualRecovery(impliedRecovery || 0.8);
  }, [data]);

  const severityMultiplier = getSeverityMultiplier(selectedScenario);
  const stressedShock =
    isLabMode
      ? manualShock
      : (isRealEstate ? data.financialImpact.stressedAssetValueDrop ?? 0 : data.financialImpact.stressedRevenueDropPercentage) *
        severityMultiplier;
  const recoveryFactor = isLabMode ? manualRecovery : 0.8;

  const outputs = computeStressOutputs(
    data.financialImpact,
    { stressedShockPercent: stressedShock, recoveryFactor },
    !!isRealEstate
  );
  const { chartData1, chartData2 } = buildChartData(outputs, !!isRealEstate);

  const currentStressedShock = stressedShock;
  const laneColor = isRed ? 'bg-red-500' : isGreen ? 'bg-green-500' : 'bg-orange-500';
  const laneLightColor = isRed ? 'bg-red-50 dark:bg-red-900/30' : isGreen ? 'bg-green-50 dark:bg-green-900/30' : 'bg-orange-50 dark:bg-orange-900/30';
  const laneBorder = isRed ? 'border-red-200 dark:border-red-800' : isGreen ? 'border-green-200 dark:border-green-800' : 'border-orange-200 dark:border-orange-800';
  const laneText = isRed ? 'text-red-700 dark:text-red-300' : isGreen ? 'text-green-700 dark:text-green-300' : 'text-orange-700 dark:text-orange-300';

  const tabs = [
    { id: 'summary', label: 'Summary', icon: LayoutDashboard },
    { id: 'taxonomy', label: 'Taxonomy Assessment', icon: FileText },
    { id: 'risks', label: 'Risk Overlay', icon: TrendingDown },
    { id: 'business', label: 'Business Conclusion', icon: Briefcase },
  ];

  /** Insurance notch: reducción % del overlay cuando el seguro está alineado con la pérdida esperada (EL) */
  const INSURANCE_NOTCH_PCT = 10;

  /** Pricing Advantage = Overlay (Risk Overlay) + Bonificación tipo producto. Correlacionado: solo bonifica si overlay estabiliza (≥0). */
  /** Seguro alineado con EL mitiga el overlay como notch de un % */
  const pricingAdvantage = useMemo(() => {
    const fin = data.financialImpact;
    const productType = data.financingProposal?.productType ?? 'Standard Loan';
    const insurance = data.taxonomyAssessment?.adaptationSolutions?.insuranceCoverage;

    // Overlay: mejora de mitigación (stressed → post-adaptación). Si empeora, no puede bonificar (≥0).
    const stressedDrop = (fin.initialLtv !== undefined ? fin.stressedAssetValueDrop : fin.stressedRevenueDropPercentage) ?? 0;
    const postDrop = fin.postAdaptationRevenueDropPercentage ?? 0;
    const mitigationRatio = stressedDrop > 0 ? Math.min(1, Math.max(0, 1 - postDrop / stressedDrop)) : 0;
    let overlayBps = Math.max(0, Math.round(mitigationRatio * 20)); // 0-20 bps; nunca negativo

    // Notch por seguro: si está alineado con la pérdida esperada, reduce el overlay un %
    const hasInsuranceAligned = insurance?.hasCoverage === true && Boolean(insurance.details?.trim?.());
    const insuranceNotchBps = hasInsuranceAligned ? Math.round(overlayBps * (INSURANCE_NOTCH_PCT / 100)) : 0;
    overlayBps = Math.max(0, overlayBps - insuranceNotchBps);

    // Bonificación tipo producto (solo aplica cuando overlay estabiliza)
    const productBonusBps: Record<string, number> = {
      'Green Loan': 10,
      'SLL (Sustainability Linked Loan)': 5,
      'Transition Loan': 5,
      'Standard Loan': 0,
    };
    const productBps = productBonusBps[productType] ?? 0;

    // Todo correlacionado: incentivo a precio solo si el overlay con medidas de adaptación se estabiliza
    const totalBps = overlayBps > 0 ? overlayBps + productBps : 0;
    const hasStabilization = overlayBps > 0;

    return { overlayBps, productBps, totalBps, hasStabilization, insuranceNotchBps, hasInsuranceAligned };
  }, [data.financialImpact, data.financingProposal.productType, data.taxonomyAssessment?.adaptationSolutions?.insuranceCoverage]);

  return (
    <div className="space-y-6 fade-in pb-12">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Analysis Results</h2>
        <div className="flex gap-4">
          <button
            onClick={() => (onReset ?? (() => navigate('new-assessment')))()}
            className="text-sm text-slate-500 dark:text-slate-400 hover:text-cyan-600 dark:hover:text-cyan-400 underline"
          >
            New Analysis
          </button>
        </div>
      </div>

      <div className="flex gap-1 border-b border-slate-200 dark:border-slate-700">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setEvaluationTab(tab.id as 'summary' | 'taxonomy' | 'risks' | 'business')}
            className={`flex items-center gap-2 px-6 py-3 text-sm font-medium border-b-2 transition-colors
              ${activeTab === tab.id 
                ? 'border-cyan-600 dark:border-cyan-500 text-cyan-600 dark:text-cyan-400 bg-cyan-50/50 dark:bg-cyan-900/30' 
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/50'
              }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      <div className="min-h-[500px]">
        {activeTab === 'summary' && (
          <div className="space-y-6 fade-in">
            <div className={`${laneLightColor} border ${laneBorder} rounded-xl p-6 flex flex-col md:flex-row items-center justify-between shadow-sm`}>
              <div className="flex items-center gap-6">
                <div className={`${laneColor} text-white px-6 py-3 rounded-lg font-bold text-xl shadow-md uppercase tracking-wide`}>
                  {data.riskLane}
                </div>
                <div>
                  <h3 className={`text-lg font-bold ${laneText} mb-1`}>{data.climateThreat} Detected</h3>
                  <p className="text-slate-600 dark:text-slate-400">{data.vulnerabilityFactor}</p>
                </div>
              </div>
              <div className="mt-4 md:mt-0 text-right">
                <div className="text-sm text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider">Shadow PD Impact</div>
                <div className={`text-2xl font-bold ${isRed ? 'text-red-600 dark:text-red-400' : 'text-slate-700 dark:text-slate-300'}`}>
                  {data.financialImpact.shadowPdIncrease}
                </div>
              </div>
            </div>

            {data.riskLane === RiskLane.ORANGE && data.taxonomyAssessment?.adaptationSolutions?.insuranceCoverage?.hasCoverage && (
              <div className="rounded-xl border border-cyan-200 dark:border-cyan-800 bg-cyan-50/80 dark:bg-cyan-900/20 px-4 py-3 text-sm text-cyan-900 dark:text-cyan-100">
                <strong>Seguro como mitigante:</strong> La cobertura de seguro documentada apoya un posible paso a Green Lane. Revisa el Taxonomy Assessment para más detalle.
              </div>
            )}

            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden shadow-sm">
              <div className="p-4 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between">
                <h3 className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                  <MapIcon className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
                  Geospatial Hazard Map
                </h3>
                <span className="text-xs bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 px-2 py-1 rounded">
                  {data.geoCoordinates.lat.toFixed(4)}, {data.geoCoordinates.lng.toFixed(4)}
                </span>
              </div>
              <div className="p-4">
                <HazardMap
                  lat={data.geoCoordinates.lat}
                  lng={data.geoCoordinates.lng}
                  hazards={data.hazards}
                />
              </div>
            </div>

            {/* Physical Risk Exposure Results */}
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden shadow-sm">
              <div className="p-4 border-b border-slate-100 dark:border-slate-700">
                <h3 className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                  <TrendingDown className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                  Physical Risk Exposure
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                  Principales resultados de exposición al riesgo físico del activo
                </p>
              </div>
              <div className="p-4">
                {exposureMetrics.isCompany ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-slate-50 dark:bg-slate-800/50 rounded-lg p-4 border border-slate-100 dark:border-slate-700">
                      <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300 text-sm font-medium mb-1">
                        <DollarSign className="w-4 h-4" />
                        OPEX Impact
                      </div>
                      <div className="text-xl font-bold text-slate-900 dark:text-slate-100">
                        {exposureMetrics.opexImpact > 0 ? `${exposureMetrics.opexImpact.toFixed(2)} M€` : '—'}
                      </div>
                    </div>
                    <div className="bg-slate-50 dark:bg-slate-800/50 rounded-lg p-4 border border-slate-100 dark:border-slate-700">
                      <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300 text-sm font-medium mb-1">
                        <TrendingDown className="w-4 h-4" />
                        CAPEX Impact
                      </div>
                      <div className="text-xl font-bold text-slate-900 dark:text-slate-100">
                        {exposureMetrics.capexImpact > 0 ? `${exposureMetrics.capexImpact.toFixed(2)} M€` : '—'}
                      </div>
                    </div>
                    <div className="bg-slate-50 dark:bg-slate-800/50 rounded-lg p-4 border border-slate-100 dark:border-slate-700">
                      <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300 text-sm font-medium mb-1">
                        EBITDA Impact
                      </div>
                      <div className="text-xl font-bold text-red-600 dark:text-red-400">
                        {exposureMetrics.ebitdaImpact > 0 ? `-${exposureMetrics.ebitdaImpact.toFixed(2)} M€` : '—'}
                      </div>
                    </div>
                    <div className="bg-slate-50 dark:bg-slate-800/50 rounded-lg p-4 border border-slate-100 dark:border-slate-700">
                      <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300 text-sm font-medium mb-1">
                        Shadow PD
                      </div>
                      <div className="text-xl font-bold text-slate-900 dark:text-slate-100">{exposureMetrics.pdTtc} bps</div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="bg-slate-50 dark:bg-slate-800/50 rounded-lg p-4 border border-slate-100 dark:border-slate-700">
                        <div className="text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Total AAL (Average Annual Loss)</div>
                        <div className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                          {exposureMetrics.aalTotal > 0 ? `${exposureMetrics.aalTotal.toFixed(2)} M€` : '—'}
                        </div>
                      </div>
                      <div className="bg-slate-50 dark:bg-slate-800/50 rounded-lg p-4 border border-slate-100 dark:border-slate-700">
                        <div className="text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Shadow PD</div>
                        <div className="text-2xl font-bold text-slate-900 dark:text-slate-100">{exposureMetrics.pdTtc} bps</div>
                      </div>
                    </div>
                    {exposureMetrics.aalByHazard.length > 0 && (
                      <div>
                        <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">AAL por hazard</h4>
                        <div className="space-y-2">
                          {exposureMetrics.aalByHazard.map(({ hazard, aal }) => (
                            <div
                              key={hazard}
                              className="flex items-center justify-between py-2 px-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-100 dark:border-slate-700"
                            >
                              <span className="font-medium text-slate-800 dark:text-slate-200">{hazard}</span>
                              <span className="font-mono font-bold text-red-600 dark:text-red-400">{aal.toFixed(2)} M€</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'taxonomy' && (
          <div className="fade-in min-h-[900px]">
            <TaxonomyReport assessment={data.taxonomyAssessment} hazards={data.hazards} transmissionChannels={data.financialImpact.transmissionChannels} geoCoordinates={data.geoCoordinates} />
          </div>
        )}

        {activeTab === 'risks' && (
          <div className="fade-in space-y-8">
            <div className="rounded-lg border border-blue-200 dark:border-blue-800 bg-blue-50/80 dark:bg-blue-900/30 px-4 py-3 text-sm text-blue-900 dark:text-blue-200">
              <strong>Flujo integrado:</strong> Las métricas de Risk Overlay incorporan las medidas de adaptación definidas en Taxonomy Assessment. Estas decisiones se arrastran al Desglose por hazard (antes/después) y al precio en Business Conclusion.
              {pricingAdvantage.hasInsuranceAligned && (
                <span className="block mt-2 text-cyan-800 dark:text-cyan-200">
                  <strong>Seguro alineado con pérdida esperada:</strong> Mitiga el overlay como notch de −{pricingAdvantage.insuranceNotchBps} bps (reducción del {INSURANCE_NOTCH_PCT}% cuando la cobertura está alineada con la EL).
                </span>
              )}
            </div>
            <div className="bg-slate-900 text-white rounded-xl p-6 shadow-sm flex flex-col gap-6">
              <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                <div>
                  <h3 className="font-bold text-lg flex items-center gap-2">
                    {isRealEstate ? 'Collateral Stress Test (Asset Value)' : 'Cash Flow Stress Test (EBITDA)'}
                  </h3>
                  <p className="text-slate-400 text-sm mt-1">
                    {isRealEstate
                      ? 'Simulating physical damage impact on property valuation and LTV ratios.'
                      : 'Applying operational disruption scenarios to forecast debt service capacity.'}
                  </p>
                </div>
                <div className={`bg-slate-800 p-1.5 rounded-lg flex items-center gap-1 transition-opacity ${isLabMode ? 'opacity-50 pointer-events-none' : 'opacity-100'}`}>
                  {scenarios.map((scenario) => (
                    <button
                      key={scenario}
                      onClick={() => setSelectedScenario(scenario)}
                      className={`px-4 py-1.5 rounded text-xs font-bold transition-all
                        ${selectedScenario === scenario
                          ? 'bg-blue-600 text-white shadow-sm'
                          : 'text-slate-400 hover:bg-slate-700 hover:text-white'
                        }`}
                    >
                      {scenario.replace('IPCC ', '')}
                    </button>
                  ))}
                </div>
              </div>

              <div className="border-t border-slate-800 pt-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg transition-colors ${isLabMode ? 'bg-purple-500 text-white' : 'bg-slate-800 text-slate-500'}`}>
                    <FlaskConical className="w-5 h-5" />
                  </div>
                  <div>
                    <span className={`text-sm font-bold ${isLabMode ? 'text-white' : 'text-slate-400'}`}>Laboratory Mode</span>
                    <p className="text-xs text-slate-500">Enable manual override of AI assumptions</p>
                  </div>
                </div>
                <button
                  onClick={() => setIsLabMode(!isLabMode)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${isLabMode ? 'bg-purple-500' : 'bg-slate-700'}`}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${isLabMode ? 'translate-x-6' : 'translate-x-1'}`} />
                </button>
              </div>

              {isLabMode && (
                <div className="bg-slate-800/50 rounded-lg p-4 border border-slate-700 animate-in fade-in slide-in-from-top-2">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div>
                      <div className="flex justify-between mb-2">
                        <label className="text-xs font-bold text-red-400 uppercase">
                          {isRealEstate ? 'Value Haircut' : 'Revenue Shock'}
                        </label>
                        <span className="text-xs font-mono text-white bg-slate-700 px-2 rounded">-{manualShock.toFixed(1)}%</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="50"
                        step="0.5"
                        value={manualShock}
                        onChange={(e) => setManualShock(parseFloat(e.target.value))}
                        className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-red-500"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between mb-2">
                        <label className="text-xs font-bold text-green-400 uppercase">Adaptation Efficiency</label>
                        <span className="text-xs font-mono text-white bg-slate-700 px-2 rounded">{(manualRecovery * 100).toFixed(0)}%</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.05"
                        value={manualRecovery}
                        onChange={(e) => setManualRecovery(parseFloat(e.target.value))}
                        className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-green-500"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
              <div className="bg-slate-50 dark:bg-slate-800/80 px-6 py-3 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center">
                <h4 className="font-bold text-slate-700 dark:text-slate-300 text-sm uppercase tracking-wider">Traceability Matrix</h4>
                <div className="flex gap-2 text-xs">
                  <span className="bg-red-100 dark:bg-red-900/50 text-red-700 dark:text-red-300 px-2 py-0.5 rounded font-bold">
                    Sin mitigar: -{currentStressedShock.toFixed(1)}% {isRealEstate ? 'Asset Value' : 'Revenue'}
                  </span>
                  <span className="bg-green-100 dark:bg-green-900/50 text-green-700 dark:text-green-300 px-2 py-0.5 rounded font-bold">
                    Mitigado: -{data.financialImpact.postAdaptationRevenueDropPercentage.toFixed(1)}%
                  </span>
                </div>
              </div>
              <div className="divide-y divide-slate-100 dark:divide-slate-700">
                {data.financialImpact.transmissionChannels.map((channel, idx) => (
                  <div key={idx} className="grid grid-cols-12 items-center px-6 py-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                    <div className="col-span-3">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-red-50 dark:bg-red-900/50 text-red-700 dark:text-red-300 border border-red-100 dark:border-red-800">
                        <AlertTriangle className="w-3 h-3 mr-1" />
                        {channel.hazard}
                      </span>
                    </div>
                    <div className="col-span-6 flex items-center gap-3 pl-4 text-sm text-slate-600 dark:text-slate-400">
                      <ArrowRight className="w-4 h-4 text-slate-300 dark:text-slate-500 shrink-0" />
                      {channel.mechanism}
                    </div>
                    <div className="col-span-3 text-right font-mono font-bold text-red-600 dark:text-red-400">
                      {channel.financialImpact}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50/50 dark:bg-blue-900/20 p-6">
              <h5 className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase mb-2">
                Seguro como mitigante (clave para Orange → Green)
              </h5>
              <p className="text-sm text-slate-600 dark:text-slate-400 mb-3">
                Vinculado a los hazards del Traceability Matrix. Si la cobertura está alineada con la pérdida esperada (EL), mitiga el overlay como notch.
              </p>
              {data.financialImpact.transmissionChannels.length > 0 && (
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
                  Hazards en scope: {[...new Set(data.financialImpact.transmissionChannels.map((tc) => tc.hazard))].join(', ')}
                </p>
              )}
              <label className="flex items-center gap-2 cursor-pointer mb-3">
                <input
                  type="checkbox"
                  checked={data.taxonomyAssessment?.adaptationSolutions?.insuranceCoverage?.hasCoverage ?? false}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    const tax = data.taxonomyAssessment ?? ({} as RiskAnalysisResult['taxonomyAssessment']);
                    const adapt = tax.adaptationSolutions ?? { planDescription: '', substantiallyReducesRisk: false, natureBasedSolution: false, dnshCompliant: false };
                    const ins = adapt.insuranceCoverage;
                    const next = {
                      ...tax,
                      adaptationSolutions: {
                        ...adapt,
                        insuranceCoverage: {
                          hasCoverage: checked,
                          details: ins?.details ?? '',
                          recommendedAction: ins?.recommendedAction ?? '',
                        },
                      },
                    };
                    onAssessmentChange?.(next);
                  }}
                  className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Tiene cobertura de seguro para riesgos climáticos</span>
              </label>
              {data.taxonomyAssessment?.adaptationSolutions?.insuranceCoverage && (
                <div className="space-y-3 pl-6 border-l-2 border-blue-200 dark:border-blue-700">
                  {(data.taxonomyAssessment.adaptationSolutions.insuranceCoverage.hasCoverage && (
                    <div>
                      <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Detalle de cobertura (alineado con EL)</label>
                      <input
                        type="text"
                        value={data.taxonomyAssessment.adaptationSolutions.insuranceCoverage.details}
                        onChange={(e) => {
                          const next = {
                            ...data.taxonomyAssessment!,
                            adaptationSolutions: {
                              ...data.taxonomyAssessment!.adaptationSolutions,
                              insuranceCoverage: {
                                ...data.taxonomyAssessment!.adaptationSolutions.insuranceCoverage!,
                                details: e.target.value,
                              },
                            },
                          };
                          onAssessmentChange?.(next);
                        }}
                        placeholder="Ej: Póliza cubre Heat Stress, inundación; excluye sequía"
                        className="mt-1 w-full border border-slate-200 dark:border-slate-700 rounded px-3 py-2 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                      />
                    </div>
                  ))}
                  <div>
                    <label className="text-xs font-medium text-slate-600 dark:text-slate-400">
                      {data.taxonomyAssessment.adaptationSolutions.insuranceCoverage.hasCoverage ? 'Gaps / acción recomendada' : 'Acción para subir a Green (ej. seguro paramétrico)'}
                    </label>
                    <input
                      type="text"
                      value={data.taxonomyAssessment.adaptationSolutions.insuranceCoverage.recommendedAction}
                      onChange={(e) => {
                        const next = {
                          ...data.taxonomyAssessment!,
                          adaptationSolutions: {
                            ...data.taxonomyAssessment!.adaptationSolutions,
                            insuranceCoverage: {
                              ...data.taxonomyAssessment!.adaptationSolutions.insuranceCoverage!,
                              recommendedAction: e.target.value,
                            },
                          },
                        };
                        onAssessmentChange?.(next);
                      }}
                      placeholder="Ej: Seguro paramétrico recomendado para riesgos no cubiertos"
                      className="mt-1 w-full border border-slate-200 dark:border-slate-700 rounded px-3 py-2 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="bg-white dark:bg-slate-900 p-8 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
              <div className="flex justify-between mb-8">
                <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                  <TrendingDown className="w-5 h-5 text-purple-600" />
                  Financial Impact Analysis
                </h3>
                <div className="flex gap-4 text-xs font-medium text-slate-600 dark:text-slate-400">
                  <div className="flex items-center gap-1.5"><div className="w-3 h-3 bg-slate-400 rounded-sm"></div> Current</div>
                  <div className="flex items-center gap-1.5"><div className="w-3 h-3 bg-red-500 rounded-sm"></div> Stressed</div>
                  <div className="flex items-center gap-1.5"><div className="w-3 h-3 bg-green-500 rounded-sm"></div> Adapted</div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-12 h-80">
                <div className="flex flex-col h-full">
                  <p className="text-sm text-center font-bold text-slate-600 dark:text-slate-400 mb-4">{isRealEstate ? 'Asset Valuation (M€)' : 'EBITDA Projection (M€)'}</p>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData1} barSize={40}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="name" tick={{ fontSize: 0 }} />
                      <YAxis />
                      <Tooltip cursor={{ fill: 'transparent' }} />
                      <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                        {chartData1.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.fill} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex flex-col h-full">
                  <p className="text-sm text-center font-bold text-slate-600 dark:text-slate-400 mb-4">{isRealEstate ? 'Loan-to-Value (LTV)' : 'Leverage (Debt/EBITDA)'}</p>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData2} barSize={40}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="name" tick={{ fontSize: 0 }} />
                      <YAxis />
                      <Tooltip cursor={{ fill: 'transparent' }} />
                      <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                        {chartData2.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.fill} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'business' && data.financingProposal && (
          <div className="fade-in max-w-5xl mx-auto space-y-8 pb-10">
            <div className="flex justify-between items-center no-print">
              <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">Adaptation Finance Proposal</h2>
              <div className="flex gap-3">
                <button onClick={handlePrint} className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">
                  <Printer className="w-4 h-4" /> Print Term Sheet
                </button>
                <button onClick={handleExportPdf} disabled={isExportingPdf} className="flex items-center gap-2 px-4 py-2 bg-blue-600 border border-transparent rounded-lg text-sm font-medium text-white hover:bg-blue-700 shadow-sm transition-colors disabled:opacity-70 disabled:cursor-not-allowed">
                  <Download className="w-4 h-4" /> {isExportingPdf ? 'Exporting...' : 'Export PDF'}
                </button>
              </div>
            </div>

            <div ref={termSheetRef} className="bg-white dark:bg-slate-900 shadow-xl shadow-slate-200/50 dark:shadow-slate-900/50 rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden">
              <div className="bg-slate-900 text-white p-8 flex justify-between items-start">
                <div>
                  <div className="flex items-center gap-2 mb-2 text-blue-400">
                    <Building className="w-5 h-5" />
                    <span className="font-bold text-sm uppercase tracking-wider">Preliminary Term Sheet</span>
                  </div>
                  <h1 className="text-3xl font-serif font-bold">{data.financingProposal.productType}</h1>
                  <p className="text-slate-400 mt-2 max-w-2xl">
                    Structured facility designed to mitigate identified {data.climateThreat} exposure through targeted adaptation Capex.
                  </p>
                </div>
                <div className="text-right bg-slate-800 p-4 rounded-lg border border-slate-700">
                  <div className="text-xs text-slate-400 uppercase tracking-wider font-semibold mb-1">Pricing Advantage</div>
                  {pricingAdvantage.hasStabilization ? (
                    <>
                      <div className="text-2xl font-bold text-green-400 flex items-center justify-end gap-2">
                        <TrendingDown className="w-5 h-5" />
                        −{pricingAdvantage.totalBps} bps
                      </div>
                      <div className="text-xs text-slate-500 mt-1">
                        Overlay −{pricingAdvantage.overlayBps} bps
                        {pricingAdvantage.hasInsuranceAligned && (
                          <span className="text-cyan-400"> (incl. notch seguro −{pricingAdvantage.insuranceNotchBps} bps)</span>
                        )}
                        {' '}+ bonificación tipo −{pricingAdvantage.productBps} bps
                      </div>
                      <div className="text-[10px] text-slate-600 mt-0.5">Incentivo por estabilización del riesgo</div>
                    </>
                  ) : (
                    <>
                      <div className="text-lg font-bold text-slate-400">0 bps</div>
                      <div className="text-xs text-slate-500 mt-1">
                        Overlay no estabilizado — sin mejora en mitigación no aplica bonificación
                      </div>
                    </>
                  )}
                </div>
              </div>

              <div className="px-8 py-4 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-700">
                <h4 className="text-sm font-bold text-slate-700 dark:text-slate-200 mb-2">Justificación del pricing</h4>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  El precio refleja las decisiones tomadas en el flujo: medidas de adaptación (Taxonomy) → mitigación por hazard (Desglose) → Risk Overlay. 
                  {pricingAdvantage.hasStabilization ? (
                    <>El descuento en margen (−{pricingAdvantage.totalBps} bps) se justifica por la estabilización del Risk Overlay con medidas de adaptación{pricingAdvantage.hasInsuranceAligned ? ', el notch por seguro alineado con la pérdida esperada' : ''} y la bonificación por tipo de producto. </>
                  ) : (
                    <>Sin incentivo a precio: el overlay no muestra estabilización con medidas de adaptación. </>
                  )}
                  Análisis de riesgo crediticio: Shadow PD {data.financialImpact.postAdaptationShadowPd} post-adaptación vs. {data.financialImpact.shadowPdIncrease} sin mitigar. 
                  EBITDA {data.financialImpact.postAdaptationEbitda.toFixed(2)} M€ (mitigado) vs. {data.financialImpact.stressedEbitda.toFixed(2)} M€ (stressed).
                </p>
              </div>

              <div className="grid grid-cols-4 divide-x divide-slate-100 dark:divide-slate-700 border-b border-slate-100 dark:border-slate-700">
                <div className="p-6">
                  <span className="text-xs font-bold text-slate-400 uppercase block mb-2">Base Rate</span>
                  <span className="text-lg font-bold text-slate-800 dark:text-slate-200">{data.financingProposal.baseRate}</span>
                </div>
                <div className="p-6">
                  <span className="text-xs font-bold text-slate-400 uppercase block mb-2">Maturity</span>
                  <span className="text-lg font-bold text-slate-800 dark:text-slate-200">{data.financingProposal.maturity}</span>
                </div>
                <div className="p-6">
                  <span className="text-xs font-bold text-slate-400 uppercase block mb-2">Facility Amount</span>
                  <span className="text-lg font-bold text-slate-800 dark:text-slate-200">{(data.financialImpact.stressedEbitda * 1.5).toFixed(1)} M€</span>
                </div>
                <div className="p-6">
                  <span className="text-xs font-bold text-slate-400 uppercase block mb-2">Arrangement Fee</span>
                  <span className="text-lg font-bold text-slate-800 dark:text-slate-200">0.75%</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2">
                <div className="p-8 border-r border-slate-100 dark:border-slate-700">
                  <div className="flex items-center gap-2 mb-6">
                    <div className="bg-blue-100 dark:bg-blue-900/50 p-2 rounded-lg text-blue-600 dark:text-blue-400">
                      <FileCheck className="w-5 h-5" />
                    </div>
                    <h3 className="font-bold text-slate-800 dark:text-slate-200">Operational Covenants</h3>
                  </div>
                  <ul className="space-y-4">
                    {data.financingProposal.covenants.map((cov, i) => (
                      <li key={i} className="flex items-start gap-3 text-sm text-slate-600 dark:text-slate-400">
                        <div className="mt-0.5 min-w-[16px]">
<div className="w-4 h-4 rounded border border-slate-300 dark:border-slate-600 flex items-center justify-center">
                          <div className="w-2 h-2 bg-blue-600 dark:bg-blue-400 rounded-sm"></div>
                          </div>
                        </div>
                        {cov}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="p-8 bg-slate-50 dark:bg-slate-800/50">
                  <div className="flex items-center gap-2 mb-6">
                    <div className="bg-green-100 dark:bg-green-900/50 p-2 rounded-lg text-green-600 dark:text-green-400">
                      <Percent className="w-5 h-5" />
                    </div>
                    <h3 className="font-bold text-slate-800 dark:text-slate-200">Sustainability KPIs (SPT)</h3>
                  </div>
                  <div className="space-y-4">
                    {data.financingProposal.kpis.map((kpi, i) => (
                      <div key={i} className="bg-white dark:bg-slate-900 p-4 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm">
                        <div className="flex justify-between items-start">
                          <p className="font-medium text-slate-800 dark:text-slate-200 text-sm">{kpi}</p>
                          <span className="bg-green-100 dark:bg-green-900/50 text-green-700 dark:text-green-300 text-[10px] font-bold px-2 py-1 rounded">Target Year 1</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="p-8 border-t border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50">
                <h4 className="text-sm font-bold text-slate-700 dark:text-slate-200 mb-2">Commercial Rationale</h4>
                <div className="prose prose-sm prose-slate dark:prose-invert max-w-none text-justify">
                  <ReactMarkdown>{data.commercialPitch}</ReactMarkdown>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
