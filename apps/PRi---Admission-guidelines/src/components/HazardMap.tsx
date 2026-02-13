import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup,
  Circle,
  GeoJSON,
  LayersControl,
  LayerGroup,
} from 'react-leaflet';
import type { GeoJsonObject } from 'geojson';
import { MAP_CONFIG } from '../config/mapConfig';
import { MapResizeFix } from './MapResizeFix';
import { HazardDetail } from '../domain/types';
import { getSampleHazardLayers } from '../data/geojson/sampleHazardLayers';

export interface GeoJsonLayerConfig {
  id: string;
  name: string;
  data: GeoJsonObject;
  color: string;
}

interface HazardMapProps {
  lat: number;
  lng: number;
  hazards: HazardDetail[];
  /** Optional real GeoJSON layers (flood zones, drought areas, etc.) */
  geoJsonLayers?: GeoJsonLayerConfig[];
  /** Show sample layers for demo (default: true when no geoJsonLayers provided) */
  useSampleLayers?: boolean;
}

export const HazardMap: React.FC<HazardMapProps> = ({
  lat,
  lng,
  hazards,
  geoJsonLayers,
  useSampleLayers = true,
}) => {
  const [isMapReady, setIsMapReady] = useState(false);
  const instanceKey = useRef(`map-${Date.now()}-${Math.random().toString(36).slice(2)}`).current;

  useEffect(() => {
    const t = setTimeout(() => setIsMapReady(true), 0);
    return () => clearTimeout(t);
  }, []);

  const activeHazards = hazards.filter((h) => h.status === 'In-Scope');

  const layers = useMemo(() => {
    if (geoJsonLayers && geoJsonLayers.length > 0) return geoJsonLayers;
    if (useSampleLayers) return getSampleHazardLayers(lat, lng);
    return [];
  }, [geoJsonLayers, useSampleLayers, lat, lng]);

  const getHazardColor = (name: string, _severity: string) => {
    if (name.includes('Flood')) return '#3b82f6';
    if (name.includes('Drought') || name.includes('Heat')) return '#ef4444';
    if (name.includes('Wildfire')) return '#f97316';
    if (name.includes('Sea')) return '#06b6d4';
    return '#a855f7';
  };

  const getRadius = (index: number) => 8000 + index * 4000;

  if (!isMapReady) {
    return (
      <div className="h-[400px] w-full rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 flex items-center justify-center bg-slate-50 dark:bg-slate-900">
        <span className="text-slate-500 dark:text-slate-400 text-sm">Cargando mapa...</span>
      </div>
    );
  }

  return (
    <div className="h-[400px] w-full rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 z-0 relative">
      <div key={instanceKey} className="h-full w-full">
        <MapContainer
          key={`${instanceKey}-${lat}-${lng}`}
          center={[lat, lng]}
        zoom={10}
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom
      >
        <MapResizeFix />
        <TileLayer
          attribution={MAP_CONFIG.tileAttribution}
          url={MAP_CONFIG.tileUrl}
          subdomains={MAP_CONFIG.tileSubdomains}
        />

        {/* GeoJSON hazard layers - Leaflet's native layer control appears top-right */}
        <LayersControl position="topright">
          {layers.map((layer) => (
            <LayersControl.Overlay key={layer.id} name={layer.name} checked>
              <LayerGroup>
                <GeoJSON
                  data={layer.data}
                  style={{
                    color: layer.color,
                    weight: 2,
                    fillColor: layer.color,
                    fillOpacity: 0.2,
                  }}
                  onEachFeature={(feature, layerInstance) => {
                    const props = feature.properties as Record<string, string>;
                    if (props?.name) {
                      layerInstance.bindPopup(`<strong>${props.name}</strong>`);
                    }
                  }}
                />
              </LayerGroup>
            </LayersControl.Overlay>
          ))}
        </LayersControl>

        {/* Asset location marker */}
        <CircleMarker
          center={[lat, lng]}
          radius={8}
          pathOptions={{ color: 'black', fillColor: 'black', fillOpacity: 1 }}
        >
          <Popup>
            <strong>Asset Location</strong>
          </Popup>
        </CircleMarker>

        {/* Hazard circles (legacy/simple visualization) */}
        {activeHazards.map((hazard, idx) => (
          <Circle
            key={idx}
            center={[lat, lng]}
            radius={getRadius(idx)}
            pathOptions={{
              color: getHazardColor(hazard.name, hazard.severity),
              fillColor: getHazardColor(hazard.name, hazard.severity),
              fillOpacity: 0.2,
              weight: 1,
            }}
          >
            <Popup>
              <div className="text-sm">
                <strong className="block mb-1">{hazard.name}</strong>
                <span className="text-xs text-slate-500">{hazard.severity} Severity</span>
                <p className="mt-1 text-xs">{hazard.justification}</p>
              </div>
            </Popup>
          </Circle>
        ))}
      </MapContainer>
      </div>

      {/* Legend */}
      <div className="absolute bottom-4 right-4 bg-white/90 dark:bg-slate-900/90 backdrop-blur p-3 rounded-lg shadow-lg text-xs z-[400] border border-slate-200 dark:border-slate-700 max-w-[180px]">
        <h4 className="font-bold mb-2 text-slate-700 dark:text-slate-200">Active Hazards</h4>
        {activeHazards.length > 0 && (
          <>
            {activeHazards.map((h, i) => (
              <div key={i} className="flex items-center gap-2 mb-1">
                <span
                  className="w-3 h-3 rounded-full shrink-0"
                  style={{ backgroundColor: getHazardColor(h.name, h.severity) }}
                />
                <span className="font-medium text-slate-700 dark:text-slate-200 truncate">{h.name}</span>
              </div>
            ))}
          </>
        )}
        {activeHazards.length === 0 && (
          <span className="text-slate-500 dark:text-slate-400">No active hazards mapped</span>
        )}
      </div>
    </div>
  );
};
