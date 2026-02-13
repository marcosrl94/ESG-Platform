import type { RiskAnalysisResult } from '../../domain/types';

export interface StressInputs {
  /** Revenue shock % (corporate) or asset value haircut % (real estate) */
  stressedShockPercent: number;
  /** Recovery efficiency 0-1 (e.g. 0.8 = 80%) */
  recoveryFactor: number;
}

export interface StressOutputs {
  baseEbitda: number;
  baseLeverage: number;
  constantDebt: number;
  impliedAssetValue: number;
  baseLtv: number;
  /** Current scenario stressed shock % */
  currentStressedShock: number;
  activeStressedEbitda: number;
  activeStressedLeverage: number;
  activeStressedAssetValue: number;
  activeStressedLtv: number;
  activeAdaptedShock: number;
  activeAdaptedEbitda: number;
  activeAdaptedLeverage: number;
  activeAdaptedAssetValue: number;
  activeAdaptedLtv: number;
}

export interface ChartDataPoint {
  name: string;
  value: number;
  fill: string;
}

/**
 * Pure function: Compute base metrics from AI analysis result.
 */
export function getBaseMetrics(financialImpact: RiskAnalysisResult['financialImpact']) {
  const baseEbitda =
    financialImpact.stressedEbitda / (1 - financialImpact.stressedRevenueDropPercentage / 100);
  const baseLeverage = financialImpact.initialLeverage;
  const constantDebt = baseEbitda * baseLeverage;
  const baseLtv = financialImpact.initialLtv ?? 0;
  const impliedAssetValue = baseLtv > 0 ? constantDebt / baseLtv : 0;

  return { baseEbitda, baseLeverage, constantDebt, baseLtv, impliedAssetValue };
}

/**
 * Pure function: Compute stressed and adapted outputs given shock and recovery.
 */
export function computeStressOutputs(
  financialImpact: RiskAnalysisResult['financialImpact'],
  inputs: StressInputs,
  isRealEstate: boolean
): StressOutputs {
  const { baseEbitda, baseLeverage, constantDebt, baseLtv, impliedAssetValue } =
    getBaseMetrics(financialImpact);

  const { stressedShockPercent, recoveryFactor } = inputs;

  // Stressed outputs
  const activeStressedEbitda = baseEbitda * (1 - (isRealEstate ? 0 : stressedShockPercent / 100));
  const activeStressedLeverage = constantDebt / activeStressedEbitda;
  const activeStressedAssetValue =
    impliedAssetValue * (1 - (isRealEstate ? stressedShockPercent / 100 : 0));
  const activeStressedLtv =
    activeStressedAssetValue > 0 ? constantDebt / activeStressedAssetValue : 0;

  // Adapted outputs
  const activeAdaptedShock = stressedShockPercent * (1 - recoveryFactor);
  const activeAdaptedEbitda = baseEbitda * (1 - (isRealEstate ? 0 : activeAdaptedShock / 100));
  const activeAdaptedLeverage = constantDebt / activeAdaptedEbitda;
  const activeAdaptedAssetValue =
    impliedAssetValue * (1 - (isRealEstate ? activeAdaptedShock / 100 : 0));
  const activeAdaptedLtv =
    activeAdaptedAssetValue > 0 ? constantDebt / activeAdaptedAssetValue : 0;

  return {
    baseEbitda,
    baseLeverage,
    constantDebt,
    impliedAssetValue,
    baseLtv,
    currentStressedShock: stressedShockPercent,
    activeStressedEbitda,
    activeStressedLeverage,
    activeStressedAssetValue,
    activeStressedLtv,
    activeAdaptedShock,
    activeAdaptedEbitda,
    activeAdaptedLeverage,
    activeAdaptedAssetValue,
    activeAdaptedLtv,
  };
}

/**
 * Build chart data for EBITDA/Asset Value and Leverage/LTV.
 */
export function buildChartData(
  outputs: StressOutputs,
  isRealEstate: boolean
): { chartData1: ChartDataPoint[]; chartData2: ChartDataPoint[] } {
  const chartData1: ChartDataPoint[] = [
    {
      name: 'Current',
      value: isRealEstate ? outputs.impliedAssetValue : outputs.baseEbitda,
      fill: '#94a3b8',
    },
    {
      name: 'Stressed',
      value: isRealEstate ? outputs.activeStressedAssetValue : outputs.activeStressedEbitda,
      fill: '#ef4444',
    },
    {
      name: 'Adapted',
      value: isRealEstate ? outputs.activeAdaptedAssetValue : outputs.activeAdaptedEbitda,
      fill: '#22c55e',
    },
  ];

  const chartData2: ChartDataPoint[] = [
    { name: 'Current', value: isRealEstate ? outputs.baseLtv : outputs.baseLeverage, fill: '#94a3b8' },
    { name: 'Stressed', value: isRealEstate ? outputs.activeStressedLtv : outputs.activeStressedLeverage, fill: '#f97316' },
    { name: 'Adapted', value: isRealEstate ? outputs.activeAdaptedLtv : outputs.activeAdaptedLeverage, fill: '#3b82f6' },
  ];

  return { chartData1, chartData2 };
}

/**
 * Compute severity multiplier from scenario name (e.g. RCP 8.5 -> 1.0, others -> 0.7).
 */
export function getSeverityMultiplier(scenarioName: string): number {
  return scenarioName.includes('8.5') || scenarioName.includes('High') ? 1.0 : 0.7;
}
