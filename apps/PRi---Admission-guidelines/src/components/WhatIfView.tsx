import React from 'react';
import { useAppStore, type WhatIfSubViewId } from '../store/useAppStore';
import { ClimateLayersView } from './ClimateLayersView';

export const WhatIfView: React.FC = () => {
  const whatIfSubView = useAppStore((s) => s.whatIfSubView);

  switch (whatIfSubView) {
    case 'climate-layers':
      return <ClimateLayersView />;
    default:
      return <ClimateLayersView />;
  }
};
