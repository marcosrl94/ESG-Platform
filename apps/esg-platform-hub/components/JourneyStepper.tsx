/**
 * Journey Stepper - Onboarding → Physical Risk → DNSH → Advisory
 * Selección de cliente y ejecución de assessments por paso
 */
import React, { useState, useEffect } from 'react';
import { createEsgApiClient } from '@esg-platform/api-client';
import type { Client, AssessmentRun } from '@esg-platform/shared-types';
import { Play, Check, XCircle, Loader2 } from 'lucide-react';

const API_URL = (import.meta.env.VITE_API_URL || '').trim();
const LOCAL = 'http://localhost:3001/api/v1';
const RAILWAY = 'https://dnsh-evaluator-production.up.railway.app/api/v1';

function getBaseUrl(): string {
  const base = API_URL || (import.meta.env.DEV ? LOCAL : RAILWAY);
  const url = base.replace(/\/$/, '');
  return url;
}

const STEPS = [
  { id: 'onboarding' as const, label: 'Onboarding', color: 'from-blue-500 to-cyan-500' },
  { id: 'physicalRisk' as const, label: 'Physical Risk', color: 'from-amber-500 to-orange-500' },
  { id: 'dnsh' as const, label: 'DNSH', color: 'from-emerald-500 to-teal-500' },
  { id: 'advisory' as const, label: 'Advisory', color: 'from-green-500 to-emerald-500' },
];

export const JourneyStepper: React.FC = () => {
  const [clients, setClients] = useState<Client[]>([]);
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  const [assessments, setAssessments] = useState<Record<string, AssessmentRun>>({});
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState<string | null>(null);
  const [newClientName, setNewClientName] = useState('');

  const api = createEsgApiClient(getBaseUrl());

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await api.getClients();
        if (!cancelled && res?.clients) setClients(res.clients);
      } catch {
        // API no disponible
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (!selectedClientId) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await api.getAssessments(selectedClientId);
        if (!cancelled && res?.assessments) {
          const byType: Record<string, AssessmentRun> = {};
          for (const a of res.assessments) {
            const last = byType[a.type];
            if (!last || new Date(a.createdAt || 0) > new Date(last.createdAt || 0)) {
              byType[a.type] = a;
            }
          }
          setAssessments(byType);
        }
      } catch {
        // ignore
      }
    })();
    return () => { cancelled = true; };
  }, [selectedClientId]);

  const handleRun = async (type: (typeof STEPS)[number]['id']) => {
    if (!selectedClientId) return;
    setRunning(type);
    try {
      const res = await api.createAssessmentRun({
        clientId: selectedClientId,
        type,
        inputs: {},
        version: '1.0',
      });
      if (res?.assessment) {
        setAssessments((prev) => ({ ...prev, [type]: res.assessment! }));
      }
    } catch {
      // Error: mostrar en UI
    } finally {
      setRunning(null);
    }
  };

  const handleCreateClient = async () => {
    if (!newClientName.trim()) return;
    setRunning('create');
    try {
      const res = await api.createClient({
        name: newClientName.trim(),
        sector: 'General',
      });
      if (res?.client) {
        setClients((prev) => [...prev, res.client!]);
        setSelectedClientId(res.client!.id);
        setNewClientName('');
      }
    } catch {
      // ignore
    } finally {
      setRunning(null);
    }
  };

  const renderStatus = (type: string) => {
    const a = assessments[type];
    if (!a) return <span className="text-[#555] text-xs">pending</span>;
    if (a.status === 'completed') return <Check className="w-4 h-4 text-[#00ff88]" />;
    if (a.status === 'failed') return <XCircle className="w-4 h-4 text-red-500" />;
    return <span className="text-[#888] text-xs">{a.status}</span>;
  };

  return (
    <section className="mt-12 pt-8 border-t border-[#1a1a1a]">
      <h2 className="text-lg font-bold mb-4 text-[#00ff88]">Journey ESG</h2>
      <p className="text-sm text-[#666] mb-6 max-w-xl">
        Selecciona o crea un cliente y ejecuta los pasos del journey: Onboarding → Physical Risk → DNSH → Advisory.
      </p>

      {/* Client selector */}
      <div className="flex flex-wrap gap-4 mb-6">
        <select
          value={selectedClientId || ''}
          onChange={(e) => setSelectedClientId(e.target.value || null)}
          className="px-4 py-2 bg-[#111] border border-[#1a1a1a] rounded-lg text-white text-sm min-w-[200px]"
        >
          <option value="">-- Seleccionar cliente --</option>
          {clients.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Nuevo cliente"
            value={newClientName}
            onChange={(e) => setNewClientName(e.target.value)}
            className="px-4 py-2 bg-[#111] border border-[#1a1a1a] rounded-lg text-white text-sm w-40"
          />
          <button
            onClick={handleCreateClient}
            disabled={!newClientName.trim() || running === 'create'}
            className="px-4 py-2 bg-[#00ff88]/20 text-[#00ff88] rounded-lg text-sm font-medium hover:bg-[#00ff88]/30 disabled:opacity-50"
          >
            {running === 'create' ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Crear'}
          </button>
        </div>
      </div>

      {loading ? (
        <p className="text-[#666] text-sm">Cargando clientes...</p>
      ) : (
        <div className="flex flex-wrap gap-4">
          {STEPS.map((step) => (
            <div
              key={step.id}
              className="flex items-center gap-3 px-4 py-3 rounded-xl bg-[#0f0f0f] border border-[#1a1a1a]"
            >
              <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${step.color} flex items-center justify-center text-white text-xs font-bold`}>
                {STEPS.indexOf(step) + 1}
              </div>
              <span className="text-sm font-medium text-white min-w-[100px]">{step.label}</span>
              {renderStatus(step.id)}
              <button
                onClick={() => handleRun(step.id)}
                disabled={!selectedClientId || running !== null}
                className="ml-2 p-2 rounded-lg bg-[#00ff88]/20 text-[#00ff88] hover:bg-[#00ff88]/30 disabled:opacity-50"
                title="Ejecutar"
              >
                {running === step.id ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Play className="w-4 h-4" />
                )}
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
