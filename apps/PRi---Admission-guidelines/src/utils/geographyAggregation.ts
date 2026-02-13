import type { Operation } from '../domain/types';
import type { BusinessLine } from '../domain/types';
import type { HazardId } from './hazardAggregation';
import { HAZARD_IDS, HAZARD_LABELS } from './hazardAggregation';
import { computeExposureMetrics } from './exposureMetrics';

function toHazardId(name: string): HazardId | null {
  const n = name.toLowerCase();
  if (n.includes('flood') && !n.includes('coastal') && !n.includes('sea')) return 'flood';
  if (n.includes('coastal') || n.includes('sea')) return 'coastal';
  if (n.includes('heat') || n.includes('temperature')) return 'heat';
  if (n.includes('drought') || n.includes('water')) return 'drought';
  if (n.includes('wildfire') || n.includes('fire')) return 'wildfire';
  return null;
}

/** Extract country from location string (e.g. "Almería, Spain" → "Spain") */
export function getCountryFromLocation(location: string): string {
  const parts = location.split(',').map((p) => p.trim());
  const last = parts[parts.length - 1]?.toLowerCase() ?? '';
  if (last === 'usa' || last === 'us') return 'United States';
  if (last === 'spain' || last === 'españa') return 'Spain';
  if (last === 'germany' || last === 'alemania') return 'Germany';
  if (last === 'mexico' || last === 'méxico') return 'Mexico';
  if (last === 'peru' || last === 'perú') return 'Peru';
  if (last === 'colombia') return 'Colombia';
  if (last === 'argentina') return 'Argentina';
  return parts[parts.length - 1] || location;
}

export interface GeographyRow {
  country: string;
  eadTotal: number;
  eadWithTri: number; // EAD with physical risk assessment
  coverage: number;   // %
  goal: number;       // %
  achievement: number; // Coverage/Goal * 100
  assetCount: number;
}

/** Default coverage goals by country (can be made configurable) */
const DEFAULT_GOALS: Record<string, number> = {
  Spain: 70,
  'United States': 80,
  Germany: 80,
  Mexico: 70,
  Peru: 50,
  Colombia: 50,
  Argentina: 65,
};

export function getGoalForCountry(country: string): number {
  return DEFAULT_GOALS[country] ?? 70;
}

export function aggregateByGeography(
  operations: Operation[],
  segmentFilter?: BusinessLine
): GeographyRow[] {
  const filtered = segmentFilter
    ? operations.filter((o) => o.businessLine === segmentFilter)
    : operations;

  const byCountry = new Map<
    string,
    { eadTotal: number; eadWithTri: number; assetCount: number }
  >();

  for (const op of filtered) {
    const country = getCountryFromLocation(op.location);
    const existing = byCountry.get(country) ?? {
      eadTotal: 0,
      eadWithTri: 0,
      assetCount: 0,
    };
    existing.eadTotal += op.amount;
    if (op.status === 'Evaluated' && op.analysis) {
      existing.eadWithTri += op.amount;
    }
    existing.assetCount += 1;
    byCountry.set(country, existing);
  }

  const rows: GeographyRow[] = [];
  for (const [country, data] of byCountry.entries()) {
    const goal = getGoalForCountry(country);
    const coverage = data.eadTotal > 0 ? (data.eadWithTri / data.eadTotal) * 100 : 0;
    rows.push({
      country,
      eadTotal: data.eadTotal,
      eadWithTri: data.eadWithTri,
      coverage,
      goal,
      achievement: goal > 0 ? (coverage / goal) * 100 : 0,
      assetCount: data.assetCount,
    });
  }

  return rows.sort((a, b) => b.eadTotal - a.eadTotal);
}

export interface CoverageRowCountryBU {
  country: string;
  businessUnit: string;
  eadTotal: number;
  eadWithTri: number;
  coverage: number;
  goal: number;
  achievement: number;
  assetCount: number;
}

/** Coverage por Country + Business Unit para visión partida (localización + unidad de negocio) */
export function aggregateByCountryAndBusinessUnit(
  operations: Operation[]
): CoverageRowCountryBU[] {
  const byKey = new Map<
    string,
    { eadTotal: number; eadWithTri: number; assetCount: number }
  >();

  for (const op of operations) {
    const country = getCountryFromLocation(op.location);
    const bu = op.businessLine ?? 'Other';
    const key = `${country}|${bu}`;
    const existing = byKey.get(key) ?? {
      eadTotal: 0,
      eadWithTri: 0,
      assetCount: 0,
    };
    existing.eadTotal += op.amount;
    if (op.status === 'Evaluated' && op.analysis) {
      existing.eadWithTri += op.amount;
    }
    existing.assetCount += 1;
    byKey.set(key, existing);
  }

  const rows: CoverageRowCountryBU[] = [];
  for (const [key, data] of byKey.entries()) {
    const [country, businessUnit] = key.split('|');
    const goal = getGoalForCountry(country);
    const coverage = data.eadTotal > 0 ? (data.eadWithTri / data.eadTotal) * 100 : 0;
    rows.push({
      country,
      businessUnit,
      eadTotal: data.eadTotal,
      eadWithTri: data.eadWithTri,
      coverage,
      goal,
      achievement: goal > 0 ? (coverage / goal) * 100 : 0,
      assetCount: data.assetCount,
    });
  }

  return rows.sort((a, b) => {
    if (a.country !== b.country) return a.country.localeCompare(b.country);
    return b.eadTotal - a.eadTotal;
  });
}

/** Total agregado para la tabla Country+BU */
export function getGroupTotalCountryBU(operations: Operation[]): CoverageRowCountryBU {
  let eadTotal = 0;
  let eadWithTri = 0;
  for (const op of operations) {
    eadTotal += op.amount;
    if (op.status === 'Evaluated' && op.analysis) eadWithTri += op.amount;
  }
  const goal = 80;
  const coverage = eadTotal > 0 ? (eadWithTri / eadTotal) * 100 : 0;
  return {
    country: 'Total',
    businessUnit: '—',
    eadTotal,
    eadWithTri,
    coverage,
    goal,
    achievement: goal > 0 ? (coverage / goal) * 100 : 0,
    assetCount: operations.length,
  };
}

export function getGroupTotal(
  operations: Operation[],
  segmentFilter?: BusinessLine
): GeographyRow {
  const filtered = segmentFilter
    ? operations.filter((o) => o.businessLine === segmentFilter)
    : operations;

  let eadTotal = 0;
  let eadWithTri = 0;

  for (const op of filtered) {
    eadTotal += op.amount;
    if (op.status === 'Evaluated' && op.analysis) eadWithTri += op.amount;
  }

  const goal = 80; // group-level default
  const coverage = eadTotal > 0 ? (eadWithTri / eadTotal) * 100 : 0;

  return {
    country: 'Group Total',
    eadTotal,
    eadWithTri,
    coverage,
    goal,
    achievement: goal > 0 ? (coverage / goal) * 100 : 0,
    assetCount: filtered.length,
  };
}

export interface CountryHazardExposure {
  country: string;
  hazardId: HazardId;
  hazardLabel: string;
  ead: number;
  assetCount: number;
}

export interface CountryHazardMatrix {
  rows: { country: string; byHazard: Record<HazardId, number>; total: number; assetCount: number }[];
  countries: string[];
  hazards: HazardId[];
}

/** Exposure (EAD) by country and hazard. Evaluated ops only; EAD split across in-scope hazards. */
export function aggregateByCountryAndHazard(operations: Operation[]): CountryHazardMatrix {
  const evaluated = operations.filter((op) => op.analysis);
  const matrix = new Map<string, Record<HazardId, number>>();
  const countryAssetCount = new Map<string, number>();

  for (const op of evaluated) {
    const country = getCountryFromLocation(op.location);
    countryAssetCount.set(country, (countryAssetCount.get(country) ?? 0) + 1);

    const hazards = op.analysis!.hazards.filter((h) => h.status === 'In-Scope');
    const hazardIds = hazards
      .map((h) => toHazardId(h.name))
      .filter((id): id is HazardId => id !== null);
    const uniqueIds = [...new Set(hazardIds)];
    const share = uniqueIds.length > 0 ? 1 / uniqueIds.length : 0;

    let row = matrix.get(country);
    if (!row) {
      row = Object.fromEntries(HAZARD_IDS.map((id) => [id, 0])) as Record<HazardId, number>;
      matrix.set(country, row);
    }

    for (const hid of uniqueIds) {
      row[hid] = (row[hid] ?? 0) + op.amount * share;
    }
  }

  const countries = Array.from(matrix.keys()).sort((a, b) => {
    const totalA = Object.values(matrix.get(a)!).reduce((s, v) => s + v, 0);
    const totalB = Object.values(matrix.get(b)!).reduce((s, v) => s + v, 0);
    return totalB - totalA;
  });

  const rows = countries.map((country) => {
    const byHazard = matrix.get(country)!;
    const total = Object.values(byHazard).reduce((s, v) => s + v, 0);
    return {
      country,
      byHazard,
      total,
      assetCount: countryAssetCount.get(country) ?? 0,
    };
  });

  return { rows, countries, hazards: [...HAZARD_IDS] };
}

/** Severity to vulnerability score 0-100 */
const SEVERITY_TO_VULN: Record<string, number> = {
  Low: 25,
  Medium: 50,
  High: 85,
};

/** Shadow PD to probability score 0-100 */
const PD_TO_PROB: Record<string, number> = {
  Low: 30,
  Medium: 60,
  High: 90,
  Stable: 20,
};

export interface CountryHazardMetricCell {
  vulnerability: number; // 0-100
  probability: number; // 0-100
  financialImpact: number; // M€ (EAD share * AAL proxy or EBITDA impact)
  syntheticPri: number; // 0-100 weighted composite
}

export interface CountryHazardMetricsMatrix {
  /** Columns: [{ country, hazard }] for each country-hazard with data */
  columns: { country: string; hazard: HazardId }[];
  /** Rows: metric id -> values per column */
  byMetric: {
    vulnerability: number[];
    probability: number[];
    financialImpact: number[];
    syntheticPri: number[];
  };
  countries: string[];
  hazards: HazardId[];
}

/** Exposure metrics by country and hazard. Y-axis = métricas de afección, X-axis = país/hazard. For synthetic PRi. */
export function aggregateCountryHazardMetrics(operations: Operation[]): CountryHazardMetricsMatrix {
  const evaluated = operations.filter((op) => op.analysis);
  type Key = string;
  const cells = new Map<Key, { vuln: number; prob: number; finImpact: number; weight: number }>();

  for (const op of evaluated) {
    const country = getCountryFromLocation(op.location);
    const metrics = computeExposureMetrics(op);
    const hazards = op.analysis!.hazards.filter((h) => h.status === 'In-Scope');
    const fin = op.analysis!.financialImpact;
    const share = hazards.length > 0 ? 1 / hazards.length : 0;

    for (const h of hazards) {
      const hid = toHazardId(h.name);
      if (!hid) continue;
      const key = `${country}|${hid}`;
      const vuln = SEVERITY_TO_VULN[h.severity] ?? 50;
      const prob = PD_TO_PROB[fin.shadowPdIncrease] ?? 50;
      const finImpact = (metrics.aal + metrics.ebitdaImpact * 0.3) * share;
      const weight = op.amount * share;

      const existing = cells.get(key) ?? { vuln: 0, prob: 0, finImpact: 0, weight: 0 };
      existing.vuln += vuln * weight;
      existing.prob += prob * weight;
      existing.finImpact += finImpact;
      existing.weight += weight;
      cells.set(key, existing);
    }
  }

  const columns: { country: string; hazard: HazardId }[] = [];
  const countries = [...new Set(Array.from(cells.keys()).map((k) => k.split('|')[0]))].sort();
  const hazards = [...HAZARD_IDS];
  const colOrder: Key[] = [];
  for (const country of countries) {
    for (const h of hazards) {
      const key = `${country}|${h}`;
      if (cells.has(key)) {
        colOrder.push(key);
        columns.push({ country, hazard: h });
      }
    }
  }

  const vulnerability: number[] = [];
  const probability: number[] = [];
  const financialImpact: number[] = [];
  const syntheticPri: number[] = [];
  const maxFinImpact = Math.max(...colOrder.map((k) => cells.get(k)!.finImpact), 0.01);

  for (const key of colOrder) {
    const c = cells.get(key)!;
    const vulnNorm = c.weight > 0 ? c.vuln / c.weight : 0;
    const probNorm = c.weight > 0 ? c.prob / c.weight : 0;
    const finNorm = Math.min(100, (c.finImpact / maxFinImpact) * 100);
    const pri = 0.3 * vulnNorm + 0.3 * probNorm + 0.4 * finNorm;
    vulnerability.push(vulnNorm);
    probability.push(probNorm);
    financialImpact.push(c.finImpact);
    syntheticPri.push(pri);
  }

  return {
    columns,
    byMetric: { vulnerability, probability, financialImpact, syntheticPri },
    countries,
    hazards,
  };
}

export interface BusinessUnitSegmentMetricsMatrix {
  columns: { businessUnit: string; segment: string }[];
  byMetric: {
    vulnerability: number[];
    probability: number[];
    financialImpact: number[];
    syntheticPri: number[];
  };
  businessUnits: string[];
  segments: string[];
}

/** Métricas por business unit y segment. Y=métricas, X=bu/segment. Para PRi sintético. */
export function aggregateBusinessUnitSegmentMetrics(operations: Operation[]): BusinessUnitSegmentMetricsMatrix {
  const evaluated = operations.filter((op) => op.analysis);
  type Key = string;
  const cells = new Map<Key, { vuln: number; prob: number; finImpact: number; weight: number }>();

  for (const op of evaluated) {
    const bu = op.businessLine ?? 'Other';
    const seg = op.data?.sector ?? op.sector ?? 'Other';
    const key = `${bu}|${seg}`;
    const metrics = computeExposureMetrics(op);
    const hazards = op.analysis!.hazards.filter((h) => h.status === 'In-Scope');
    const fin = op.analysis!.financialImpact;
    const vulnAvg = hazards.length > 0
      ? hazards.reduce((s, h) => s + (SEVERITY_TO_VULN[h.severity] ?? 50), 0) / hazards.length
      : 50;
    const prob = PD_TO_PROB[fin.shadowPdIncrease] ?? 50;
    const finImpact = metrics.aal + metrics.ebitdaImpact * 0.3;
    const weight = op.amount;

    const existing = cells.get(key) ?? { vuln: 0, prob: 0, finImpact: 0, weight: 0 };
    existing.vuln += vulnAvg * weight;
    existing.prob += prob * weight;
    existing.finImpact += finImpact;
    existing.weight += weight;
    cells.set(key, existing);
  }

  const columns: { businessUnit: string; segment: string }[] = [];
  const businessUnits = [...new Set(Array.from(cells.keys()).map((k) => k.split('|')[0]))].sort();
  const colOrder: Key[] = [];
  for (const bu of businessUnits) {
    const segs = [...new Set(Array.from(cells.keys()).filter((k) => k.startsWith(bu + '|')).map((k) => k.split('|')[1]))].sort();
    for (const seg of segs) {
      const key = `${bu}|${seg}`;
      if (cells.has(key)) {
        colOrder.push(key);
        columns.push({ businessUnit: bu, segment: seg });
      }
    }
  }

  const segments = [...new Set(columns.map((c) => c.segment))].sort();
  const vulnerability: number[] = [];
  const probability: number[] = [];
  const financialImpact: number[] = [];
  const syntheticPri: number[] = [];
  const maxFinImpact = Math.max(...colOrder.map((k) => cells.get(k)!.finImpact), 0.01);

  for (const key of colOrder) {
    const c = cells.get(key)!;
    const vulnNorm = c.weight > 0 ? c.vuln / c.weight : 0;
    const probNorm = c.weight > 0 ? c.prob / c.weight : 0;
    const finNorm = Math.min(100, (c.finImpact / maxFinImpact) * 100);
    const pri = 0.3 * vulnNorm + 0.3 * probNorm + 0.4 * finNorm;
    vulnerability.push(vulnNorm);
    probability.push(probNorm);
    financialImpact.push(c.finImpact);
    syntheticPri.push(pri);
  }

  return {
    columns,
    byMetric: { vulnerability, probability, financialImpact, syntheticPri },
    businessUnits,
    segments,
  };
}

export interface BusinessUnitSegmentRow {
  businessUnit: string;
  bySegment: Record<string, number>;
  total: number;
  assetCount: number;
}

/** Exposure (EAD) by business unit (businessLine) and segment (sector de actividad). Evaluated ops only. */
export function aggregateByBusinessUnitAndSegment(operations: Operation[]): {
  rows: BusinessUnitSegmentRow[];
  businessUnits: string[];
  segments: string[];
} {
  const evaluated = operations.filter((op) => op.analysis);
  const buMap = new Map<string, Map<string, { ead: number; assetCount: number }>>();

  for (const op of evaluated) {
    const bu = op.businessLine ?? 'Other';
    const seg = op.data?.sector ?? op.sector ?? 'Other';
    let segMap = buMap.get(bu);
    if (!segMap) {
      segMap = new Map();
      buMap.set(bu, segMap);
    }
    const cell = segMap.get(seg) ?? { ead: 0, assetCount: 0 };
    cell.ead += op.amount;
    cell.assetCount += 1;
    segMap.set(seg, cell);
  }

  const businessUnits = Array.from(buMap.keys()).sort();
  const allSegments = new Set<string>();
  for (const segMap of buMap.values()) {
    for (const seg of segMap.keys()) allSegments.add(seg);
  }
  const segments = Array.from(allSegments).sort();

  const rows: BusinessUnitSegmentRow[] = businessUnits.map((bu) => {
    const segMap = buMap.get(bu)!;
    const bySegment: Record<string, number> = {};
    let total = 0;
    let assetCount = 0;
    for (const [seg, data] of segMap.entries()) {
      bySegment[seg] = data.ead;
      total += data.ead;
      assetCount += data.assetCount;
    }
    return { businessUnit: bu, bySegment, total, assetCount };
  });

  return {
    rows: rows.sort((a, b) => b.total - a.total),
    businessUnits: businessUnits.length ? businessUnits : ['CIB', 'Commercial', 'Retail'],
    segments,
  };
}
