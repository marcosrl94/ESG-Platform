import { AssetData, ScenarioPreset } from './types';

export const SCENARIO_PRESETS: ScenarioPreset[] = [
  {
    id: 'agri-drought',
    label: 'Citrus Farm (Seville) - Drought Risk',
    data: {
      companyName: 'Agrícola del Sur S.L.',
      sector: 'Agriculture',
      location: 'Seville, Spain',
      assetType: 'Citrus Orchards (Irrigated)',
      loanAmount: 5.0,
      currentEbitda: 2.0,
      currentDebt: 5.0
    }
  },
  {
    id: 'hotel-coastal',
    label: 'Resort (Maldives) - Sea Level Rise',
    data: {
      companyName: 'Blue Horizon Resorts',
      sector: 'Hospitality',
      location: 'Malé Atoll, Maldives',
      assetType: 'Beachfront Resort',
      loanAmount: 12.0,
      currentEbitda: 3.5,
      currentDebt: 10.0
    }
  },
  {
    id: 'logistics-flood',
    label: 'Logistics Hub (Germany) - Flood Risk',
    data: {
      companyName: 'Rhine Logistics GmbH',
      sector: 'Transportation',
      location: 'Cologne, Germany',
      assetType: 'Warehouse & Distribution Center',
      loanAmount: 8.5,
      currentEbitda: 1.8,
      currentDebt: 4.0
    }
  }
];
