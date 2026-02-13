import React from 'react';
import type { Operation } from '../domain/types';
import type { ExposureMetricKey } from '../utils/exposureMetrics';
import { ExposureMapMapLibre } from './ExposureMapMapLibre';

interface DashboardExposureMapProps {
  operations: Operation[];
  metricFilter?: ExposureMetricKey;
  onNavigateToPortfolio?: () => void;
}

export const DashboardExposureMap: React.FC<DashboardExposureMapProps> = (props) => (
  <ExposureMapMapLibre {...props} />
);
