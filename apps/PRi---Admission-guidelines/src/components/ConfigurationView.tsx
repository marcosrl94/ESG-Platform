import React, { useState } from 'react';
import { Settings, Database, Thermometer, Droplets, Wind, Waves, Save, RefreshCw, AlertTriangle, Layers, Sliders, Activity, FileJson, ToggleLeft, Users, Globe, Flame, ChevronDown, ChevronUp, FolderOpen, CheckCircle2, Clock, ExternalLink } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { useConfigStore } from '../store/useConfigStore';
import { CONFIG_TAB_TO_VIEW } from '../store/useAppStore';
import { useMonitoringStore } from '../store/useMonitoringStore';
import type { DatasetConfig, DamageFunctionConfig, HazardFactorConfig } from '../domain/types';
import { SCENARIO_REPOSITORY, groupByHazard } from '../data/scenarioRepository';

function DamageFunctionEditor({
  df,
  hazard,
  icon: Icon,
  onUpdate,
  onHazardUpdate,
}: {
  df: DamageFunctionConfig;
  hazard?: HazardFactorConfig;
  icon: React.ComponentType<{ className?: string }>;
  onUpdate: (u: Partial<DamageFunctionConfig>) => void;
  onHazardUpdate?: (u: Partial<HazardFactorConfig>) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const FORMULAS = ['linear', 'log', 'threshold'] as const;
  const EXPOSURE = ['EBITDA', 'AssetValue'] as const;

  const paramFields = df.formula === 'linear'
    ? [
        { key: 'slope', label: 'Slope', default: 0.02, step: 0.001 },
        { key: 'intercept', label: 'Intercept', default: 0, step: 0.01 },
      ]
    : df.formula === 'log'
    ? [
        { key: 'base', label: 'Base', default: 1.5, step: 0.1 },
        { key: 'scale', label: 'Scale', default: 10, step: 1 },
      ]
    : [
        { key: 'threshold', label: 'Threshold', default: 0.5, step: 0.05 },
        { key: 'severity', label: 'Severity', default: 1.2, step: 0.1 },
      ];

  return (
    <div className={`rounded-lg border ${hazard?.enabled ? 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900' : 'border-slate-100 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50'}`}>
      <button
        type="button"
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between p-4 text-left hover:bg-slate-50/50 dark:hover:bg-slate-800/50"
      >
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-700">
            <Icon className="w-4 h-4 text-slate-600 dark:text-slate-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-medium text-slate-800 dark:text-slate-200">{hazard?.hazardType ?? df.hazardId}</span>
              {onHazardUpdate && (
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); onHazardUpdate({ enabled: !hazard?.enabled }); }}
                  className={`w-11 h-6 flex rounded-full px-1 transition-colors ${hazard?.enabled ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-600'}`}
                >
                  <div className={`w-4 h-4 bg-white rounded-full transform transition-transform ${hazard?.enabled ? 'translate-x-5' : 'translate-x-0'}`} />
                </button>
              )}
            </div>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {df.formula} · {df.exposureVariable}
              {hazard && ` · Peso screening ${(hazard.screeningWeight * 100).toFixed(0)}%`}
            </span>
          </div>
        </div>
        {expanded ? <ChevronUp className="w-4 h-4 text-slate-400 dark:text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-400 dark:text-slate-500" />}
      </button>
      {expanded && (
        <div className="px-4 pb-4 pt-0 border-t border-slate-100 dark:border-slate-700 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Fórmula</label>
              <select
                value={df.formula}
                onChange={(e) => {
                  const f = e.target.value as typeof df.formula;
                  const defaults: Record<string, Record<string, number>> = {
                    linear: { slope: 0.02, intercept: 0 },
                    log: { base: 1.5, scale: 10 },
                    threshold: { threshold: 0.5, severity: 1.2 },
                  };
                  onUpdate({ formula: f, params: defaults[f] ?? {} });
                }}
                className="w-full border border-slate-200 dark:border-slate-600 rounded px-3 py-2 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              >
                {FORMULAS.map((f) => (
                  <option key={f} value={f}>{f}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Variable de exposición</label>
              <select
                value={df.exposureVariable}
                onChange={(e) => onUpdate({ exposureVariable: e.target.value })}
                className="w-full border border-slate-200 dark:border-slate-600 rounded px-3 py-2 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              >
                {EXPOSURE.map((v) => (
                  <option key={v} value={v}>{v}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-2">Parámetros</label>
            <div className="grid grid-cols-2 gap-3">
              {paramFields.map(({ key, label, default: def, step }) => (
                <div key={key}>
                  <label className="block text-[10px] text-slate-500 dark:text-slate-400 mb-0.5">{label}</label>
                  <input
                    type="number"
                    step={step}
                    value={df.params[key] ?? def}
                    onChange={(e) => onUpdate({
                      params: { ...df.params, [key]: parseFloat(e.target.value) || 0 }
                    })}
                    className="w-full border border-slate-200 dark:border-slate-600 rounded px-2 py-1.5 text-sm font-mono bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  />
                </div>
              ))}
            </div>
          </div>
          {onHazardUpdate && hazard && (
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-2">
                Peso en screening (vinculado a Perspectives)
              </label>
              <input
                type="range"
                min="0"
                max="100"
                step="5"
                value={hazard.screeningWeight * 100}
                onChange={(e) => onHazardUpdate({ screeningWeight: parseFloat(e.target.value) / 100 })}
                className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-600 dark:accent-cyan-500"
              />
              <div className="flex justify-between text-xs text-slate-400 dark:text-slate-500 mt-1">
                <span>0%</span>
                <span>{(hazard.screeningWeight * 100).toFixed(0)}%</span>
                <span>100%</span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export const ConfigurationView: React.FC = () => {
  const { configTab, setConfigTab } = useAppStore();
  const activeTab = CONFIG_TAB_TO_VIEW[configTab] as 'datasets' | 'file-repository' | 'scenarios' | 'thresholds' | 'perspectives';

  const setActiveTab = (t: 'datasets' | 'file-repository' | 'scenarios' | 'thresholds' | 'perspectives') => {
    const id = Object.entries(CONFIG_TAB_TO_VIEW).find(([, v]) => v === t)?.[0];
    if (id) setConfigTab(id as 'hazard-config' | 'file-repository' | 'scenarios' | 'thresholds' | 'perspectives');
  };
  const [isSaving, setIsSaving] = useState(false);
  const [jsonInput, setJsonInput] = useState('');
  const [jsonError, setJsonError] = useState<string | null>(null);
  const [jsonSuccess, setJsonSuccess] = useState(false);
  const { config, setConfig, updateDataset, setDataSource } = useConfigStore();
  const dataSource = config.dataSource ?? { type: 'api' as const, connected: true, endpoint: undefined };
  const { factors, updateAnchorVariable, updateDamageFunction, setFactorsFromJson, getFactorsAsJson, toggleHazard, updateHazard } = useMonitoringStore();

  const HAZARD_ICONS: Record<string, typeof Waves> = {
    flood: Waves,
    coastal: Waves,
    heat: Thermometer,
    drought: Droplets,
    wildfire: Flame,
  };

  const handleDatasetChange = (id: string, field: keyof DatasetConfig, value: string) => {
    updateDataset(id, field, value);
  };

  const handleLoadFactorsJson = () => {
    const result = setFactorsFromJson(jsonInput || getFactorsAsJson());
    if (result.success) {
      setJsonError(null);
      setJsonSuccess(true);
      setJsonInput(getFactorsAsJson());
      setTimeout(() => setJsonSuccess(false), 2000);
    } else {
      setJsonError(result.error || 'Unknown error');
      setJsonSuccess(false);
    }
  };

  const openFactorsJsonEditor = () => {
    setJsonInput(getFactorsAsJson());
    setJsonError(null);
  };

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => setIsSaving(false), 1500);
  };

  return (
    <div className="space-y-6 fade-in h-full flex flex-col pb-12">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Settings className="w-6 h-6 text-slate-400 dark:text-slate-500" />
            System Configuration
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm">Manage climate models, data sources, and risk calibration parameters.</p>
        </div>
        <button
          onClick={handleSave}
          disabled={isSaving}
          className="bg-slate-900 dark:bg-slate-700 text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-slate-800 dark:hover:bg-slate-600 transition-colors flex items-center gap-2 shadow-lg"
        >
          {isSaving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {isSaving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>

      <div className="flex gap-1 border-b border-slate-200 dark:border-slate-700">
        <button
          onClick={() => setActiveTab('datasets')}
          className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${activeTab === 'datasets' ? 'border-blue-600 dark:border-cyan-500 text-blue-600 dark:text-cyan-400 bg-blue-50/50 dark:bg-cyan-900/30' : 'border-transparent text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'}`}
        >
          <Database className="w-4 h-4" /> Hazard Configuration
        </button>
        <button
          onClick={() => setActiveTab('file-repository')}
          className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${activeTab === 'file-repository' ? 'border-blue-600 dark:border-cyan-500 text-blue-600 dark:text-cyan-400 bg-blue-50/50 dark:bg-cyan-900/30' : 'border-transparent text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'}`}
        >
          <FolderOpen className="w-4 h-4" /> Repositorio escenarios
        </button>
        <button
          onClick={() => setActiveTab('scenarios')}
          className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${activeTab === 'scenarios' ? 'border-blue-600 dark:border-cyan-500 text-blue-600 dark:text-cyan-400 bg-blue-50/50 dark:bg-cyan-900/30' : 'border-transparent text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'}`}
        >
          <Layers className="w-4 h-4" /> Climate Scenarios
        </button>
        <button
          onClick={() => setActiveTab('thresholds')}
          className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${activeTab === 'thresholds' ? 'border-blue-600 dark:border-cyan-500 text-blue-600 dark:text-cyan-400 bg-blue-50/50 dark:bg-cyan-900/30' : 'border-transparent text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'}`}
        >
          <AlertTriangle className="w-4 h-4" /> Risk Thresholds
        </button>
        <button
          onClick={() => setActiveTab('perspectives')}
          className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${activeTab === 'perspectives' ? 'border-blue-600 dark:border-cyan-500 text-blue-600 dark:text-cyan-400 bg-blue-50/50 dark:bg-cyan-900/30' : 'border-transparent text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'}`}
        >
          <Users className="w-4 h-4" /> Perspectives
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {activeTab === 'datasets' && (
          <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
            <div className="px-6 py-4 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center">
              <h3 className="font-bold text-slate-800 dark:text-slate-200">Dataset Mapping</h3>
              <div className="flex items-center gap-3">
                <select
                  value={dataSource.type}
                  onChange={(e) => setDataSource(e.target.value as 'api' | 'aws' | 'postgis', dataSource.connected)}
                  className="text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded px-2 py-1 text-slate-700 dark:text-slate-200 focus:ring-1 focus:ring-cyan-500 outline-none"
                >
                  <option value="api">API</option>
                  <option value="aws">AWS</option>
                  <option value="postgis">PostGIS</option>
                </select>
                <span className={`text-xs px-2 py-1 rounded border ${
                  dataSource.connected
                    ? 'text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/30 border-emerald-200 dark:border-emerald-800'
                    : 'text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-600'
                }`}>
                  {dataSource.type === 'api' && (dataSource.connected ? 'API Connected' : 'API Disconnected')}
                  {dataSource.type === 'aws' && (dataSource.connected ? 'AWS Connected' : 'AWS Disconnected')}
                  {dataSource.type === 'postgis' && (dataSource.connected ? 'PostGIS Connected' : 'PostGIS Disconnected')}
                </span>
              </div>
            </div>
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-slate-500 dark:text-slate-400 uppercase bg-slate-50/50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-700">
                <tr>
                  <th className="px-6 py-3 text-slate-600 dark:text-slate-300">Hazard Type</th>
                  <th className="px-6 py-3 text-slate-600 dark:text-slate-300">Data Provider</th>
                  <th className="px-6 py-3 text-slate-600 dark:text-slate-300">Model / Methodology</th>
                  <th className="px-6 py-3 text-slate-600 dark:text-slate-300">Resolution</th>
                  <th className="px-6 py-3 text-slate-600 dark:text-slate-300 text-right w-24">ON / OFF</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                {config.datasets.map((dataset) => {
                  const hazard = factors.hazards.find((h) => h.hazardType === dataset.hazardType);
                  const isEnabled = hazard?.enabled ?? true;
                  return (
                  <tr key={dataset.id} className={`hover:bg-slate-50 dark:hover:bg-slate-800/50 ${!isEnabled ? 'bg-slate-50/50 dark:bg-slate-800/30 opacity-80' : ''}`}>
                    <td className="px-6 py-4 font-medium text-slate-800 dark:text-slate-200 flex items-center gap-3">
                      {dataset.hazardType.includes('Flood') && <Waves className="w-4 h-4 text-blue-500" />}
                      {dataset.hazardType.includes('Heat') && <Thermometer className="w-4 h-4 text-red-500" />}
                      {dataset.hazardType.includes('Drought') && <Droplets className="w-4 h-4 text-orange-500" />}
                      {dataset.hazardType.includes('Wildfire') && <Wind className="w-4 h-4 text-orange-700" />}
                      {dataset.hazardType}
                    </td>
                    <td className="px-6 py-4">
                      <select
                        value={dataset.provider}
                        onChange={(e) => handleDatasetChange(dataset.id, 'provider', e.target.value)}
                        className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded px-2 py-1 text-slate-700 dark:text-slate-200 text-xs w-full focus:ring-2 focus:ring-cyan-500 outline-none"
                      >
                        <option>WRI Aqueduct</option>
                        <option>Copernicus (C3S)</option>
                        <option>JRC LISCOAST</option>
                        <option>NASA FIRMS</option>
                        <option>SPEI Global</option>
                        <option>Swiss Re CatNet</option>
                        <option>Munich Re NATHAN</option>
                      </select>
                    </td>
                    <td className="px-6 py-4">
                      <input
                        type="text"
                        value={dataset.model}
                        onChange={(e) => handleDatasetChange(dataset.id, 'model', e.target.value)}
                        className="bg-transparent border-b border-slate-200 dark:border-slate-600 focus:border-blue-500 dark:focus:border-cyan-500 outline-none w-full text-xs py-1 text-slate-900 dark:text-slate-100"
                      />
                    </td>
                    <td className="px-6 py-4">
                      <select
                        value={dataset.resolution}
                        onChange={(e) => handleDatasetChange(dataset.id, 'resolution', e.target.value)}
                        className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded px-2 py-1 text-slate-700 dark:text-slate-200 text-xs focus:ring-2 focus:ring-cyan-500 outline-none"
                      >
                        <option>30m (Local)</option>
                        <option>90m (High)</option>
                        <option>1km (Medium)</option>
                        <option>9km (ERA5)</option>
                        <option>25km (Regional)</option>
                        <option>50km (Global)</option>
                      </select>
                    </td>
                    <td className="px-6 py-4 text-right">
                      {hazard ? (
                        <button
                          type="button"
                          onClick={() => toggleHazard(hazard.id, !isEnabled)}
                          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ml-auto inline-flex
                            ${isEnabled ? 'bg-emerald-600 text-white hover:bg-emerald-700' : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-300 dark:hover:bg-slate-600'}`}
                        >
                          <ToggleLeft className="w-4 h-4" />
                          {isEnabled ? 'ON' : 'OFF'}
                        </button>
                      ) : (
                        <span className="text-xs text-slate-400 dark:text-slate-500">—</span>
                      )}
                    </td>
                  </tr>
                  );
                })}
              </tbody>
            </table>
            {(dataSource.type === 'aws' || dataSource.type === 'postgis') && (
            <div className="px-6 py-3 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-200 dark:border-slate-700">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                {dataSource.type === 'aws' ? 'AWS endpoint (región / URI)' : 'PostGIS connection string'}
              </label>
              <input
                type="text"
                value={dataSource.endpoint ?? ''}
                onChange={(e) => setDataSource(dataSource.type, dataSource.connected, e.target.value || undefined)}
                placeholder={dataSource.type === 'aws' ? 'e.g. eu-west-1, s3://bucket/path' : 'e.g. postgresql://host:5432/db'}
                className="w-full text-xs px-3 py-2 rounded border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:ring-1 focus:ring-cyan-500 outline-none"
              />
            </div>
          )}
            <div className="p-4 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-200 dark:border-slate-700 text-xs text-slate-500 dark:text-slate-400 text-center">
              ON/OFF activa o desactiva cada hazard para screening y damage functions. Cambiar datasets dispara re-cálculo de la Vulnerability Matrix.
            </div>
          </div>

          {/* Damage Functions — apartado dentro de Hazard Configuration */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm p-6">
              <h3 className="font-bold text-slate-800 dark:text-slate-200 mb-4 flex items-center gap-2">
                <Sliders className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                Anchor Variables (Screening)
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
                Global thresholds used across all hazard screening. Affect materiality, Red Lane LTV, and return period calibration.
              </p>
              <div className="space-y-4">
                {factors.anchorVariables.map((a) => (
                  <div key={a.id} className="border border-slate-100 dark:border-slate-700 rounded-lg p-4 hover:bg-slate-50/50 dark:hover:bg-slate-800/50">
                    <div className="flex justify-between mb-2">
                      <label className="text-sm font-medium text-slate-700 dark:text-slate-300">{a.name}</label>
                      <span className="text-xs font-mono bg-slate-100 dark:bg-slate-700 px-2 py-0.5 rounded text-slate-700 dark:text-slate-300">
                        {a.defaultValue} {a.unit}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">{a.description}</p>
                    <input
                      type="range"
                      min={a.min ?? 0}
                      max={a.max ?? 100}
                      step={a.unit === '%' ? 0.5 : 1}
                      value={a.defaultValue}
                      onChange={(e) => updateAnchorVariable(a.id, parseFloat(e.target.value))}
                      className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-600 dark:accent-cyan-500"
                    />
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm p-6 lg:col-span-2">
              <h3 className="font-bold text-slate-800 dark:text-slate-200 mb-2 flex items-center gap-2">
                <Activity className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                Damage Functions
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
                Curvas de daño por hazard. Vinculadas a Hazard Toggles y Perspectives. Los parámetros afectan el screening y exposición.
              </p>
              <div className="space-y-4">
                {factors.damageFunctions.map((df) => {
                  const hazard = factors.hazards.find((h) => h.id === df.hazardId);
                  const Icon = HAZARD_ICONS[df.hazardId];
                  return (
                    <DamageFunctionEditor
                      key={df.hazardId}
                      df={df}
                      hazard={hazard}
                      icon={Icon}
                      onUpdate={(u) => updateDamageFunction(df.hazardId, u)}
                      onHazardUpdate={hazard ? (u) => updateHazard(df.hazardId, u) : undefined}
                    />
                  );
                })}
              </div>
              <details className="mt-6">
                <summary className="text-sm text-slate-500 dark:text-slate-400 cursor-pointer hover:text-slate-700 dark:hover:text-slate-200">Avanzado: editar como JSON</summary>
                <div className="mt-3 space-y-2">
                  {jsonError && (
                    <span className="flex items-center gap-1 text-sm text-red-600 dark:text-red-400">
                      <AlertTriangle className="w-4 h-4" />
                      {jsonError}
                    </span>
                  )}
                  {jsonSuccess && (
                    <span className="flex items-center gap-1 text-sm text-emerald-600 dark:text-emerald-400">
                      <Save className="w-4 h-4" />
                      Aplicado correctamente
                    </span>
                  )}
                  <div className="flex gap-2">
                    <button
                      onClick={openFactorsJsonEditor}
                      className="px-3 py-1.5 rounded border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 text-xs"
                    >
                      Cargar desde store
                    </button>
                    <button
                      onClick={handleLoadFactorsJson}
                      className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 text-xs font-medium"
                    >
                      Aplicar JSON
                    </button>
                  </div>
                  <textarea
                    value={jsonInput || getFactorsAsJson()}
                    onChange={(e) => {
                      setJsonInput(e.target.value);
                      setJsonError(null);
                    }}
                    onFocus={() => jsonInput === '' && openFactorsJsonEditor()}
                    className="w-full h-40 p-3 font-mono text-xs text-slate-800 dark:text-slate-200 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded resize-none"
                    spellCheck={false}
                  />
                </div>
              </details>
            </div>
          </div>
          </div>
        )}

        {activeTab === 'file-repository' && (
          <div className="space-y-6">
            <div className="bg-amber-50/80 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/50 rounded-xl p-4 text-sm text-amber-900 dark:text-amber-100">
              <strong>Repositorio de escenarios climáticos:</strong> Primera peinada con EUROCORDEX, CMIP6, WRI Aqueduct, JRC y otras fuentes. 
              Permite ver qué escenarios se cargan por hazard y planificar incorporaciones.
            </div>
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50">
                <h3 className="font-bold text-slate-800 dark:text-slate-200">Escenarios por hazard</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Fuentes: EUROCORDEX, CMIP6, WRI Aqueduct, JRC, Copernicus, SPEI, NASA
                </p>
              </div>
              <div className="divide-y divide-slate-100 dark:divide-slate-700">
                {Array.from(groupByHazard(SCENARIO_REPOSITORY).entries()).map(([hazardType, entries]) => (
                  <div key={hazardType} className="p-6">
                    <div className="flex items-center gap-2 mb-4">
                      {hazardType.includes('Flood') && !hazardType.includes('Coastal') && <Waves className="w-5 h-5 text-blue-500" />}
                      {hazardType.includes('Coastal') && <Waves className="w-5 h-5 text-cyan-500" />}
                      {hazardType.includes('Heat') && <Thermometer className="w-5 h-5 text-red-500" />}
                      {hazardType.includes('Drought') && <Droplets className="w-5 h-5 text-orange-500" />}
                      {hazardType.includes('Wildfire') && <Flame className="w-5 h-5 text-orange-700" />}
                      <h4 className="font-semibold text-slate-800 dark:text-slate-200">{hazardType}</h4>
                    </div>
                    <div className="space-y-3">
                      {entries.map((e) => (
                        <div
                          key={e.id}
                          className={`flex flex-wrap items-start gap-3 p-3 rounded-lg border ${
                            e.status === 'loaded' ? 'border-emerald-200 dark:border-emerald-800 bg-emerald-50/50 dark:bg-emerald-900/20' :
                            e.status === 'planned' ? 'border-blue-200 dark:border-blue-800 bg-blue-50/30 dark:bg-blue-900/20' :
                            'border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50'
                          }`}
                        >
                          <div className="flex items-center gap-2 shrink-0">
                            {e.status === 'loaded' && <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />}
                            {e.status === 'planned' && <Clock className="w-4 h-4 text-blue-600 dark:text-blue-400" />}
                            <span className="font-medium text-slate-800 dark:text-slate-200">{e.provider}</span>
                            <span className="text-xs px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-400">
                              {e.source}
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-2 text-xs">
                            <span className="font-medium text-slate-500 dark:text-slate-400">Escenarios:</span>
                            {e.scenarios.map((s) => (
                              <span key={s} className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 font-mono">
                                {s}
                              </span>
                            ))}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
                            <span>{e.resolution}</span>
                            <span>·</span>
                            <span>{e.returnPeriods.join(', ')}</span>
                          </div>
                          {e.reference && (
                            <a
                              href={e.reference}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="ml-auto flex items-center gap-1 text-xs text-cyan-600 dark:text-cyan-400 hover:underline"
                            >
                              <ExternalLink className="w-3 h-3" /> Ref
                            </a>
                          )}
                          {e.notes && (
                            <p className="w-full text-xs text-slate-500 dark:text-slate-400 mt-1">{e.notes}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'scenarios' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm p-6">
              <h3 className="font-bold text-slate-800 dark:text-slate-200 mb-4 flex items-center gap-2">
                <Layers className="w-5 h-5 text-purple-600" />
                IPCC Scenarios (CMIP6)
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">Select which Representative Concentration Pathways (RCP) or Shared Socioeconomic Pathways (SSP) are enabled for analysis.</p>
              <div className="space-y-4">
                {[
                  { key: 'ssp119' as const, label: 'SSP1-1.9 (Net Zero 2050)', active: config.scenarios.ssp119 },
                  { key: 'ssp245' as const, label: 'SSP2-4.5 (Middle of the Road)', active: config.scenarios.ssp245 },
                  { key: 'ssp585' as const, label: 'SSP5-8.5 (Fossil Fuel Development)', active: config.scenarios.ssp585 },
                  { key: 'rcp45' as const, label: 'RCP 4.5 (Legacy Median)', active: config.scenarios.rcp45 },
                  { key: 'rcp85' as const, label: 'RCP 8.5 (Legacy Pessimistic)', active: config.scenarios.rcp85 },
                ].map((s) => (
                  <div key={s.key} className="flex items-center justify-between p-3 border border-slate-100 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{s.label}</span>
                    <button
                      onClick={() => setConfig((prev) => ({ ...prev, scenarios: { ...prev.scenarios, [s.key]: !s.active } }))}
                      className={`w-11 h-6 flex items-center rounded-full px-1 transition-colors ${s.active ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-600'}`}
                    >
                      <div className={`w-4 h-4 bg-white rounded-full transform transition-transform ${s.active ? 'translate-x-5' : 'translate-x-0'}`} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm p-6">
              <h3 className="font-bold text-slate-800 dark:text-slate-200 mb-4 flex items-center gap-2">
                <Clock className="w-5 h-5 text-blue-600" />
                Time Horizons
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">Define standard projection years for financial stress testing.</p>
              <div className="space-y-4">
                {[
                  { key: 'y2030' as const, label: '2030 (Short Term)', active: config.timeHorizons.y2030 },
                  { key: 'y2050' as const, label: '2050 (Medium Term)', active: config.timeHorizons.y2050 },
                  { key: 'y2100' as const, label: '2100 (Long Term)', active: config.timeHorizons.y2100 },
                ].map((t) => (
                  <div key={t.key} className="flex items-center justify-between p-3 border border-slate-100 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{t.label}</span>
                    <button
                      onClick={() => setConfig((prev) => ({ ...prev, timeHorizons: { ...prev.timeHorizons, [t.key]: !t.active } }))}
                      className={`w-11 h-6 flex items-center rounded-full px-1 transition-colors ${t.active ? 'bg-green-600' : 'bg-slate-300 dark:bg-slate-600'}`}
                    >
                      <div className={`w-4 h-4 bg-white rounded-full transform transition-transform ${t.active ? 'translate-x-5' : 'translate-x-0'}`} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'thresholds' && (
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm p-8 max-w-3xl">
            <h3 className="font-bold text-slate-800 dark:text-slate-200 mb-6">Financial Materiality Calibration</h3>
            <div className="space-y-8">
              <div>
                <div className="flex justify-between mb-2">
                  <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Materiality Threshold (% Impact on EBITDA)</label>
                  <span className="text-sm font-mono bg-slate-100 dark:bg-slate-700 px-2 rounded text-slate-800 dark:text-slate-200">{config.thresholds.materiality}%</span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">Hazards causing financial damage below this percentage will be flagged as &quot;Low Severity&quot; or &quot;Immaterial&quot;.</p>
                <input
                  type="range"
                  min="1"
                  max="20"
                  step="0.5"
                  value={config.thresholds.materiality}
                  onChange={(e) => setConfig((prev) => ({ ...prev, thresholds: { ...prev.thresholds, materiality: parseFloat(e.target.value) } }))}
                  className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-600 dark:accent-cyan-500"
                />
                <div className="flex justify-between text-xs text-slate-400 dark:text-slate-500 mt-1">
                  <span>1% (Strict)</span>
                  <span>20% (Loose)</span>
                </div>
              </div>
              <div className="pt-6 border-t border-slate-100 dark:border-slate-700">
                <div className="flex justify-between mb-2">
                  <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Red Lane LTV Cut-off (Real Estate)</label>
                  <span className="text-sm font-mono bg-slate-100 dark:bg-slate-700 px-2 rounded text-slate-800 dark:text-slate-200">{config.thresholds.highRiskLtv}%</span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">If Stressed LTV exceeds this value, the asset is automatically placed in the Red Lane.</p>
                <input
                  type="range"
                  min="50"
                  max="100"
                  step="5"
                  value={config.thresholds.highRiskLtv}
                  onChange={(e) => setConfig((prev) => ({ ...prev, thresholds: { ...prev.thresholds, highRiskLtv: parseFloat(e.target.value) } }))}
                  className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-red-600 dark:accent-red-500"
                />
                <div className="flex justify-between text-xs text-slate-400 dark:text-slate-500 mt-1">
                  <span>50% (Conservative)</span>
                  <span>100% (High Risk)</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'perspectives' && (
          <div className="space-y-6">
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm p-6">
              <h3 className="font-bold text-slate-800 dark:text-slate-200 mb-4 flex items-center gap-2">
                <Globe className="w-5 h-5 text-purple-600" />
                Data Mesh Sources
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
                Shared georeferenced data meshes. Each perspective chooses different downscales from the same sources.
              </p>
              <div className="flex flex-wrap gap-2">
                {factors.dataMeshSources.map((s) => (
                  <span key={s} className="px-3 py-1.5 bg-slate-100 dark:bg-slate-700 rounded-lg text-sm text-slate-700 dark:text-slate-300 font-medium">
                    {s}
                  </span>
                ))}
              </div>
            </div>
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
              <div className="px-6 py-4 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-700">
                <h3 className="font-bold text-slate-800 dark:text-slate-200">Perspective Configurations</h3>
              </div>
              <div className="divide-y divide-slate-100 dark:divide-slate-700">
                {factors.perspectives.map((p) => (
                  <div key={p.id} className="px-6 py-4 hover:bg-slate-50/50 dark:hover:bg-slate-800/50">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-semibold text-slate-800 dark:text-slate-200">{p.label}</h4>
                        <p className="text-sm text-slate-500 dark:text-slate-400">{p.description}</p>
                        <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                          Default downscale: <strong className="text-slate-600 dark:text-slate-300">{p.defaultDownscale}</strong>
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase mb-2">KPIs</p>
                        <p className="text-xs text-slate-600 dark:text-slate-400">{p.kpis.join(' · ')}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
