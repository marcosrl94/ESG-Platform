import React, { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import { MapContainer, TileLayer, useMapEvents, CircleMarker, Popup, useMap } from 'react-leaflet';
import { MapResizeFix } from './MapResizeFix';
import type { AssetData, DatasetConfig, RiskAnalysisResult } from '../domain/types';
import { RiskLane } from '../domain/types';
import { MAP_CONFIG } from '../config/mapConfig';
import { useConfigStore } from '../store/useConfigStore';
import { useOperationsStore } from '../store/useOperationsStore';
import { useToastStore } from '../store/useToastStore';
import { analyzeRisk } from '../services/ai/geminiService';
import { ClimateGridMapPro } from './ClimateGridMapPro';
import {
  Layers,
  MapPin,
  Thermometer,
  Droplets,
  Wind,
  Flame,
  AlertTriangle,
  Info,
  Building2,
  Play,
  FileText,
  PlusCircle,
  ChevronDown,
  ChevronUp,
  Sparkles,
} from 'lucide-react';

/** Deterministic mock metrics for a lat/lon - simulates climate data lookup for screening/diligence */
function getMockMetricsForLocation(lat: number, lng: number, dataset: DatasetConfig) {
  const hash = Math.abs(Math.sin(lat * 17 + lng * 31) * 1000) % 100;
  const baseByHazard: Record<string, { vulnerability: number; probability: number; exposure?: string }> = {
    'Fluvial Flood': { vulnerability: 15 + (hash % 40), probability: 5 + (hash % 25), exposure: `${(2 + hash % 8).toFixed(1)}% AEP` },
    'Coastal Flood': { vulnerability: 8 + (hash % 35), probability: 2 + (hash % 15), exposure: `${(0.5 + hash % 3).toFixed(2)}m SLA` },
    'Heat Stress': { vulnerability: 20 + (hash % 50), probability: 10 + (hash % 40), exposure: `${(32 + hash % 8).toFixed(0)}°C max` },
    'Drought': { vulnerability: 12 + (hash % 45), probability: 8 + (hash % 30), exposure: `SPEI ${(-2 + hash / 50).toFixed(1)}` },
    'Wildfire': { vulnerability: 5 + (hash % 30), probability: 2 + (hash % 12), exposure: `FWI ${(10 + hash % 25).toFixed(0)}` },
  };
  const hazardLower = dataset.hazardType.toLowerCase();
  const key = Object.keys(baseByHazard).find((k) => hazardLower.includes(k.toLowerCase().split(' ')[0])) ?? 'Fluvial Flood';
  const base = baseByHazard[key];
  return { ...base, provider: dataset.provider, model: dataset.model, resolution: dataset.resolution };
}

const HAZARD_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  'Fluvial Flood': Droplets,
  'Coastal Flood': Droplets,
  'Heat Stress': Thermometer,
  'Drought': Wind,
  'Wildfire': Flame,
};

function MapClickHandler({
  onLocationSelect,
}: {
  onLocationSelect: (lat: number, lng: number) => void;
}) {
  useMapEvents({
    click: (e) => onLocationSelect(e.latlng.lat, e.latlng.lng),
  });
  return null;
}

function FlyToPoint({ lat, lng }: { lat: number; lng: number }) {
  const map = useMap();
  useEffect(() => {
    map.flyTo([lat, lng], 10);
  }, [map, lat, lng]);
  return null;
}

const SECTORS = ['Agriculture', 'Energy', 'Hospitality', 'Manufacturing', 'Real Estate', 'Logistics', 'Transportation', 'Other'];
const ASSET_TYPES = ['Solar Farm', 'Wind Farm', 'Warehouse', 'Citrus Orchards', 'Beachfront Resort', 'Office Building', 'Industrial Plant', 'Other'];

const defaultFormData: AssetData = {
  companyName: '',
  sector: 'Agriculture',
  location: '',
  assetType: 'Other',
  loanAmount: 0,
  currentEbitda: 0,
  currentDebt: 0,
};

export const ClimateLayersView: React.FC = () => {
  const config = useConfigStore((s) => s.config);
  const { addOrUpdateOperation } = useOperationsStore();
  const addToast = useToastStore((s) => s.addToast);
  const [selectedPoint, setSelectedPoint] = useState<{ lat: number; lng: number } | null>(null);
  const [isMapReady, setIsMapReady] = useState(false);
  const [evalPanelOpen, setEvalPanelOpen] = useState(false);
  const [formData, setFormData] = useState<AssetData>(defaultFormData);
  const [analysisResult, setAnalysisResult] = useState<RiskAnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [incorporated, setIncorporated] = useState(false);
  const [useProMap, setUseProMap] = useState(false);
  const instanceKey = useRef(`climate-map-${Date.now()}`).current;

  useEffect(() => {
    const t = setTimeout(() => setIsMapReady(true), 0);
    return () => clearTimeout(t);
  }, []);

  const handleLocationSelect = useCallback((lat: number, lng: number) => {
    const coords = `${lat.toFixed(4)}°, ${lng.toFixed(4)}°`;
    setSelectedPoint({ lat, lng });
    setFormData((prev) => ({ ...prev, location: coords }));
  }, []);

  const useMapCoordinates = useCallback(() => {
    if (!selectedPoint) return;
    const coords = `${selectedPoint.lat.toFixed(4)}°, ${selectedPoint.lng.toFixed(4)}°`;
    setFormData((prev) => ({ ...prev, location: coords }));
  }, [selectedPoint]);

  const runAnalysis = useCallback(async () => {
    const data: AssetData = { ...formData };
    if (!data.location && selectedPoint) {
      data.location = `${selectedPoint.lat.toFixed(4)}°, ${selectedPoint.lng.toFixed(4)}°`;
    }
    if (!data.companyName || !data.location || data.loanAmount <= 0) {
      addToast('Completa compañía, ubicación y monto del préstamo.', 'warning');
      return;
    }
    setIsAnalyzing(true);
    setAnalysisResult(null);
    try {
      const geoContext = selectedPoint
        ? ` Ubicación geográfica: lat ${selectedPoint.lat.toFixed(4)}, lng ${selectedPoint.lng.toFixed(4)}.`
        : '';
      const result = await analyzeRisk(data, {
        documentContext: geoContext ? `Coordenadas del mapa:${geoContext}` : undefined,
      });
      setAnalysisResult(result);
    } catch (e) {
      console.error('Analysis failed', e);
      addToast('Error en el análisis. Revisa la configuración (API Key).', 'error');
    } finally {
      setIsAnalyzing(false);
    }
  }, [formData, selectedPoint, addToast]);

  const incorporateToPipeline = useCallback(async () => {
    if (!analysisResult) return;
    const data: AssetData = {
      ...formData,
      location: formData.location || (selectedPoint ? `${selectedPoint.lat.toFixed(4)}°, ${selectedPoint.lng.toFixed(4)}°` : ''),
    };
    try {
      await addOrUpdateOperation(data, analysisResult);
      setIncorporated(true);
      addToast('Operación incorporada al pipeline.', 'success');
    } catch (e) {
      console.error('Failed to add operation', e);
      addToast('Error al incorporar al pipeline.', 'error');
    }
  }, [analysisResult, formData, selectedPoint, addOrUpdateOperation, addToast]);

  const activeScenarios = useMemo(() => {
    const s: string[] = [];
    if (config.scenarios.rcp45) s.push('RCP 4.5');
    if (config.scenarios.rcp85) s.push('RCP 8.5');
    if (config.scenarios.ssp245) s.push('SSP2-4.5');
    if (config.scenarios.ssp585) s.push('SSP5-8.5');
    if (config.scenarios.ssp119) s.push('SSP1-1.9');
    return s.length ? s : ['RCP 4.5'];
  }, [config.scenarios]);

  const activeHorizons = useMemo(() => {
    const h: string[] = [];
    if (config.timeHorizons.y2030) h.push('2030');
    if (config.timeHorizons.y2050) h.push('2050');
    if (config.timeHorizons.y2100) h.push('2100');
    return h.length ? h : ['2050'];
  }, [config.timeHorizons]);

  const metricsByHazard = useMemo(() => {
    if (!selectedPoint) return [];
    return config.datasets.map((ds) => ({
      dataset: ds,
      metrics: getMockMetricsForLocation(selectedPoint.lat, selectedPoint.lng, ds),
    }));
  }, [selectedPoint, config.datasets]);

  if (!isMapReady) {
    return (
      <div className="h-[500px] w-full rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-center bg-slate-50 dark:bg-slate-900">
        <span className="text-slate-500 dark:text-slate-400">Cargando mapa...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 fade-in">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
          <Layers className="w-6 h-6 text-cyan-500" />
          Climate Layers
        </h1>
        <p className="text-slate-600 dark:text-slate-400 mt-1 max-w-2xl">
          Herramienta de screening y diligencia: haz clic en el mapa para consultar métricas climáticas a nivel lat/lon.
          Usa los escenarios y horizontes configurados en Configuración → Climate Scenarios.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2">
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center flex-wrap gap-2">
              <h3 className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
                Mapa de consulta
              </h3>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setUseProMap(!useProMap)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                    useProMap
                      ? 'bg-cyan-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                  title="Mapa PRO: MapLibre + PostGIS para mallas de daño GRM"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  PRO
                </button>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Haz clic en el mapa para seleccionar coordenadas
                </span>
              </div>
            </div>
            <div className="h-[480px] w-full relative z-0">
              {useProMap ? (
                <div className="h-full w-full p-2">
                  <ClimateGridMapPro
                    selectedPoint={selectedPoint}
                    onLocationSelect={handleLocationSelect}
                    activeHazards={config.datasets.map((d) => d.hazardType)}
                    className="h-full"
                  />
                </div>
              ) : (
              <div key={instanceKey} className="h-full w-full">
                <MapContainer
                  center={selectedPoint ?? [40.4, -3.7]}
                  zoom={selectedPoint ? 8 : 4}
                  style={{ height: '100%', width: '100%' }}
                  scrollWheelZoom
                >
                  <MapResizeFix />
                  <TileLayer
                    attribution={MAP_CONFIG.tileAttribution}
                    url={MAP_CONFIG.tileUrl}
                    subdomains={MAP_CONFIG.tileSubdomains}
                  />
                  <MapClickHandler onLocationSelect={handleLocationSelect} />
                  {selectedPoint && <FlyToPoint lat={selectedPoint.lat} lng={selectedPoint.lng} />}
                  {selectedPoint && (
                    <CircleMarker
                      center={[selectedPoint.lat, selectedPoint.lng]}
                      radius={12}
                      pathOptions={{ color: '#06b6d4', fillColor: '#06b6d4', fillOpacity: 0.8, weight: 2 }}
                    >
                      <Popup>
                        <div className="text-sm">
                          <strong>Coordenadas seleccionadas</strong>
                          <p className="mt-1 font-mono text-xs">
                            {selectedPoint.lat.toFixed(5)}°, {selectedPoint.lng.toFixed(5)}°
                          </p>
                        </div>
                      </Popup>
                    </CircleMarker>
                  )}
                </MapContainer>
              </div>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700">
              <h3 className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                <Info className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
                Métricas por hazard
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Datos según Config → Datasets
              </p>
            </div>
            <div className="p-4 max-h-[420px] overflow-y-auto">
              {!selectedPoint ? (
                <div className="py-8 text-center text-slate-500 dark:text-slate-400 text-sm">
                  <MapPin className="w-10 h-10 mx-auto mb-2 opacity-50" />
                  Haz clic en el mapa para ver métricas
                </div>
              ) : (
                <>
                  <div className="mb-4 p-2 rounded-lg bg-slate-50 dark:bg-slate-800/50 font-mono text-xs text-slate-700 dark:text-slate-300">
                    {selectedPoint.lat.toFixed(5)}°, {selectedPoint.lng.toFixed(5)}°
                  </div>
                  <div className="space-y-4">
                    {metricsByHazard.map(({ dataset, metrics }) => {
                      const Icon = HAZARD_ICONS[dataset.hazardType] ?? AlertTriangle;
                      const isHigh = metrics.vulnerability >= 50 || metrics.probability >= 30;
                      return (
                        <div
                          key={dataset.id}
                          className={`p-4 rounded-lg border ${
                            isHigh
                              ? 'border-amber-200 dark:border-amber-800 bg-amber-50/50 dark:bg-amber-900/20'
                              : 'border-slate-200 dark:border-slate-700 bg-slate-50/30 dark:bg-slate-800/30'
                          }`}
                        >
                          <div className="flex items-center gap-2 mb-2">
                            <Icon className="w-4 h-4 text-slate-600 dark:text-slate-400" />
                            <span className="font-semibold text-slate-800 dark:text-slate-200 text-sm">
                              {dataset.hazardType}
                            </span>
                            {isHigh && (
                              <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                            )}
                          </div>
                          <div className="grid grid-cols-2 gap-2 text-xs">
                            <div>
                              <span className="text-slate-500 dark:text-slate-400">Vulnerabilidad</span>
                              <p className="font-mono font-medium text-slate-800 dark:text-slate-200">
                                {metrics.vulnerability}
                              </p>
                            </div>
                            <div>
                              <span className="text-slate-500 dark:text-slate-400">Probabilidad</span>
                              <p className="font-mono font-medium text-slate-800 dark:text-slate-200">
                                {metrics.probability}%
                              </p>
                            </div>
                            {metrics.exposure && (
                              <div className="col-span-2">
                                <span className="text-slate-500 dark:text-slate-400">Exposición</span>
                                <p className="font-mono font-medium text-slate-800 dark:text-slate-200">
                                  {metrics.exposure}
                                </p>
                              </div>
                            )}
                          </div>
                          <p className="text-[10px] text-slate-500 dark:text-slate-500 mt-2">
                            {dataset.provider} · {dataset.model} · {dataset.resolution}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700 p-4">
            <h4 className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase mb-2">
              Escenarios activos
            </h4>
            <div className="flex flex-wrap gap-2">
              {activeScenarios.map((s) => (
                <span
                  key={s}
                  className="px-2 py-0.5 rounded text-xs font-medium bg-cyan-100 dark:bg-cyan-900/40 text-cyan-800 dark:text-cyan-200"
                >
                  {s}
                </span>
              ))}
            </div>
            <h4 className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase mt-3 mb-2">
              Horizontes
            </h4>
            <div className="flex flex-wrap gap-2">
              {activeHorizons.map((h) => (
                <span
                  key={h}
                  className="px-2 py-0.5 rounded text-xs font-medium bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300"
                >
                  {h}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Panel Evaluar operación */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
        <button
          type="button"
          onClick={() => setEvalPanelOpen(!evalPanelOpen)}
          className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
        >
          <h3 className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
            <Building2 className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
            Evaluar operación
          </h3>
          {evalPanelOpen ? (
            <ChevronUp className="w-5 h-5 text-slate-500" />
          ) : (
            <ChevronDown className="w-5 h-5 text-slate-500" />
          )}
        </button>
        {evalPanelOpen && (
          <div className="px-6 pb-6 pt-2 border-t border-slate-100 dark:border-slate-700 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Compañía / Activo</label>
                <input
                  type="text"
                  value={formData.companyName}
                  onChange={(e) => setFormData((p) => ({ ...p, companyName: e.target.value }))}
                  placeholder="Ej: Agrícola del Sur"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Sector</label>
                <select
                  value={formData.sector}
                  onChange={(e) => setFormData((p) => ({ ...p, sector: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-sm"
                >
                  {SECTORS.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Ubicación</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={formData.location}
                    onChange={(e) => setFormData((p) => ({ ...p, location: e.target.value }))}
                    placeholder="Dirección o haz clic en el mapa para lat/lon"
                    className="flex-1 min-w-0 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-sm"
                  />
                  <button
                    type="button"
                    onClick={useMapCoordinates}
                    disabled={!selectedPoint}
                    title="Usar coordenadas del punto seleccionado en el mapa"
                    className="shrink-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed text-slate-700 dark:text-slate-300 text-sm font-medium transition-colors"
                  >
                    <MapPin className="w-4 h-4" />
                    <span className="hidden sm:inline">Usar mapa</span>
                  </button>
                </div>
                {selectedPoint && (
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Punto seleccionado: {selectedPoint.lat.toFixed(4)}°, {selectedPoint.lng.toFixed(4)}°
                  </p>
                )}
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Tipo de activo</label>
                <select
                  value={formData.assetType}
                  onChange={(e) => setFormData((p) => ({ ...p, assetType: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-sm"
                >
                  {ASSET_TYPES.map((a) => (
                    <option key={a} value={a}>{a}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Préstamo (M€)</label>
                <input
                  type="number"
                  min={0}
                  step={0.5}
                  value={formData.loanAmount || ''}
                  onChange={(e) => setFormData((p) => ({ ...p, loanAmount: parseFloat(e.target.value) || 0 }))}
                  placeholder="Ej: 5.0"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">EBITDA (M€)</label>
                <input
                  type="number"
                  min={0}
                  step={0.1}
                  value={formData.currentEbitda || ''}
                  onChange={(e) => setFormData((p) => ({ ...p, currentEbitda: parseFloat(e.target.value) || 0 }))}
                  placeholder="Ej: 2.0"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Deuda (M€)</label>
                <input
                  type="number"
                  min={0}
                  step={0.1}
                  value={formData.currentDebt || ''}
                  onChange={(e) => setFormData((p) => ({ ...p, currentDebt: parseFloat(e.target.value) || 0 }))}
                  placeholder="Ej: 5.0"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-sm"
                />
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={runAnalysis}
                disabled={isAnalyzing}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-700 disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm font-medium transition-colors"
              >
                <Play className="w-4 h-4" />
                {isAnalyzing ? 'Analizando...' : 'Ejecutar análisis'}
              </button>
              {analysisResult && (
                <button
                  type="button"
                  onClick={incorporateToPipeline}
                  disabled={incorporated}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border-2 border-emerald-600 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 disabled:opacity-60 disabled:cursor-not-allowed text-sm font-medium transition-colors"
                >
                  <PlusCircle className="w-4 h-4" />
                  {incorporated ? 'Incorporada al pipeline' : 'Incorporar al pipeline'}
                </button>
              )}
            </div>
            {analysisResult && (
              <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 p-4">
                <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2 mb-3">
                  <FileText className="w-4 h-4" />
                  Memo de operación
                </h4>
                <div className="space-y-3 text-sm">
                  <div className="flex items-center gap-2">
                    <span className="text-slate-500 dark:text-slate-400">Risk Lane:</span>
                    <span className={`font-semibold ${
                      analysisResult.riskLane === RiskLane.GREEN
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : analysisResult.riskLane === RiskLane.ORANGE
                        ? 'text-amber-600 dark:text-amber-400'
                        : 'text-red-600 dark:text-red-400'
                    }`}>
                      {analysisResult.riskLane}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 dark:text-slate-400">Amenaza climática:</span>
                    <p className="text-slate-800 dark:text-slate-200">{analysisResult.climateThreat}</p>
                  </div>
                  <div>
                    <span className="text-slate-500 dark:text-slate-400">Factores de vulnerabilidad:</span>
                    <p className="text-slate-800 dark:text-slate-200">{analysisResult.vulnerabilityFactor}</p>
                  </div>
                  {analysisResult.hazards && analysisResult.hazards.length > 0 && (
                    <div>
                      <span className="text-slate-500 dark:text-slate-400">Hazards principales:</span>
                      <ul className="mt-1 space-y-1">
                        {analysisResult.hazards.slice(0, 4).map((h, i) => (
                          <li key={i} className="text-slate-800 dark:text-slate-200">
                            {h.name} ({h.severity}) — {h.status}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {analysisResult.financialImpact && (
                    <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200 dark:border-slate-600">
                      <div>
                        <span className="text-slate-500 dark:text-slate-400">Caída revenue (estresado):</span>
                        <p className="font-mono text-slate-800 dark:text-slate-200">{analysisResult.financialImpact.stressedRevenueDropPercentage}%</p>
                      </div>
                      <div>
                        <span className="text-slate-500 dark:text-slate-400">EBITDA estresado:</span>
                        <p className="font-mono text-slate-800 dark:text-slate-200">{analysisResult.financialImpact.stressedEbitda?.toFixed(2)} M€</p>
                      </div>
                      <div>
                        <span className="text-slate-500 dark:text-slate-400">Apalancamiento inicial:</span>
                        <p className="font-mono text-slate-800 dark:text-slate-200">{analysisResult.financialImpact.initialLeverage?.toFixed(2)}x</p>
                      </div>
                      <div>
                        <span className="text-slate-500 dark:text-slate-400">Apalancamiento estresado:</span>
                        <p className="font-mono text-slate-800 dark:text-slate-200">{analysisResult.financialImpact.stressedLeverage?.toFixed(2)}x</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
