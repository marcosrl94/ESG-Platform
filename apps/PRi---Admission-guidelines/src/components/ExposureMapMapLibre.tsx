/**
 * Mapa de exposición geográfica con MapLibre GL.
 * Evita los problemas de renderizado de Leaflet en contenedores dinámicos.
 */
import React, { useRef, useEffect, useState } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import type { Operation } from '../domain/types';
import { MAP_CONFIG } from '../config/mapConfig';
import { getOperationCoordinates } from '../utils/exposureMetrics';
import {
  computeExposureMetrics,
  type ExposureMetricKey,
} from '../utils/exposureMetrics';
import { MapPin, TrendingDown } from 'lucide-react';

const CARTO_TILES = [
  'https://a.basemaps.cartocdn.com/rastertiles/voyager_labels_under/{z}/{x}/{y}.png',
  'https://b.basemaps.cartocdn.com/rastertiles/voyager_labels_under/{z}/{x}/{y}.png',
  'https://c.basemaps.cartocdn.com/rastertiles/voyager_labels_under/{z}/{x}/{y}.png',
];

const METRIC_LABELS: Record<ExposureMetricKey, string> = {
  pdTtc: 'PD TTC (bps)',
  ead: 'EAD (M€)',
  aal: 'AAL (M€)',
  ebitdaImpact: 'EBITDA Impact (M€)',
  opexImpact: 'OPEX Impact (M€)',
  capexImpact: 'CAPEX Impact (M€)',
};

interface ExposureMapMapLibreProps {
  operations: Operation[];
  metricFilter?: ExposureMetricKey;
  onNavigateToPortfolio?: () => void;
}

export const ExposureMapMapLibre: React.FC<ExposureMapMapLibreProps> = ({
  operations,
  metricFilter = 'ead',
  onNavigateToPortfolio,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<maplibregl.Marker[]>([]);
  const popupRef = useRef<maplibregl.Popup | null>(null);
  const [isReady, setIsReady] = useState(false);

  const opsWithCoords = operations.filter((op) => getOperationCoordinates(op) !== null);
  const maxMetric = opsWithCoords.reduce((max, op) => {
    const v = computeExposureMetrics(op)[metricFilter];
    return v > max ? v : max;
  }, 0) || 1;

  useEffect(() => {
    if (!containerRef.current) return;

    const center: [number, number] = opsWithCoords.length
      ? (() => {
          const coords = opsWithCoords.map((o) => getOperationCoordinates(o)!);
          const avgLat = coords.reduce((a, c) => a + c.lat, 0) / coords.length;
          const avgLng = coords.reduce((a, c) => a + c.lng, 0) / coords.length;
          return [avgLng, avgLat];
        })()
      : [MAP_CONFIG.defaultCenter[1], MAP_CONFIG.defaultCenter[0]];

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: {
        version: 8,
        sources: {
          carto: {
            type: 'raster',
            tiles: CARTO_TILES,
            tileSize: 256,
            attribution: MAP_CONFIG.tileAttribution,
          },
        },
        layers: [
          {
            id: 'carto-base',
            type: 'raster',
            source: 'carto',
            minzoom: 0,
            maxzoom: 22,
          },
        ],
      },
      center,
      zoom: opsWithCoords.length ? 4 : 2,
    });

    map.addControl(new maplibregl.NavigationControl(), 'top-right');
    map.addControl(new maplibregl.ScaleControl(), 'bottom-left');
    map.on('load', () => setIsReady(true));
    mapRef.current = map;

    return () => {
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
      if (popupRef.current) popupRef.current.remove();
      popupRef.current = null;
      map.remove();
      mapRef.current = null;
      setIsReady(false);
    };
  }, [opsWithCoords.length]);

  useEffect(() => {
    if (!mapRef.current || !isReady) return;

    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    opsWithCoords.forEach((op) => {
      const coords = getOperationCoordinates(op)!;
      const metrics = computeExposureMetrics(op);
      const value = metrics[metricFilter];
      const intensity = maxMetric > 0 ? value / maxMetric : 0;
      const size = 10 + intensity * 14;
      const hue = metricFilter === 'pdTtc' || metricFilter === 'ebitdaImpact' || metricFilter === 'aal' ? 0 : 210;
      const sat = 70;
      const light = 70 - intensity * 25;
      const color = `hsl(${hue}, ${sat}%, ${light}%)`;

      const el = document.createElement('div');
      el.style.width = `${size}px`;
      el.style.height = `${size}px`;
      el.style.borderRadius = '50%';
      el.style.backgroundColor = color;
      el.style.border = '2px solid white';
      el.style.boxShadow = '0 1px 4px rgba(0,0,0,0.3)';
      el.style.cursor = 'pointer';

      const marker = new maplibregl.Marker({ element: el })
        .setLngLat([coords.lng, coords.lat])
        .addTo(mapRef.current!);

      const popupContent = `
        <div class="p-2 min-w-[200px]" style="font-family:Inter,sans-serif;">
          <div class="font-bold text-slate-800 mb-1 text-sm">${op.assetName}</div>
          <div class="text-xs text-slate-500 mb-2">${op.clientName} · ${op.location}</div>
          <div class="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
            <span class="text-slate-500">EAD:</span>
            <span class="font-medium">${metrics.ead.toFixed(1)} M€</span>
            <span class="text-slate-500">PD TTC:</span>
            <span class="font-medium">${metrics.pdTtc} bps</span>
            <span class="text-slate-500">EBITDA Impact:</span>
            <span class="font-medium">${metrics.ebitdaImpact.toFixed(2)} M€</span>
            <span class="text-slate-500">AAL:</span>
            <span class="font-medium">${metrics.aal.toFixed(2)} M€</span>
          </div>
        </div>
      `;

      el.addEventListener('click', () => {
        if (popupRef.current) popupRef.current.remove();
        popupRef.current = new maplibregl.Popup({ offset: 15, closeButton: true })
          .setLngLat([coords.lng, coords.lat])
          .setHTML(popupContent)
          .addTo(mapRef.current!);
      });

      markersRef.current.push(marker);
    });
  }, [opsWithCoords, metricFilter, maxMetric, isReady]);

  return (
    <div className="space-y-4">
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center">
          <h3 className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
            <MapPin className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
            Exposición geográfica
          </h3>
          <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
            <TrendingDown className="w-4 h-4" />
            <span>Color / tamaño por {METRIC_LABELS[metricFilter]}</span>
          </div>
        </div>
        <div className="h-[380px] w-full relative">
          <div ref={containerRef} className="w-full h-full" />
          {!isReady && (
            <div className="absolute inset-0 flex items-center justify-center bg-slate-50 dark:bg-slate-900/90">
              <span className="text-slate-500 dark:text-slate-400 text-sm">Cargando mapa...</span>
            </div>
          )}
          {isReady && opsWithCoords.length === 0 && (
            <div className="absolute inset-0 flex items-center justify-center bg-slate-100/80 dark:bg-slate-900/80 backdrop-blur-[1px]">
              <div className="text-center px-4">
                <MapPin className="w-10 h-10 mx-auto text-slate-400 dark:text-slate-500 mb-2" />
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Sin activos con coordenadas</p>
                <p className="text-xs text-slate-500 dark:text-slate-500 mt-1">Añade ubicaciones en las operaciones para ver el mapa</p>
              </div>
            </div>
          )}
        </div>
        <div className="px-6 py-3 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-700 flex justify-between items-center text-xs text-slate-500 dark:text-slate-400">
          <span>{opsWithCoords.length} activos con coordenadas</span>
          {onNavigateToPortfolio && (
            <button
              onClick={onNavigateToPortfolio}
              className="text-cyan-600 dark:text-cyan-400 hover:underline font-medium"
            >
              Ver portfolio completo →
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
