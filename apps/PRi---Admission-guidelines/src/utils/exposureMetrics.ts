import type { Operation, RiskAnalysisResult, AssetData, TransmissionChannel } from '../domain/types';

export type ExposureMetricKey = 'pdTtc' | 'ead' | 'aal' | 'ebitdaImpact' | 'opexImpact' | 'capexImpact';

export interface AalByHazard {
  hazard: string;
  aal: number; // M€
  mechanismSummary?: string;
}

export interface ExposureMetricsFromAnalysis {
  isCompany: boolean;
  pdTtc: number;
  ead: number;
  ebitdaImpact: number;
  opexImpact: number;
  capexImpact: number;
  /** AAL total (M€) - for company: derived from EBITDA drop; for asset: from property value drop */
  aalTotal: number;
  /** AAL per hazard (M€) - only meaningful for asset-level */
  aalByHazard: AalByHazard[];
}

export interface ExposureMetrics {
  pdTtc: number;      // bps (unmitigated)
  ead: number;        // M€
  aal: number;        // M€ - avg annual loss estimate (unmitigated)
  ebitdaImpact: number;  // M€ drop (unmitigated)
  opexImpact: number;   // M€ - derived from transmission channels
  capexImpact: number;  // M€ - adaptation capex or value haircut
  /** Mitigated scenario (post-adaptation) - null if no adaptation applied */
  mitigated?: {
    pdTtc: number;
    ebitdaImpact: number;
    aal: number;
  };
}

/** Shadow PD increase mapping to bps (baseline ~50 bps) */
const PD_MAP: Record<string, number> = {
  Low: 70,
  Medium: 100,
  High: 150,
  Stable: 50,
};

export function computeExposureMetrics(op: Operation): ExposureMetrics {
  const ead = op.amount;
  const data = op.data;
  const analysis = op.analysis;
  const fin = analysis?.financialImpact;

  const basePd = 50;
  const pdTtc = fin ? (PD_MAP[fin.shadowPdIncrease] ?? basePd + 30) : basePd;

  let ebitdaImpact = 0;
  let aal = 0;
  let opexImpact = 0;
  let capexImpact = 0;

  if (fin && data) {
    const ebitdaDrop = data.currentEbitda - fin.stressedEbitda;
    ebitdaImpact = Math.max(0, ebitdaDrop);
    aal = ebitdaDrop > 0 ? ebitdaDrop * 0.4 : 0; // simplified AAL ~40% of EBITDA drop
    // Parse transmission channels for OPEX (e.g. "-5% Opex Margin")
    for (const tc of fin.transmissionChannels || []) {
      const m = tc.financialImpact.match(/(\d+(?:\.\d+)?)%\s*(?:Opex|OPEX|O&M)/i);
      if (m) opexImpact += (data.currentEbitda * parseFloat(m[1]) / 100);
    }
    if (fin.stressedAssetValueDrop && data.propertyValue) {
      capexImpact = data.propertyValue * (fin.stressedAssetValueDrop / 100);
    } else {
      const adaptCost = analysis?.taxonomyAssessment?.adaptationSolutions?.estimatedCost;
      capexImpact = adaptCost ?? 0;
    }
  }

  let mitigated: { pdTtc: number; ebitdaImpact: number; aal: number } | undefined;
  if (fin && data) {
    const ebitdaDropMitigated = data.currentEbitda - fin.postAdaptationEbitda;
    mitigated = {
      pdTtc: PD_MAP[fin.postAdaptationShadowPd] ?? basePd,
      ebitdaImpact: Math.max(0, ebitdaDropMitigated),
      aal: ebitdaDropMitigated > 0 ? ebitdaDropMitigated * 0.25 : 0,
    };
  }

  return { pdTtc, ead, aal, ebitdaImpact, opexImpact, capexImpact, mitigated };
}

export function getOperationCoordinates(op: Operation): { lat: number; lng: number } | null {
  if (op.analysis?.geoCoordinates) return op.analysis.geoCoordinates;
  if (op.geoCoordinates) return op.geoCoordinates;
  return null;
}

/** Derives AAL per hazard from transmission channels. Uses revenue/propertyValue as base. */
function deriveAalByHazard(
  channels: TransmissionChannel[],
  baseValue: number,
  isRealEstate: boolean
): AalByHazard[] {
  const byHazard = new Map<string, { pct: number; mechanisms: string[] }>();

  for (const tc of channels) {
    const mRev = tc.financialImpact.match(/(\d+(?:\.\d+)?)%\s*(?:Revenue|Yield|Crop|Output)/i);
    const mOpex = tc.financialImpact.match(/(\d+(?:\.\d+)?)%\s*(?:Opex|OPEX|O&M|Margin)/i);
    const mVal = tc.financialImpact.match(/(\d+(?:\.\d+)?)%\s*(?:Value|Asset|Property|LTV)/i);
    const pct = mRev?.[1] ? parseFloat(mRev[1]) : mOpex?.[1] ? parseFloat(mOpex[1]) : mVal?.[1] ? parseFloat(mVal[1]) : 0;

    if (pct <= 0) continue;

    const existing = byHazard.get(tc.hazard) || { pct: 0, mechanisms: [] };
    existing.pct += pct;
    existing.mechanisms.push(tc.mechanism);
    byHazard.set(tc.hazard, existing);
  }

  return Array.from(byHazard.entries()).map(([hazard, { pct, mechanisms }]) => ({
    hazard,
    aal: baseValue * (pct / 100) * (isRealEstate ? 0.15 : 0.25), // Simplified annual expectation factor
    mechanismSummary: mechanisms[0],
  }));
}

/**
 * Computes exposure metrics from RiskAnalysisResult + optional AssetData.
 * - Company (corporate loan): OPEX, CAPEX, EBITDA impact
 * - Asset (real estate): AAL per hazard
 */
export function computeExposureMetricsFromAnalysis(
  analysis: RiskAnalysisResult,
  assetData?: AssetData | null
): ExposureMetricsFromAnalysis {
  const fin = analysis.financialImpact;
  const isRealEstate = fin.initialLtv !== undefined;
  const data = assetData ?? null;

  const basePd = 50;
  const PD_MAP: Record<string, number> = { Low: 70, Medium: 100, High: 150, Stable: 50 };
  const pdTtc = PD_MAP[fin.shadowPdIncrease] ?? basePd + 30;

  const ead = data?.loanAmount ?? 0;
  const currentEbitda = data?.currentEbitda ?? fin.stressedEbitda / (1 - fin.stressedRevenueDropPercentage / 100);
  const propertyValue = data?.propertyValue ?? 0;

  let ebitdaImpact = 0;
  let opexImpact = 0;
  let capexImpact = 0;
  let aalTotal = 0;

  if (fin) {
    ebitdaImpact = Math.max(0, currentEbitda - fin.stressedEbitda);
    aalTotal = ebitdaImpact > 0 ? ebitdaImpact * 0.4 : 0;

    for (const tc of fin.transmissionChannels || []) {
      const m = tc.financialImpact.match(/(\d+(?:\.\d+)?)%\s*(?:Opex|OPEX|O&M)/i);
      if (m) opexImpact += currentEbitda * (parseFloat(m[1]) / 100);
    }

    if (fin.stressedAssetValueDrop !== undefined && propertyValue > 0) {
      capexImpact = propertyValue * (fin.stressedAssetValueDrop / 100);
      aalTotal = propertyValue * (fin.stressedAssetValueDrop / 100) * 0.1; // Simplified AAL for real estate
    } else {
      const adaptCost = analysis.taxonomyAssessment?.adaptationSolutions?.estimatedCost;
      capexImpact = adaptCost ?? 0;
    }
  }

  const baseValue = isRealEstate ? propertyValue : currentEbitda * 5; // rough revenue proxy if missing
  const aalByHazard = deriveAalByHazard(
    fin.transmissionChannels ?? [],
    isRealEstate ? propertyValue : currentEbitda * 4,
    isRealEstate
  );

  return {
    isCompany: !isRealEstate,
    pdTtc,
    ead,
    ebitdaImpact,
    opexImpact,
    capexImpact,
    aalTotal,
    aalByHazard,
  };
}
