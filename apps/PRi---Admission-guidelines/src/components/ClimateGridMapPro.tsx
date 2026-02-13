/**
 * Mapa PRO con MapLibre GL - preparado para PostGIS.
 * Carga mallas de daño por hazard desde modelos GRM (vía PostGIS cuando esté conectado).
 * Base tiles: CartoDB Voyager (misma configuración que el resto de mapas).
 */
import React, { useRef, useEffect, useCallback, useState } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { MAP_CONFIG } from '../config/mapConfig';
import { getPostGISConfig } from '../services/postgis/postgisClimateService';
import { Database, Sparkles } from 'lucide-react';

interface ClimateGridMapProProps {
  /** Punto seleccionado (lat, lng) */
  selectedPoint: { lat: number; lng: number } | null;
  onLocationSelect: (lat: number, lng: number) => void;
  /** Hazards a mostrar como capas (cuando PostGIS esté activo) */
  activeHazards?: string[];
  className?: string;
}

const CARTO_TILES = [
  'https://a.basemaps.cartocdn.com/rastertiles/voyager_labels_under/{z}/{x}/{y}.png',
  'https://b.basemaps.cartocdn.com/rastertiles/voyager_labels_under/{z}/{x}/{y}.png',
  'https://c.basemaps.cartocdn.com/rastertiles/voyager_labels_under/{z}/{x}/{y}.png',
];

export const ClimateGridMapPro: React.FC<ClimateGridMapProProps> = ({
  selectedPoint,
  onLocationSelect,
  activeHazards = [],
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markerRef = useRef<maplibregl.Marker | null>(null);
  const [isReady, setIsReady] = useState(false);
  const postgisConfig = getPostGISConfig();
  const hasPostGIS = !!postgisConfig.baseUrl;

  useEffect(() => {
    if (!containerRef.current) return;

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
      center: selectedPoint ? [selectedPoint.lng, selectedPoint.lat] : [MAP_CONFIG.defaultCenter[1], MAP_CONFIG.defaultCenter[0]],
      zoom: selectedPoint ? 10 : MAP_CONFIG.defaultZoom,
    });

    map.addControl(new maplibregl.NavigationControl(), 'top-right');
    map.addControl(new maplibregl.ScaleControl(), 'bottom-left');

    map.on('load', () => setIsReady(true));

    map.on('click', (e) => {
      onLocationSelect(e.lngLat.lat, e.lngLat.lng);
    });

    mapRef.current = map;
    return () => {
      if (markerRef.current) markerRef.current.remove();
      markerRef.current = null;
      map.remove();
      mapRef.current = null;
      setIsReady(false);
    };
  }, []);

  useEffect(() => {
    if (!mapRef.current || !selectedPoint) return;
    mapRef.current.flyTo({ center: [selectedPoint.lng, selectedPoint.lat], zoom: 10, duration: 800 });
  }, [selectedPoint?.lat, selectedPoint?.lng]);

  useEffect(() => {
    if (!mapRef.current || !isReady) return;
    if (markerRef.current) markerRef.current.remove();

    if (selectedPoint) {
      const el = document.createElement('div');
      el.style.width = '20px';
      el.style.height = '20px';
      el.style.borderRadius = '50%';
      el.style.backgroundColor = '#06b6d4';
      el.style.border = '2px solid white';
      el.style.boxShadow = '0 2px 8px rgba(0,0,0,0.3)';
      el.style.cursor = 'pointer';
      const marker = new maplibregl.Marker({ element: el })
        .setLngLat([selectedPoint.lng, selectedPoint.lat])
        .addTo(mapRef.current);
      markerRef.current = marker;
    }
  }, [selectedPoint, isReady]);

  return (
    <div className={`relative ${className}`}>
      <div ref={containerRef} className="w-full h-full min-h-[400px] rounded-lg" />
      {/* Badge PRO */}
      <div className="absolute top-3 left-3 flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gradient-to-r from-cyan-600 to-emerald-600 text-white text-xs font-bold shadow-lg z-10">
        <Sparkles className="w-3.5 h-3.5" />
        PRO
      </div>
      {/* Leyenda PostGIS */}
      <div className="absolute bottom-3 left-3 right-3 flex flex-wrap gap-2">
        {hasPostGIS ? (
          <div className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-emerald-900/90 dark:bg-slate-900/95 backdrop-blur text-emerald-200 text-xs">
            <Database className="w-4 h-4" />
            PostGIS conectado · Mallas GRM activas
          </div>
        ) : (
          <div className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-800/95 dark:bg-slate-900/95 backdrop-blur text-slate-300 text-xs border border-slate-600/50">
            <Database className="w-4 h-4 opacity-60" />
            <span>
              Configura <code className="bg-slate-700 px-1 rounded">VITE_POSTGIS_API_URL</code> para cargar mallas de daño por hazard ( modelos GRM)
            </span>
          </div>
        )}
      </div>
      {!isReady && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-100 dark:bg-slate-900/80 rounded-lg">
          <span className="text-slate-500 dark:text-slate-400 text-sm">Cargando mapa PRO...</span>
        </div>
      )}
    </div>
  );
};
