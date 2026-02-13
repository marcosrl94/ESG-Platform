import React, { useState } from 'react';
import type { Client, CountryExposure } from '../domain/types';
import { useClientsStore } from '../store/useClientsStore';
import { useAppStore } from '../store/useAppStore';
import { Users, Globe, Plus, Trash2, Play } from 'lucide-react';

const SECTORS = ['Agriculture', 'Energy', 'Hospitality', 'Manufacturing', 'Real Estate', 'Logistics', 'Other'];
const COUNTRIES = ['Spain', 'Germany', 'France', 'Italy', 'Portugal', 'Netherlands', 'Poland', 'United Kingdom', 'United States', 'Mexico', 'Other'];

const emptyExposure: CountryExposure = {
  country: 'Spain',
  exposurePct: 100,
};

export const ClientEvaluationInputView: React.FC = () => {
  const { addClient } = useClientsStore();
  const { navigate, setMonitoringSubView } = useAppStore();
  const [clientName, setClientName] = useState('');
  const [sector, setSector] = useState('');
  const [totalExposure, setTotalExposure] = useState<number>(0);
  const [countryExposure, setCountryExposure] = useState<CountryExposure[]>([{ ...emptyExposure }]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const addExposureRow = () => {
    setCountryExposure((prev) => [...prev, { country: 'Spain', exposurePct: 0 }]);
  };

  const removeExposureRow = (idx: number) => {
    setCountryExposure((prev) => prev.filter((_, i) => i !== idx));
  };

  const updateExposure = (idx: number, field: keyof CountryExposure, value: string | number) => {
    setCountryExposure((prev) =>
      prev.map((row, i) => (i === idx ? { ...row, [field]: value } : row))
    );
  };

  const totalPct = countryExposure.reduce((s, r) => s + (Number(r.exposurePct) || 0), 0);
  const isValid = clientName.trim() !== '' && sector && totalExposure > 0 && countryExposure.length > 0 && Math.abs(totalPct - 100) < 0.1;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid || isSubmitting) return;
    setIsSubmitting(true);
    try {
      const client: Client = {
        id: `cli-${Date.now()}`,
        clientName: clientName.trim(),
        sector,
        totalExposure,
        countryExposure: countryExposure.map((r) => ({
          country: r.country,
          region: r.region?.trim() || undefined,
          exposurePct: Number(r.exposurePct) || 0,
          amountMeur: (Number(r.exposurePct) / 100) * totalExposure,
        })),
        lastUpdated: new Date().toISOString(),
      };
      addClient(client);
      setClientName('');
      setSector('');
      setTotalExposure(0);
      setCountryExposure([{ ...emptyExposure }]);
      setMonitoringSubView('clients');
      navigate('dashboard');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
          <Users className="w-7 h-7 text-violet-500 dark:text-violet-400" />
          Nueva Evaluación Cliente
        </h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">
          Introduce los datos del cliente sin activo vinculado. La exposición por país/región servirá de proxy para ponderar hazards.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-900 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700 overflow-hidden">
        <div className="p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Nombre del cliente</label>
            <input
              type="text"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              placeholder="ej. Global Agro Holdings"
              className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Sector</label>
            <select
              value={sector}
              onChange={(e) => setSector(e.target.value)}
              className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
            >
              <option value="">Seleccionar</option>
              {SECTORS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Exposición total (M€)</label>
            <input
              type="number"
              step="0.1"
              min="0"
              value={totalExposure || ''}
              onChange={(e) => setTotalExposure(parseFloat(e.target.value) || 0)}
              placeholder="ej. 45"
              className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 flex items-center gap-1">
                <Globe className="w-4 h-4" /> Exposición por país/región
              </label>
              <span className={`text-xs ${Math.abs(totalPct - 100) < 0.1 ? 'text-green-600 dark:text-green-400' : 'text-amber-600 dark:text-amber-400'}`}>
                Total: {totalPct.toFixed(1)}%
              </span>
            </div>
            <div className="space-y-2">
              {countryExposure.map((row, idx) => (
                <div key={idx} className="flex gap-2 items-center">
                  <select
                    value={row.country}
                    onChange={(e) => updateExposure(idx, 'country', e.target.value)}
                    className="flex-1 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm"
                  >
                    {COUNTRIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={row.region ?? ''}
                    onChange={(e) => updateExposure(idx, 'region', e.target.value)}
                    placeholder="Región (opcional)"
                    className="flex-1 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm"
                  />
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="0.1"
                    value={row.exposurePct ?? ''}
                    onChange={(e) => updateExposure(idx, 'exposurePct', parseFloat(e.target.value) || 0)}
                    placeholder="%"
                    className="w-20 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => removeExposureRow(idx)}
                    disabled={countryExposure.length <= 1}
                    className="p-2 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 disabled:opacity-40"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={addExposureRow}
              className="mt-2 flex items-center gap-1 text-sm text-violet-600 dark:text-violet-400 hover:underline"
            >
              <Plus className="w-4 h-4" /> Añadir país/región
            </button>
          </div>
        </div>
        <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 flex justify-end">
          <button
            type="submit"
            disabled={!isValid || isSubmitting}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-violet-600 dark:bg-violet-500 text-white font-medium hover:bg-violet-700 dark:hover:bg-violet-600 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Play className="w-4 h-4" />
            Evaluar y añadir
          </button>
        </div>
      </form>

      <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
        Tras evaluar, el cliente aparecerá en Monitoring → Visión Clientes.
      </p>
    </div>
  );
};
