import { create } from 'zustand';
import type { SystemConfig, DatasetConfig, DataSourceType } from '../domain/types';

const DEFAULT_CONFIG: SystemConfig = {
  dataSource: {
    type: 'api',
    connected: true,
    endpoint: undefined,
  },
  scenarios: {
    rcp26: false,
    rcp45: true,
    rcp85: true,
    ssp119: false,
    ssp245: true,
    ssp585: true,
  },
  timeHorizons: {
    y2030: true,
    y2050: true,
    y2100: false,
  },
  thresholds: {
    materiality: 5.0,
    highRiskLtv: 75.0,
  },
  datasets: [
    { id: '1', hazardType: 'Fluvial Flood', provider: 'WRI Aqueduct', model: 'HydroBasins v4', resolution: '90m', returnPeriods: ['100yr', '500yr'] },
    { id: '2', hazardType: 'Coastal Flood', provider: 'JRC LISCOAST', model: 'CMIP6 High Res', resolution: '1km', returnPeriods: ['100yr'] },
    { id: '3', hazardType: 'Heat Stress', provider: 'Copernicus (C3S)', model: 'ERA5-Land', resolution: '9km', returnPeriods: ['Annual'] },
    { id: '4', hazardType: 'Drought', provider: 'SPEI Global', model: 'CMIP6 Ensemble', resolution: '50km', returnPeriods: ['10yr', '50yr'] },
    { id: '5', hazardType: 'Wildfire', provider: 'NASA FIRMS', model: 'Fire Weather Index', resolution: '1km', returnPeriods: ['Annual'] },
  ],
};

interface ConfigState {
  config: SystemConfig;
  setConfig: (config: SystemConfig | ((prev: SystemConfig) => SystemConfig)) => void;
  updateDataset: (id: string, field: keyof DatasetConfig, value: string) => void;
  setDataSource: (type: DataSourceType, connected: boolean, endpoint?: string) => void;
}

export const useConfigStore = create<ConfigState>((set, get) => ({
  config: DEFAULT_CONFIG,

  setConfig: (config) =>
    set({
      config: typeof config === 'function' ? config(get().config) : config,
    }),

  updateDataset: (id, field, value) =>
    set({
      config: {
        ...get().config,
        datasets: get().config.datasets.map((d) =>
          d.id === id ? { ...d, [field]: value } : d
        ),
      },
    }),

  setDataSource: (type, connected, endpoint) =>
    set({
      config: {
        ...get().config,
        dataSource: { type, connected, endpoint },
      },
    }),
}));
