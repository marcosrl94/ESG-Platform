import React, { useState, useRef, useCallback, useEffect } from 'react';
import type { TaxonomyAssessment, HazardDetail, TransmissionChannel } from '../domain/types';
import {
  CheckCircle2,
  XCircle,
  ShieldCheck,
  Calendar,
  BarChart3,
  Paperclip,
  ChevronDown,
  ChevronUp,
  Wind,
  Shield,
  FileText,
  ExternalLink,
  Upload,
} from 'lucide-react';

const DNSH_EVALUATOR_URL =
  import.meta.env.VITE_DNSH_EVALUATOR_URL ?? 'https://dnsh-evaluator.vercel.app/login';

interface TaxonomyReportProps {
  assessment: TaxonomyAssessment;
  hazards?: HazardDetail[];
  transmissionChannels?: TransmissionChannel[];
  geoCoordinates?: { lat: number; lng: number };
  onAssessmentChange?: (a: TaxonomyAssessment) => void;
}

/** Sugiere riesgos materiales Appendix A en base a localización y hazards in-scope. Puedes rectificar manualmente después. */
function suggestMaterialRisksFromContext(
  geo?: { lat: number; lng: number },
  hazards: HazardDetail[] = [],
  transmissionChannels: TransmissionChannel[] = []
): string[] {
  const suggested = new Set<string>();
  const inScopeNames = hazards.filter((h) => h.status === 'In-Scope').map((h) => h.name.toLowerCase());
  const tcHazards = new Set(transmissionChannels.map((tc) => tc.hazard.toLowerCase()));

  const addFromHazard = (name: string) => {
    const n = name.toLowerCase();
    if (inScopeNames.some((h) => h.includes(n) || n.includes(h))) return true;
    if (tcHazards.has(n) || [...tcHazards].some((t) => t.includes(n) || n.includes(t))) return true;
    return false;
  };

  if (addFromHazard('drought') || addFromHazard('water')) {
    suggested.add('Drought / Water scarcity');
    suggested.add('Water Stress');
  }
  if (addFromHazard('heat') || addFromHazard('temperature')) {
    suggested.add('Heat stress / Extreme temperature');
    suggested.add('Temperature Variability');
    suggested.add('Solar Radiation');
  }
  if (addFromHazard('flood') || addFromHazard('coastal')) {
    suggested.add('Flood (riverine, pluvial, coastal)');
  }
  if (addFromHazard('wildfire') || addFromHazard('fire')) {
    suggested.add('Wildfire');
  }
  if (addFromHazard('storm') || addFromHazard('wind')) {
    suggested.add('Storm and wind');
  }
  if (addFromHazard('soil') || addFromHazard('subsidence')) {
    suggested.add('Soil and subsidence');
  }
  if (addFromHazard('sea level') || addFromHazard('sea')) {
    suggested.add('Sea level rise');
  }

  if (geo) {
    const { lat, lng } = geo;
    if (lat >= 25 && lat <= 45 && (lng >= -10 && lng <= 45)) {
      suggested.add('Heat stress / Extreme temperature');
      suggested.add('Drought / Water scarcity');
      suggested.add('Wildfire');
    }
    if (lat >= 50 || (lat >= 45 && lng >= -15 && lng <= 30)) {
      suggested.add('Storm and wind');
    }
    if (lat <= 50 && Math.abs(lng) <= 100) {
      suggested.add('Flood (riverine, pluvial, coastal)');
    }
    if (lat >= 35 && lat <= 45) suggested.add('Sea level rise');
  }

  if (suggested.size > 0) suggested.add('Cascading effects');
  return [...suggested];
}

const SCENARIO_OPTIONS = [
  'IPCC RCP 4.5',
  'IPCC RCP 8.5',
  'IPCC SSP1-1.9',
  'IPCC SSP2-4.5',
  'IPCC SSP5-8.5',
  'IPCC SSP2-4.5 (Median)',
  'IPCC SSP5-8.5 (Pessimistic)',
  'CMIP6 RCP 4.5',
  'CMIP6 RCP 8.5',
];

const TIME_HORIZON_OPTIONS = ['2030', '2040', '2050', '2060', '2100'];

const DATA_RESOLUTION_OPTIONS = [
  'Very High (<1km)',
  'High Resolution (<10km)',
  'Medium (10–50km)',
  'Regional (50–100km)',
  'Global (>100km)',
];

const METHODOLOGY_OPTIONS = [
  'Robust Climate Risk Vulnerability Assessment (CRVA)',
  'Proportionate Screening (Annex II)',
  'Qualitative Risk Assessment',
  'Quantitative Hazard Modelling',
  'Hybrid (Screening + Deep Dive for material hazards)',
  'CMIP6 Downscaled Models',
  'Historical Trend + Linear Projection',
  'Climate Risk Vulnerability Assessment (CRVA)',
];

const MATERIAL_RISKS_APPENDIX_A = [
  'Flood (riverine, pluvial, coastal)',
  'Heat stress / Extreme temperature',
  'Drought / Water scarcity',
  'Wildfire',
  'Soil and subsidence',
  'Storm and wind',
  'Sea level rise',
  'Cascading effects',
  'Temperature Variability',
  'Solar Radiation',
  'Water Stress',
];

const POTENTIAL_MEASURES_BY_HAZARD: Record<string, string[]> = {
  'Heat Stress': ['Recubrimiento termorresistente', 'Enfriamiento pasivo/activo', 'Sombreado', 'Materiales de alta reflectividad', 'Sistemas HVAC eficientes', 'Aislamiento mejorado'],
  'Flood': ['Barreras anti-inundación', 'Bombeo elevado', 'Impermeabilización', 'Drenaje reforzado', 'Elevación de equipos críticos', 'Sistemas de alerta temprana'],
  'Coastal Flood': ['Muro de contención', 'Revegetación costera', 'Elevación de equipos', 'Protección de muelles', 'Diques naturales', 'Retroceso planificado'],
  'Drought': ['Sistemas de riego eficiente', 'Captación de agua', 'Cultivos resistentes', 'Reutilización de agua', 'Monitorización de humedad', 'Cubiertas vegetales'],
  'Wildfire': ['Franja perimetral', 'Materiales incombustibles', 'Sistemas de rociado', 'Plan de evacuación', 'Cortafuegos', 'Sensores de detección temprana'],
  'Storm and wind': ['Refuerzo estructural', 'Ventanas resistentes a impacto', 'Anclaje de equipos', 'Cubiertas reforzadas', 'Sistemas de alerta', 'Plan de contingencia'],
  'Sea level rise': ['Muro de contención', 'Revegetación costera', 'Elevación de equipos', 'Diques', 'Retroceso planificado', 'Protección de infraestructura'],
  'Soil and subsidence': ['Cimentación reforzada', 'Drenaje perimetral', 'Monitorización geotécnica', 'Inyección de suelo', 'Pilotaje', 'Evaluación periódica'],
  default: ['Medida de adaptación específica', 'Plan de contingencia', 'Seguro paramétrico', 'Evaluación periódica'],
};

/** Mapeo de riesgos materiales (Appendix A) → key para POTENTIAL_MEASURES_BY_HAZARD */
const MATERIAL_RISK_TO_HAZARD_KEY: Record<string, string> = {
  'Flood (riverine, pluvial, coastal)': 'Flood',
  'Heat stress / Extreme temperature': 'Heat Stress',
  'Drought / Water scarcity': 'Drought',
  'Wildfire': 'Wildfire',
  'Soil and subsidence': 'Soil and subsidence',
  'Storm and wind': 'Storm and wind',
  'Sea level rise': 'Sea level rise',
  'Cascading effects': 'default',
  'Temperature Variability': 'Heat Stress',
  'Solar Radiation': 'Heat Stress',
  'Water Stress': 'Drought',
};

const TIMELINE_OPTIONS = ['6 Months', '12 Months', '18 Months', '24 Months', '3 Years', '5 Years', 'Phased (multi-annual)'];

function toggleInArray<T>(arr: T[], item: T): T[] {
  return arr.includes(item) ? arr.filter((x) => x !== item) : [...arr, item];
}

export const TaxonomyReport: React.FC<TaxonomyReportProps> = ({
  assessment: initialAssessment,
  hazards = [],
  transmissionChannels = [],
  geoCoordinates,
  onAssessmentChange,
}) => {
  const [assessment, setAssessment] = useState<TaxonomyAssessment>(() => JSON.parse(JSON.stringify(initialAssessment)));
  const [activeSection, setActiveSection] = useState<string | null>('scenarios');
  const lastAutoApplyKeyRef = useRef<string>('');

  useEffect(() => {
    setAssessment(JSON.parse(JSON.stringify(initialAssessment)));
    lastAutoApplyKeyRef.current = '';
  }, [initialAssessment]);

  useEffect(() => {
    const hasContext = hazards.length > 0 || transmissionChannels.length > 0 || geoCoordinates;
    const materialRisks = assessment.riskScreening.materialRisks;
    const sourceKey = `${hazards.map((h) => h.name).join(',')}-${geoCoordinates?.lat ?? ''}-${geoCoordinates?.lng ?? ''}`;
    if (hasContext && materialRisks.length === 0 && lastAutoApplyKeyRef.current !== sourceKey) {
      const suggested = suggestMaterialRisksFromContext(geoCoordinates, hazards, transmissionChannels);
      if (suggested.length > 0) {
        lastAutoApplyKeyRef.current = sourceKey;
        setAssessment((prev) => ({
          ...prev,
          riskScreening: { ...prev.riskScreening, materialRisks: suggested },
        }));
      }
    } else if (materialRisks.length > 0) {
      lastAutoApplyKeyRef.current = sourceKey;
    }
  }, [assessment.riskScreening.materialRisks, hazards, transmissionChannels, geoCoordinates]);
  const [dnshDrawerOpen, setDnshDrawerOpen] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const [hazardMeasures, setHazardMeasures] = useState<Record<string, { implemented: string[]; potential: string[] }>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);

  const updateAssessment = useCallback(
    (updater: (prev: TaxonomyAssessment) => TaxonomyAssessment) => {
      setAssessment((prev) => {
        const next = updater(prev);
        onAssessmentChange?.(next);
        return next;
      });
    },
    [onAssessmentChange]
  );

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
    const files = Array.from(e.dataTransfer.files);
    if (files.length) setUploadedFiles((prev) => [...prev, ...files]);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files ? Array.from(e.target.files) : [];
    if (files.length) setUploadedFiles((prev) => [...prev, ...files]);
    e.target.value = '';
  };

  const removeUploadedFile = (index: number) => {
    setUploadedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const isAligned = assessment.alignmentStatus === 'Aligned';
  const isMitigation = assessment.environmentalObjective === 'Climate Change Mitigation';

  const toggleSection = (id: string) => {
    setActiveSection(activeSection === id ? null : id);
  };

  const StatusBadge = ({ status }: { status: boolean }) =>
    status ? (
      <div className="flex items-center gap-1.5 text-green-700 dark:text-green-300 bg-green-50 dark:bg-green-900/50 px-2 py-0.5 rounded-full text-[10px] font-bold border border-green-200 dark:border-green-700 uppercase tracking-wide">
        <CheckCircle2 className="w-3 h-3" /> OK
      </div>
    ) : (
      <div className="flex items-center gap-1.5 text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-900/50 px-2 py-0.5 rounded-full text-[10px] font-bold border border-red-200 dark:border-red-700 uppercase tracking-wide">
        <XCircle className="w-3 h-3" /> Flag
      </div>
    );

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden h-full flex flex-col">
      <div
        className={`px-5 py-6 flex items-center justify-between shrink-0 
         ${isMitigation ? 'bg-teal-900' : 'bg-slate-800'}`}
      >
        <div className="flex items-center gap-4">
          <div
            className={`p-2 rounded-lg ${isMitigation ? 'bg-teal-700 text-teal-100' : 'bg-slate-700 text-blue-200'}`}
          >
            {isMitigation ? <Wind className="w-8 h-8" /> : <Shield className="w-8 h-8" />}
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span
                className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border 
                    ${isMitigation ? 'bg-teal-800 text-teal-200 border-teal-600' : 'bg-slate-700 text-blue-200 border-slate-600'}`}
              >
                Objective {isMitigation ? '1' : '2'}
              </span>
              <span className="text-white font-bold text-sm">{assessment.environmentalObjective}</span>
            </div>
            <p className={`text-xs ${isMitigation ? 'text-teal-200' : 'text-slate-400'}`}>
              {isMitigation
                ? 'Activity makes a substantial contribution to reducing emissions.'
                : 'Activity includes measures to substantially reduce physical risk.'}
            </p>
          </div>
        </div>

        <div className="text-right">
          <div
            className={`px-3 py-1 rounded text-xs font-bold uppercase tracking-wider mb-1 inline-block
                ${isAligned ? 'bg-green-500 text-white' : 'bg-orange-500 text-white'}`}
          >
            {assessment.alignmentStatus}
          </div>
          <div className={`text-[10px] font-mono opacity-80 ${isMitigation ? 'text-teal-200' : 'text-slate-400'}`}>
            {assessment.activityType}
          </div>
        </div>
      </div>

      {assessment.useOfProceedsInfrastructureSupport && (
        <div className="px-5 py-4 bg-cyan-50 dark:bg-cyan-900/30 border-b border-cyan-200 dark:border-cyan-800">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-cyan-900 dark:text-cyan-100">Use of proceeds con factor de apoyo de infraestructura</p>
              <p className="text-xs text-cyan-700 dark:text-cyan-300 mt-0.5">
                Conecta con el DNSH Evaluator para la evaluación completa de Do No Significant Harm.
              </p>
            </div>
            <a
              href={DNSH_EVALUATOR_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-cyan-600 dark:bg-cyan-500 text-white text-sm font-medium hover:bg-cyan-700 dark:hover:bg-cyan-600 transition-colors"
            >
              <ExternalLink className="w-4 h-4" /> Abrir DNSH Evaluator
            </a>
          </div>
        </div>
      )}

      <div className="px-5 py-3 border-b border-slate-100 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/30">
        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={assessment.useOfProceedsInfrastructureSupport ?? false}
            onChange={(e) =>
              updateAssessment((prev) => ({
                ...prev,
                useOfProceedsInfrastructureSupport: e.target.checked,
              }))
            }
            className="rounded border-slate-300 text-cyan-600 focus:ring-cyan-500"
          />
          <span className="text-sm text-slate-700 dark:text-slate-300">
            Use of proceeds sujeto al factor de apoyo de infraestructura (ISF)
          </span>
        </label>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 ml-6">
          Marca si la operación está sujeta al ISF para conectar con el DNSH Evaluator
        </p>
      </div>

      <div className="divide-y divide-slate-100 dark:divide-slate-700 overflow-y-auto custom-scrollbar flex-1">
        {/* 1. Climate Scenarios */}
        <div className="bg-white dark:bg-slate-900/50">
          <button
            onClick={() => toggleSection('scenarios')}
            className="w-full px-5 py-4 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="bg-blue-50 dark:bg-blue-900/50 p-2 rounded-lg text-blue-600 dark:text-blue-400">
                <Calendar className="w-4 h-4" />
              </div>
              <div className="text-left">
                <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">1. Climate Scenarios</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">Escenarios de referencia, horizontes temporales y resolución de datos</p>
              </div>
            </div>
            {activeSection === 'scenarios' ? <ChevronUp className="w-4 h-4 text-slate-400 dark:text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-400 dark:text-slate-500" />}
          </button>

          {activeSection === 'scenarios' && (
            <div className="px-5 pb-5 pl-14 text-sm text-slate-600 dark:text-slate-400 space-y-4 bg-slate-50/50 dark:bg-slate-800/50">
              <div>
                <label className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase block mb-2">
                  Escenarios utilizados (selecciona los que apliquen)
                </label>
                <div className="flex flex-wrap gap-2">
                  {SCENARIO_OPTIONS.map((s) => {
                    const selected = assessment.climateScenarios.scenariosUsed.includes(s);
                    return (
                      <button
                        key={s}
                        type="button"
                        onClick={() =>
                          updateAssessment((prev) => ({
                            ...prev,
                            climateScenarios: {
                              ...prev.climateScenarios,
                              scenariosUsed: toggleInArray(prev.climateScenarios.scenariosUsed, s),
                            },
                          }))
                        }
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                          selected ? 'bg-blue-600 dark:bg-cyan-600 text-white border-blue-600 dark:border-cyan-600' : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-600 hover:border-blue-300 dark:hover:border-cyan-500'
                        }`}
                      >
                        {s}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase block mb-2">
                  Horizontes temporales (selecciona)
                </label>
                <div className="flex flex-wrap gap-2">
                  {TIME_HORIZON_OPTIONS.map((t) => {
                    const selected = assessment.climateScenarios.timeHorizons.includes(t);
                    return (
                      <button
                        key={t}
                        type="button"
                        onClick={() =>
                          updateAssessment((prev) => ({
                            ...prev,
                            climateScenarios: {
                              ...prev.climateScenarios,
                              timeHorizons: toggleInArray(prev.climateScenarios.timeHorizons, t),
                            },
                          }))
                        }
                        className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium border transition-colors ${
                          selected ? 'bg-slate-800 dark:bg-slate-600 text-white border-slate-800 dark:border-slate-600' : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-600 hover:border-slate-400 dark:hover:border-slate-500'
                        }`}
                      >
                        {t}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase block mb-2">Resolución de datos</label>
                <select
                  value={assessment.climateScenarios.dataResolution}
                  onChange={(e) =>
                    updateAssessment((prev) => ({
                      ...prev,
                      climateScenarios: { ...prev.climateScenarios, dataResolution: e.target.value },
                    }))
                  }
                  className="w-full max-w-md border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                >
                  {[
                    ...(DATA_RESOLUTION_OPTIONS.includes(assessment.climateScenarios.dataResolution)
                      ? []
                      : [assessment.climateScenarios.dataResolution]),
                    ...DATA_RESOLUTION_OPTIONS,
                  ].map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase block mb-2">Justificación de los escenarios elegidos</label>
                <textarea
                  value={assessment.climateScenarios.justification}
                  onChange={(e) =>
                    updateAssessment((prev) => ({
                      ...prev,
                      climateScenarios: { ...prev.climateScenarios, justification: e.target.value },
                    }))
                  }
                  rows={3}
                  className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none resize-none bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  placeholder="Describe por qué estos escenarios y horizontes son apropiados para la ubicación y tipo de activo..."
                />
              </div>
            </div>
          )}
        </div>

        {/* 2. Risk Screening & CRVA */}
        <div className="bg-white dark:bg-slate-900/50">
          <button
            onClick={() => toggleSection('screening')}
            className="w-full px-5 py-4 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="bg-purple-50 dark:bg-purple-900/50 p-2 rounded-lg text-purple-600 dark:text-purple-400">
                <BarChart3 className="w-4 h-4" />
              </div>
              <div className="text-left">
                <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">2. Risk Screening & CRVA</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">Metodología, riesgos materiales (Appendix A) y proporcionalidad</p>
              </div>
            </div>
            {activeSection === 'screening' ? <ChevronUp className="w-4 h-4 text-slate-400 dark:text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-400 dark:text-slate-500" />}
          </button>

          {activeSection === 'screening' && (
            <div className="px-5 pb-5 pl-14 text-sm text-slate-600 dark:text-slate-400 space-y-4 bg-slate-50/50 dark:bg-slate-800/50">
              <div>
                <label className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase block mb-2">
                  Riesgos materiales (Appendix A EU Taxonomy) — marcaje automático por localización
                </label>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-2">
                  Se preseleccionan según coordenadas y hazards in-scope del análisis. Puedes rectificar manualmente.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {[
                    ...MATERIAL_RISKS_APPENDIX_A,
                    ...assessment.riskScreening.materialRisks.filter((r) => !MATERIAL_RISKS_APPENDIX_A.includes(r)),
                  ].map((risk) => {
                    const selected = assessment.riskScreening.materialRisks.includes(risk);
                    return (
                      <label
                        key={risk}
                        className={`flex items-center gap-2 p-2 rounded-lg border cursor-pointer transition-colors ${
                          selected ? 'bg-purple-50 dark:bg-purple-900/50 border-purple-200 dark:border-purple-700' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={selected}
                          onChange={() =>
                            updateAssessment((prev) => ({
                              ...prev,
                              riskScreening: {
                                ...prev.riskScreening,
                                materialRisks: toggleInArray(prev.riskScreening.materialRisks, risk),
                              },
                            }))
                          }
                          className="rounded border-slate-300 text-purple-600 focus:ring-purple-500"
                        />
                        <span className="text-xs text-slate-700 dark:text-slate-300">{risk}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase block mb-2">
                  Metodología por hazard
                </label>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-3">
                  Selecciona la metodología aplicada para cada riesgo material.
                </p>
                {assessment.riskScreening.materialRisks.length === 0 ? (
                  <p className="text-xs text-amber-600 dark:text-amber-400 italic">
                    Marca primero los riesgos materiales arriba para configurar la metodología de cada uno.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {assessment.riskScreening.materialRisks.map((risk) => {
                      const byHazard = assessment.riskScreening.methodologyByHazard ?? {};
                      const value = byHazard[risk] ?? assessment.riskScreening.methodology ?? METHODOLOGY_OPTIONS[0];
                      return (
                        <div key={risk} className="flex items-center gap-3">
                          <span className="text-xs font-medium text-slate-700 dark:text-slate-300 w-48 shrink-0 truncate" title={risk}>
                            {risk}
                          </span>
                          <select
                            value={value}
                            onChange={(e) =>
                              updateAssessment((prev) => ({
                                ...prev,
                                riskScreening: {
                                  ...prev.riskScreening,
                                  methodologyByHazard: {
                                    ...(prev.riskScreening.methodologyByHazard ?? {}),
                                    [risk]: e.target.value,
                                  },
                                },
                              }))
                            }
                            className="flex-1 min-w-0 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                          >
                            {[
                              ...(METHODOLOGY_OPTIONS.includes(value) ? [] : [value]),
                              ...METHODOLOGY_OPTIONS,
                            ].map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-400">¿Es proporcional al tamaño/complejidad del activo?</span>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-500 dark:text-slate-400">{assessment.riskScreening.isProportionate ? 'Sí' : 'No'}</span>
                  <button
                    type="button"
                    onClick={() =>
                      updateAssessment((prev) => ({
                        ...prev,
                        riskScreening: { ...prev.riskScreening, isProportionate: !prev.riskScreening.isProportionate },
                      }))
                    }
                    className={`relative w-11 h-6 rounded-full transition-colors ${
                      assessment.riskScreening.isProportionate ? 'bg-green-500' : 'bg-slate-300'
                    }`}
                  >
                    <div
                      className={`absolute top-1 w-4 h-4 bg-white rounded-full transform transition-transform ${
                        assessment.riskScreening.isProportionate ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              </div>
              <StatusBadge status={assessment.riskScreening.isProportionate} />
            </div>
          )}
        </div>

        {/* 3. Medidas de Adaptación */}
        <div className="bg-white dark:bg-slate-900/50">
          <button
            onClick={() => toggleSection('solutions')}
            className="w-full px-5 py-4 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="bg-emerald-50 dark:bg-emerald-900/50 p-2 rounded-lg text-emerald-600 dark:text-emerald-400">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div className="text-left">
                <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">3. Medidas de Adaptación</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Implementadas y potenciales por hazard. Las decisiones se reflejan en Risk Overlay y el precio.
                </p>
              </div>
            </div>
            {activeSection === 'solutions' ? <ChevronUp className="w-4 h-4 text-slate-400 dark:text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-400 dark:text-slate-500" />}
          </button>

          {activeSection === 'solutions' && (
            <div className="px-5 pb-5 pl-14 text-sm text-slate-600 dark:text-slate-400 space-y-5 bg-slate-50/50 dark:bg-slate-800/50">
              <div className="rounded-lg border border-emerald-200 dark:border-emerald-800 bg-emerald-50/50 dark:bg-emerald-900/30 p-3 text-xs text-emerald-900 dark:text-emerald-200">
                <strong>Flujo:</strong> Las medidas que definas aquí mitigan la exposición por hazard. El impacto se refleja en el Desglose por hazard (antes/después), en Risk Overlay y en el precio del Business Conclusion.
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase block mb-2">Plan de medidas implementadas / propuestas</label>
                <textarea
                  value={assessment.adaptationSolutions.planDescription}
                  onChange={(e) =>
                    updateAssessment((prev) => ({
                      ...prev,
                      adaptationSolutions: { ...prev.adaptationSolutions, planDescription: e.target.value },
                    }))
                  }
                  rows={4}
                  className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none resize-none bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  placeholder="Describe las medidas de adaptación implementadas o planificadas..."
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase block mb-2">Coste estimado (M€)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    value={assessment.adaptationSolutions.estimatedCost ?? ''}
                    onChange={(e) =>
                      updateAssessment((prev) => ({
                        ...prev,
                        adaptationSolutions: {
                          ...prev.adaptationSolutions,
                          estimatedCost: e.target.value ? parseFloat(e.target.value) : undefined,
                        },
                      }))
                    }
                    placeholder="Opcional"
                    className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase block mb-2">Plazo de implantación</label>
                  <select
                    value={assessment.adaptationSolutions.implementationTimeline ?? ''}
                    onChange={(e) =>
                      updateAssessment((prev) => ({
                        ...prev,
                        adaptationSolutions: {
                          ...prev.adaptationSolutions,
                          implementationTimeline: e.target.value || undefined,
                        },
                      }))
                    }
                    className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  >
                    <option value="">— Seleccionar —</option>
                    {TIMELINE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={assessment.adaptationSolutions.natureBasedSolution}
                    onChange={(e) =>
                      updateAssessment((prev) => ({
                        ...prev,
                        adaptationSolutions: { ...prev.adaptationSolutions, natureBasedSolution: e.target.checked },
                      }))
                    }
                    className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                  />
                  <span className="text-xs font-medium text-slate-700 dark:text-slate-300">Solución basada en la naturaleza (NBS)</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={assessment.adaptationSolutions.substantiallyReducesRisk}
                    onChange={(e) =>
                      updateAssessment((prev) => ({
                        ...prev,
                        adaptationSolutions: { ...prev.adaptationSolutions, substantiallyReducesRisk: e.target.checked },
                      }))
                    }
                    className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                  />
                  <span className="text-xs font-medium text-slate-700 dark:text-slate-300">Reduce el riesgo de forma sustancial</span>
                </label>
              </div>

              <div>
                <h5 className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase mb-3">
                  Medidas por hazard material (resultantes del Risk Screening — paso 2)
                </h5>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
                  Esta sección muestra <strong>exclusivamente</strong> los hazards materiales identificados en el Risk Screening. Configura implementadas vs potenciales para cada uno.
                </p>
                {assessment.riskScreening.materialRisks.length === 0 ? (
                  <p className="text-xs text-amber-600 dark:text-amber-400 italic">
                    No hay hazards materiales del screening. Marca los riesgos materiales en el paso 2 (Risk Screening & CRVA) para que aparezcan aquí.
                  </p>
                ) : (
                  <div className="space-y-4">
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {assessment.riskScreening.materialRisks.length} hazard{assessment.riskScreening.materialRisks.length !== 1 ? 's' : ''} material{assessment.riskScreening.materialRisks.length !== 1 ? 'es' : ''} del screening:
                    </p>
                    {assessment.riskScreening.materialRisks.map((risk) => {
                      const hazardKey = MATERIAL_RISK_TO_HAZARD_KEY[risk] ?? 'default';
                      const potential = POTENTIAL_MEASURES_BY_HAZARD[hazardKey] ?? POTENTIAL_MEASURES_BY_HAZARD.default;
                      const channelCount = transmissionChannels.filter((tc) => tc.hazard === hazardKey).length;
                      const state = hazardMeasures[risk] ?? { implemented: [], potential: [] };

                      const toggleMeasure = (measure: string, type: 'implemented' | 'potential') => {
                        setHazardMeasures((prev) => {
                          const s = prev[risk] ?? { implemented: [], potential: [] };
                          const arr = s[type];
                          const newArr = arr.includes(measure) ? arr.filter((x) => x !== measure) : [...arr, measure];
                          return { ...prev, [risk]: { ...s, [type]: newArr } };
                        });
                      };

                      return (
                        <div key={risk} className="p-4 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-700">
                          <div className="flex items-center justify-between mb-3">
                            <span className="font-semibold text-slate-800 dark:text-slate-200">{risk}</span>
                            {channelCount > 0 && (
                              <span className="text-[10px] bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-200 px-1.5 py-0.5 rounded">
                                {channelCount} canal{channelCount !== 1 ? 'es' : ''} transmisión
                              </span>
                            )}
                          </div>
                          <div className="space-y-2">
                            {potential.map((m) => (
                              <div key={m} className="flex items-center gap-3">
                                <span className="text-xs text-slate-600 dark:text-slate-400 w-40 truncate">{m}</span>
                                <label className="flex items-center gap-1.5 text-[10px]">
                                  <input
                                    type="checkbox"
                                    checked={state.implemented.includes(m)}
                                    onChange={() => toggleMeasure(m, 'implemented')}
                                    className="rounded border-slate-300 text-emerald-600"
                                  />
                                  Implementada
                                </label>
                                <label className="flex items-center gap-1.5 text-[10px]">
                                  <input
                                    type="checkbox"
                                    checked={state.potential.includes(m)}
                                    onChange={() => toggleMeasure(m, 'potential')}
                                    className="rounded border-slate-300 text-blue-600"
                                  />
                                  Potencial
                                </label>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="pt-2 border-t border-slate-200 dark:border-slate-700">
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-2">
                  Para casos de aplicación de ISF o evaluación completa de DNSH, puedes recurrir a la herramienta externa.
                </p>
                <button
                  type="button"
                  onClick={() => setDnshDrawerOpen(!dnshDrawerOpen)}
                  className="text-xs text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 underline"
                >
                  {dnshDrawerOpen ? 'Ocultar' : 'Ver'} herramienta externa para evaluación detallada
                </button>
                {dnshDrawerOpen && (
                  <div className="mt-2 p-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-2">
                    <a
                      href={DNSH_EVALUATOR_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-emerald-600 hover:underline"
                    >
                      <ExternalLink className="w-3 h-3" /> Abrir DNSH ECOINVEST EVALUATOR
                    </a>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* 4. Evidences & Proofs */}
        <div className="bg-white dark:bg-slate-900/50">
          <button
            onClick={() => toggleSection('evidence')}
            className="w-full px-5 py-4 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="bg-orange-50 dark:bg-orange-900/50 p-2 rounded-lg text-orange-600 dark:text-orange-400">
                <Paperclip className="w-4 h-4" />
              </div>
              <div className="text-left">
                <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">4. Evidences & Proofs</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">Documentación del cliente y pruebas de cumplimiento</p>
              </div>
            </div>
            {activeSection === 'evidence' ? <ChevronUp className="w-4 h-4 text-slate-400 dark:text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-400 dark:text-slate-500" />}
          </button>

          {activeSection === 'evidence' && (
            <div className="px-5 pb-5 pl-14 text-sm text-slate-600 dark:text-slate-400 space-y-4 bg-slate-50/50 dark:bg-slate-800/50">
              <div
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && fileInputRef.current?.click()}
                onClick={() => fileInputRef.current?.click()}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`relative rounded-lg border-2 border-dashed p-6 text-center transition-colors cursor-pointer select-none ${
                  isDragOver ? 'border-orange-500 bg-orange-50 dark:bg-orange-900/30' : 'border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 hover:border-orange-300 dark:hover:border-orange-600 hover:bg-orange-50/50 dark:hover:bg-orange-900/20'
                }`}
              >
                <input ref={fileInputRef} type="file" multiple onChange={handleFileSelect} className="sr-only" title="Seleccionar archivos" />
                <Upload className="w-10 h-10 mx-auto mb-2 text-orange-500" />
                <p className="text-sm font-medium text-slate-700 dark:text-slate-300">Arrastra archivos aquí o haz clic para seleccionar</p>
                <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">PDF, imágenes, documentos...</p>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase block mb-2">Documentos requeridos</label>
                <div className="space-y-2">
                  {assessment.evidence.documents.map((doc, idx) => (
                    <div key={idx} className="flex items-center justify-between gap-3 p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded">
                      <div className="flex items-center gap-2 min-w-0">
                        <FileText className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0" />
                        <span className="font-medium text-slate-700 dark:text-slate-300 truncate">{doc.name}</span>
                        <span className="text-[10px] text-slate-400 dark:text-slate-500 shrink-0">({doc.type})</span>
                      </div>
                      <select
                        value={doc.status}
                        onChange={(e) =>
                          updateAssessment((prev) => ({
                            ...prev,
                            evidence: {
                              ...prev.evidence,
                              documents: prev.evidence.documents.map((d, i) =>
                                i === idx ? { ...d, status: e.target.value as 'Attached' | 'Missing' | 'Pending Review' } : d
                              ),
                            },
                          }))
                        }
                        className="shrink-0 text-[10px] border border-slate-200 dark:border-slate-600 rounded px-2 py-1 focus:ring-1 focus:ring-orange-500 outline-none bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                      >
                        <option value="Attached">Attached</option>
                        <option value="Missing">Missing</option>
                        <option value="Pending Review">Pending Review</option>
                      </select>
                    </div>
                  ))}
                  {uploadedFiles.map((file, idx) => (
                    <div key={`upl-${idx}`} className="flex items-center justify-between p-2 bg-orange-50 dark:bg-orange-900/30 border border-orange-200 dark:border-orange-800 rounded text-xs">
                      <div className="flex items-center gap-2">
                        <FileText className="w-3.5 h-3.5 text-orange-500" />
                        <span className="font-medium text-slate-700 dark:text-slate-300">{file.name}</span>
                        <span className="text-slate-400 dark:text-slate-500">({(file.size / 1024).toFixed(1)} KB)</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded-full font-bold text-[10px] uppercase bg-green-100 dark:bg-green-900/50 text-green-700 dark:text-green-300">Subido</span>
                        <button type="button" onClick={() => removeUploadedFile(idx)} className="text-red-500 hover:text-red-700 p-1" title="Eliminar">
                          <XCircle className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase block mb-2">Gap analysis / Observaciones</label>
                <textarea
                  value={assessment.evidence.gapAnalysis}
                  onChange={(e) =>
                    updateAssessment((prev) => ({
                      ...prev,
                      evidence: { ...prev.evidence, gapAnalysis: e.target.value },
                    }))
                  }
                  rows={3}
                  className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-orange-500 outline-none resize-none bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  placeholder="Gaps identificados, documentos pendientes, acciones recomendadas..."
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
