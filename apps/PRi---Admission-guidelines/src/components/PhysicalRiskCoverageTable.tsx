import React, { useMemo, useState, useCallback } from 'react';
import type { Operation } from '../domain/types';
import {
  aggregateByGeography,
  getGroupTotal,
  aggregateByCountryAndBusinessUnit,
  getGroupTotalCountryBU,
  aggregateCountryHazardMetrics,
  aggregateBusinessUnitSegmentMetrics,
  type GeographyRow,
  type CoverageRowCountryBU,
  type BusinessUnitSegmentMetricsMatrix,
} from '../utils/geographyAggregation';
import type { CountryHazardMetricsMatrix } from '../utils/geographyAggregation';
import type { HazardId } from '../utils/hazardAggregation';
import { HAZARD_LABELS } from '../utils/hazardAggregation';

interface PhysicalRiskCoverageTableProps {
  operations: Operation[];
}

/** Format number with EU locale (comma decimal) */
function fmt(num: number, decimals = 2): string {
  return num.toLocaleString('de-DE', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

function fmtPct(num: number): string {
  return num.toLocaleString('de-DE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }) + '%';
}

export const PhysicalRiskCoverageTable: React.FC<PhysicalRiskCoverageTableProps> = ({
  operations,
}) => {
  const rows = useMemo(() => aggregateByGeography(operations), [operations]);
  const rowsCountryBU = useMemo(() => aggregateByCountryAndBusinessUnit(operations), [operations]);
  const total = useMemo(() => getGroupTotal(operations), [operations]);
  const totalCountryBU = useMemo(() => getGroupTotalCountryBU(operations), [operations]);
  const countryHazardMetrics = useMemo(
    () => aggregateCountryHazardMetrics(operations),
    [operations]
  );
  const businessUnitSegmentMetrics = useMemo(
    () => aggregateBusinessUnitSegmentMetrics(operations),
    [operations]
  );
  const periodLabel = new Date().toISOString().slice(0, 7).replace('-', '');

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-baseline">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">RESULTS</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">Date: {periodLabel}</p>
        </div>
      </div>

      <div>
        <h3 className="font-bold text-slate-800 dark:text-slate-200 mb-4">1. Physical Risk Coverage</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-3">
          EAD por Country y Business Unit · Cobertura (% con evaluación), objetivo y achievement
        </p>
        <CoverageTable
          rows={rows}
          rowsCountryBU={rowsCountryBU}
          total={total}
          totalCountryBU={totalCountryBU}
        />
      </div>

      <div>
        <h3 className="font-bold text-slate-800 dark:text-slate-200 mb-2">2. Exposure by Country & Hazard</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-3">
          Métricas de afección por país y hazard: vulnerabilidad, probabilidad de ocurrencia, impacto financiero y PRi sintético.
        </p>
        <CountryHazardMetricsTable data={countryHazardMetrics} fmt={fmt} />
      </div>

      <div>
        <h3 className="font-bold text-slate-800 dark:text-slate-200 mb-2">3. Exposure by Business Unit & Segment</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-3">
          Métricas de afección por unidad de negocio y sector: vulnerabilidad, probabilidad de ocurrencia, impacto financiero y PRi sintético.
        </p>
        <BusinessUnitSegmentMetricsTable data={businessUnitSegmentMetrics} fmt={fmt} />
      </div>
    </div>
  );
};

function CoverageTable({
  rows,
  rowsCountryBU,
  total,
  totalCountryBU,
}: {
  rows: GeographyRow[];
  rowsCountryBU: CoverageRowCountryBU[];
  total: GeographyRow;
  totalCountryBU: CoverageRowCountryBU;
}) {
  const hasCountryBU = rowsCountryBU.length > 0;
  return (
    <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700">
      <table className="w-full text-sm text-left">
        <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 uppercase text-xs">
          <tr>
            <th className="px-6 py-3 font-semibold">Country</th>
            <th className="px-6 py-3 font-semibold">Business Unit</th>
            <th className="px-6 py-3 font-semibold text-right">EAD Total</th>
            <th className="px-6 py-3 font-semibold text-right">Coverage</th>
            <th className="px-6 py-3 font-semibold text-right">Goal</th>
            <th className="px-6 py-3 font-semibold text-right">Achievement</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
          {hasCountryBU ? (
            <>
              {rowsCountryBU.map((r) => (
                <tr key={`${r.country}-${r.businessUnit}`} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50">
                  <td className="px-6 py-3 font-medium text-slate-800 dark:text-slate-200">{r.country}</td>
                  <td className="px-6 py-3 font-medium text-slate-700 dark:text-slate-300">{r.businessUnit}</td>
                  <td className="px-6 py-3 text-right font-mono">{fmt(r.eadTotal)}</td>
                  <td className="px-6 py-3 text-right font-mono">{fmtPct(r.coverage)}</td>
                  <td className="px-6 py-3 text-right font-mono">{r.goal}%</td>
                  <td
                    className={`px-6 py-3 text-right font-mono font-medium ${
                      r.achievement >= 100 ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'
                    }`}
                  >
                    {fmtPct(r.achievement)}
                  </td>
                </tr>
              ))}
              <tr className="bg-slate-100/80 dark:bg-slate-800/80 font-semibold">
                <td className="px-6 py-3 text-slate-800 dark:text-slate-200">{totalCountryBU.country}</td>
                <td className="px-6 py-3 text-slate-600 dark:text-slate-400">{totalCountryBU.businessUnit}</td>
                <td className="px-6 py-3 text-right font-mono">{fmt(totalCountryBU.eadTotal)}</td>
                <td className="px-6 py-3 text-right font-mono">{fmtPct(totalCountryBU.coverage)}</td>
                <td className="px-6 py-3 text-right font-mono">{totalCountryBU.goal}%</td>
                <td
                  className={`px-6 py-3 text-right font-mono ${
                    totalCountryBU.achievement >= 100 ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'
                  }`}
                >
                  {fmtPct(totalCountryBU.achievement)}
                </td>
              </tr>
            </>
          ) : (
            <>
              {rows.map((r) => (
                <tr key={r.country} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50">
                  <td className="px-6 py-3 font-medium text-slate-800 dark:text-slate-200">{r.country}</td>
                  <td className="px-6 py-3 text-slate-500 dark:text-slate-400">—</td>
                  <td className="px-6 py-3 text-right font-mono">{fmt(r.eadTotal)}</td>
                  <td className="px-6 py-3 text-right font-mono">{fmtPct(r.coverage)}</td>
                  <td className="px-6 py-3 text-right font-mono">{r.goal}%</td>
                  <td
                    className={`px-6 py-3 text-right font-mono font-medium ${
                      r.achievement >= 100 ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'
                    }`}
                  >
                    {fmtPct(r.achievement)}
                  </td>
                </tr>
              ))}
              <tr className="bg-slate-100/80 dark:bg-slate-800/80 font-semibold">
                <td className="px-6 py-3 text-slate-800 dark:text-slate-200">{total.country}</td>
                <td className="px-6 py-3 text-slate-500 dark:text-slate-400">—</td>
                <td className="px-6 py-3 text-right font-mono">{fmt(total.eadTotal)}</td>
                <td className="px-6 py-3 text-right font-mono">{fmtPct(total.coverage)}</td>
                <td className="px-6 py-3 text-right font-mono">{total.goal}%</td>
                <td
                  className={`px-6 py-3 text-right font-mono ${
                    total.achievement >= 100 ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'
                  }`}
                >
                  {fmtPct(total.achievement)}
                </td>
              </tr>
            </>
          )}
        </tbody>
      </table>
    </div>
  );
}

interface CountryHazardMetricsTableProps {
  data: CountryHazardMetricsMatrix;
  fmt: (n: number, d?: number) => string;
}

function CountryHazardMetricsTable({ data, fmt }: CountryHazardMetricsTableProps) {
  const { columns, byMetric, countries, hazards } = data;
  const [filterCountries, setFilterCountries] = useState<Set<string>>(() => new Set(countries));
  const [filterHazards, setFilterHazards] = useState<Set<HazardId>>(() => new Set(hazards));

  const toggleCountry = useCallback((c: string) => {
    setFilterCountries((prev) => {
      const next = new Set(prev);
      if (next.has(c)) next.delete(c);
      else next.add(c);
      return next;
    });
  }, []);

  const toggleHazard = useCallback((h: HazardId) => {
    setFilterHazards((prev) => {
      const next = new Set(prev);
      if (next.has(h)) next.delete(h);
      else next.add(h);
      return next;
    });
  }, []);

  const visibleRows = useMemo(
    () => columns.map((col, i) => ({ col, i })).filter(({ col }) => filterCountries.has(col.country) && filterHazards.has(col.hazard)),
    [columns, filterCountries, filterHazards]
  );

  if (columns.length === 0) {
    return (
      <div className="py-8 text-center text-slate-500 dark:text-slate-400 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50">
        No hay operaciones evaluadas para mostrar métricas por país y hazard.
      </div>
    );
  }

  const metricCols = [
    { key: 'vulnerability' as const, label: 'Vulnerabilidad', desc: '0-100' },
    { key: 'probability' as const, label: 'Probabilidad', desc: '0-100' },
    { key: 'financialImpact' as const, label: 'Impacto financiero', desc: 'M€' },
    { key: 'syntheticPri' as const, label: 'PRi sintético', desc: '0-100' },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">País</span>
          {countries.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => toggleCountry(c)}
              className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                filterCountries.has(c) ? 'bg-cyan-600 dark:bg-cyan-500 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-600'
              }`}
            >
              {c}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setFilterCountries(new Set(countries))}
            className="px-2.5 py-1 rounded text-xs font-medium bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600"
          >
            Todos
          </button>
          <button
            type="button"
            onClick={() => setFilterCountries(new Set())}
            className="px-2.5 py-1 rounded text-xs font-medium bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600"
          >
            Ninguno
          </button>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Hazard</span>
          {hazards.map((h) => (
            <button
              key={h}
              type="button"
              onClick={() => toggleHazard(h)}
              className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                filterHazards.has(h) ? 'bg-emerald-600 dark:bg-emerald-500 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-600'
              }`}
            >
              {HAZARD_LABELS[h]}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setFilterHazards(new Set(hazards))}
            className="px-2.5 py-1 rounded text-xs font-medium bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600"
          >
            Todos
          </button>
          <button
            type="button"
            onClick={() => setFilterHazards(new Set())}
            className="px-2.5 py-1 rounded text-xs font-medium bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600"
          >
            Ninguno
          </button>
        </div>
      </div>

      {visibleRows.length === 0 ? (
        <div className="py-8 text-center text-slate-500 dark:text-slate-400 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50">
          Selecciona al menos un país y un hazard para ver la tabla.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 uppercase text-xs">
              <tr>
                <th className="px-6 py-3 font-semibold text-left border-r border-slate-200 dark:border-slate-600">País</th>
                <th className="px-6 py-3 font-semibold text-left border-r border-slate-200 dark:border-slate-600">Hazard</th>
                {metricCols.map(({ key, label, desc }) => (
                  <th key={key} className="px-4 py-3 font-semibold text-right border-l border-slate-200 dark:border-slate-600">
                    <div>{label}</div>
                    <div className="text-[10px] font-normal text-slate-500 dark:text-slate-400">{desc}</div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
              {visibleRows.map(({ col, i }) => (
                <tr key={`${col.country}-${col.hazard}`} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50">
                  <td className="px-6 py-3 font-medium text-slate-800 dark:text-slate-200 border-r border-slate-100 dark:border-slate-600">{col.country}</td>
                  <td className="px-6 py-3 font-medium text-slate-700 dark:text-slate-300 border-r border-slate-100 dark:border-slate-600">{HAZARD_LABELS[col.hazard]}</td>
                  {metricCols.map(({ key }) => {
                    const v = byMetric[key][i];
                    const isPri = key === 'syntheticPri';
                    const isFin = key === 'financialImpact';
                    const display = isFin ? fmt(v ?? 0) : isPri ? `${(v ?? 0).toFixed(1)}` : `${(v ?? 0).toFixed(0)}`;
                    const priPct = isPri ? (v ?? 0) : 0;
                    const bg =
                      isPri && priPct >= 70
                        ? 'bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300'
                        : isPri && priPct >= 40
                        ? 'bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300'
                        : isPri
                        ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300'
                        : '';
                    return (
                      <td key={key} className={`px-4 py-3 text-right font-mono border-l border-slate-100 dark:border-slate-600 ${bg}`}>
                        {display}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

interface BusinessUnitSegmentMetricsTableProps {
  data: BusinessUnitSegmentMetricsMatrix;
  fmt: (n: number, d?: number) => string;
}

function BusinessUnitSegmentMetricsTable({ data, fmt }: BusinessUnitSegmentMetricsTableProps) {
  const { columns, byMetric, businessUnits, segments } = data;
  const [filterBUs, setFilterBUs] = useState<Set<string>>(() => new Set(businessUnits));
  const [filterSegments, setFilterSegments] = useState<Set<string>>(() => new Set(segments));

  const toggleBU = useCallback((bu: string) => {
    setFilterBUs((prev) => {
      const next = new Set(prev);
      if (next.has(bu)) next.delete(bu);
      else next.add(bu);
      return next;
    });
  }, []);

  const toggleSegment = useCallback((seg: string) => {
    setFilterSegments((prev) => {
      const next = new Set(prev);
      if (next.has(seg)) next.delete(seg);
      else next.add(seg);
      return next;
    });
  }, []);

  const visibleRows = useMemo(
    () =>
      columns
        .map((col, i) => ({ col, i }))
        .filter(({ col }) => filterBUs.has(col.businessUnit) && filterSegments.has(col.segment)),
    [columns, filterBUs, filterSegments]
  );

  if (columns.length === 0) {
    return (
      <div className="py-8 text-center text-slate-500 dark:text-slate-400 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50">
        No hay operaciones evaluadas para mostrar métricas por unidad de negocio y sector.
      </div>
    );
  }

  const metricCols = [
    { key: 'vulnerability' as const, label: 'Vulnerabilidad', desc: '0-100' },
    { key: 'probability' as const, label: 'Probabilidad', desc: '0-100' },
    { key: 'financialImpact' as const, label: 'Impacto financiero', desc: 'M€' },
    { key: 'syntheticPri' as const, label: 'PRi sintético', desc: '0-100' },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Business Unit</span>
          {businessUnits.map((bu) => (
            <button
              key={bu}
              type="button"
              onClick={() => toggleBU(bu)}
              className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                filterBUs.has(bu) ? 'bg-cyan-600 dark:bg-cyan-500 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-600'
              }`}
            >
              {bu}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setFilterBUs(new Set(businessUnits))}
            className="px-2.5 py-1 rounded text-xs font-medium bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600"
          >
            Todos
          </button>
          <button
            type="button"
            onClick={() => setFilterBUs(new Set())}
            className="px-2.5 py-1 rounded text-xs font-medium bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600"
          >
            Ninguno
          </button>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Segment</span>
          {segments.map((seg) => (
            <button
              key={seg}
              type="button"
              onClick={() => toggleSegment(seg)}
              className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                filterSegments.has(seg) ? 'bg-emerald-600 dark:bg-emerald-500 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-600'
              }`}
            >
              {seg}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setFilterSegments(new Set(segments))}
            className="px-2.5 py-1 rounded text-xs font-medium bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600"
          >
            Todos
          </button>
          <button
            type="button"
            onClick={() => setFilterSegments(new Set())}
            className="px-2.5 py-1 rounded text-xs font-medium bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600"
          >
            Ninguno
          </button>
        </div>
      </div>

      {visibleRows.length === 0 ? (
        <div className="py-8 text-center text-slate-500 dark:text-slate-400 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50">
          Selecciona al menos una unidad de negocio y un sector para ver la tabla.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 uppercase text-xs">
              <tr>
                <th className="px-6 py-3 font-semibold text-left border-r border-slate-200 dark:border-slate-600">Business Unit</th>
                <th className="px-6 py-3 font-semibold text-left border-r border-slate-200 dark:border-slate-600">Segment</th>
                {metricCols.map(({ key, label, desc }) => (
                  <th key={key} className="px-4 py-3 font-semibold text-right border-l border-slate-200 dark:border-slate-600">
                    <div>{label}</div>
                    <div className="text-[10px] font-normal text-slate-500 dark:text-slate-400">{desc}</div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
              {visibleRows.map(({ col, i }) => (
                <tr key={`${col.businessUnit}-${col.segment}`} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50">
                  <td className="px-6 py-3 font-medium text-slate-800 dark:text-slate-200 border-r border-slate-100 dark:border-slate-600">{col.businessUnit}</td>
                  <td className="px-6 py-3 font-medium text-slate-700 dark:text-slate-300 border-r border-slate-100 dark:border-slate-600">{col.segment}</td>
                  {metricCols.map(({ key }) => {
                    const v = byMetric[key][i];
                    const isPri = key === 'syntheticPri';
                    const isFin = key === 'financialImpact';
                    const display = isFin ? fmt(v ?? 0) : isPri ? `${(v ?? 0).toFixed(1)}` : `${(v ?? 0).toFixed(0)}`;
                    const priPct = isPri ? (v ?? 0) : 0;
                    const bg =
                      isPri && priPct >= 70
                        ? 'bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300'
                        : isPri && priPct >= 40
                        ? 'bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300'
                        : isPri
                        ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300'
                        : '';
                    return (
                      <td key={key} className={`px-4 py-3 text-right font-mono border-l border-slate-100 dark:border-slate-600 ${bg}`}>
                        {display}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
