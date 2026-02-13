import type { Operation } from '../domain/types';
import { computeExposureMetrics } from './exposureMetrics';

/** Canonical hazard ids for grouping */
export const HAZARD_IDS = ['flood', 'coastal', 'heat', 'drought', 'wildfire'] as const;
export type HazardId = (typeof HAZARD_IDS)[number];

export const HAZARD_LABELS: Record<HazardId, string> = {
  flood: 'Flood',
  coastal: 'Coastal Flood',
  heat: 'Heat Stress',
  drought: 'Drought',
  wildfire: 'Wildfire',
};

/** Map hazard name from analysis to canonical id */
function toHazardId(name: string): HazardId | null {
  const n = name.toLowerCase();
  if (n.includes('flood') && !n.includes('coastal') && !n.includes('sea')) return 'flood';
  if (n.includes('coastal') || n.includes('sea')) return 'coastal';
  if (n.includes('heat') || n.includes('temperature')) return 'heat';
  if (n.includes('drought') || n.includes('water')) return 'drought';
  if (n.includes('wildfire') || n.includes('fire')) return 'wildfire';
  return null;
}

export interface HazardAggregate {
  hazardId: HazardId;
  hazardLabel: string;
  assetCount: number;
  ead: number;
  aal: number;
  ebitdaImpact: number;
  opexImpact: number;
  capexImpact: number;
  pdTtcWeighted: number; // EAD-weighted avg (unmitigated)
  details: { opId: string; mechanism: string; financialImpact: string }[];
  /** Mitigated scenario (post-adaptation). Same as unmitigated if no measures. */
  mitigated?: {
    aal: number;
    ebitdaImpact: number;
    pdTtcWeighted: number;
  };
}

export interface FilterLevel {
  businessLine: 'all' | 'CIB' | 'Commercial' | 'Retail';
  assetType: string;
}

export interface DashboardFilter extends FilterLevel {
  status: string;
}

export function applyHierarchicalFilter(
  operations: Operation[],
  filter: FilterLevel
): Operation[] {
  return operations.filter((op) => {
    if (filter.businessLine !== 'all' && op.businessLine !== filter.businessLine) return false;
    if (filter.assetType !== 'all' && op.data.assetType !== filter.assetType) return false;
    return true;
  });
}

export function applyDashboardFilter(
  operations: Operation[],
  filter: DashboardFilter
): Operation[] {
  return operations.filter((op) => {
    if (filter.businessLine !== 'all' && op.businessLine !== filter.businessLine) return false;
    if (filter.assetType !== 'all' && op.data.assetType !== filter.assetType) return false;
    if (filter.status !== 'all' && op.status !== filter.status) return false;
    return true;
  });
}

export function aggregateByHazard(operations: Operation[]): HazardAggregate[] {
  const evaluated = operations.filter((op) => op.analysis);
  const byHazard = new Map<HazardId, Partial<HazardAggregate>>();

  for (const id of HAZARD_IDS) {
    byHazard.set(id, {
      hazardId: id,
      hazardLabel: HAZARD_LABELS[id],
      assetCount: 0,
      ead: 0,
      aal: 0,
      ebitdaImpact: 0,
      opexImpact: 0,
      capexImpact: 0,
      pdTtcWeighted: 0,
      details: [],
    });
  }

  for (const op of evaluated) {
    const metrics = computeExposureMetrics(op);
    const hazards = op.analysis!.hazards.filter((h) => h.status === 'In-Scope');
    const tcs = op.analysis!.financialImpact.transmissionChannels || [];
    const share = hazards.length > 0 ? 1 / hazards.length : 0;

    for (const h of hazards) {
      const hid = toHazardId(h.name);
      if (!hid) continue;
      const agg = byHazard.get(hid)!;
      agg.assetCount! += 1;
      agg.ead! += op.amount;
      agg.aal! += metrics.aal * share;
      agg.ebitdaImpact! += metrics.ebitdaImpact * share;
      agg.opexImpact! += metrics.opexImpact * share;
      agg.capexImpact! += metrics.capexImpact * share;
      agg.pdTtcWeighted! += metrics.pdTtc * op.amount;
      if (metrics.mitigated) {
        agg.mitigated = agg.mitigated ?? { aal: 0, ebitdaImpact: 0, pdTtcWeighted: 0 };
        agg.mitigated.aal += metrics.mitigated.aal * share;
        agg.mitigated.ebitdaImpact += metrics.mitigated.ebitdaImpact * share;
        agg.mitigated.pdTtcWeighted += metrics.mitigated.pdTtc * op.amount;
      }
    }

    for (const tc of tcs) {
      const hid = toHazardId(tc.hazard);
      if (!hid) continue;
      const agg = byHazard.get(hid)!;
      agg.details!.push({
        opId: op.id,
        mechanism: tc.mechanism,
        financialImpact: tc.financialImpact,
      });
    }
  }

  const result: HazardAggregate[] = [];
  for (const [id, agg] of byHazard) {
    const a = agg as HazardAggregate;
    a.pdTtcWeighted = a.ead > 0 ? a.pdTtcWeighted / a.ead : 0;
    if (a.mitigated) {
      a.mitigated.pdTtcWeighted = a.ead > 0 ? a.mitigated.pdTtcWeighted / a.ead : 0;
    }
    result.push(a);
  }

  return result.filter((a) => a.assetCount > 0 || a.details.length > 0);
}

export function getTotalsForZoom(operations: Operation[]) {
  const evaluated = operations.filter((op) => op.analysis);
  let ead = 0;
  let aal = 0;
  let ebitdaImpact = 0;
  let opexImpact = 0;
  let capexImpact = 0;
  let pdWeighted = 0;

  for (const op of evaluated) {
    const m = computeExposureMetrics(op);
    ead += op.amount;
    aal += m.aal;
    ebitdaImpact += m.ebitdaImpact;
    opexImpact += m.opexImpact;
    capexImpact += m.capexImpact;
    pdWeighted += m.pdTtc * op.amount;
  }

  return {
    ead,
    aal,
    ebitdaImpact,
    opexImpact,
    capexImpact,
    pdTtcWeighted: ead > 0 ? pdWeighted / ead : 0,
    assetCount: evaluated.length,
  };
}
