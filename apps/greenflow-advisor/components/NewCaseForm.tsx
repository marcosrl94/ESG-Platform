import React, { useState } from 'react';
import { CaseInput, ClientType, DealPurpose, ProductPreference, ESGRiskProfile } from '../types';
import { SECTORS, COUNTRIES, KPI_CATALOG } from '../data/catalogs';
import { ArrowLeft, Save, ShieldAlert } from 'lucide-react';

interface NewCaseFormProps {
  onCancel: () => void;
  onSubmit: (data: CaseInput) => void;
  initialData?: CaseInput; // For edit mode
}

export const NewCaseForm: React.FC<NewCaseFormProps> = ({ onCancel, onSubmit, initialData }) => {
  const [formData, setFormData] = useState<CaseInput>(initialData || {
    clientName: '',
    clientType: ClientType.CORPORATE,
    sector: SECTORS[0],
    country: COUNTRIES[0],
    revenue: 0,
    amount: 0,
    purpose: DealPurpose.GENERAL_CORPORATE,
    projectDescription: '',
    availableKPIs: [],
    preference: ProductPreference.MAX_SUSTAINABILITY,
    esgProfile: {
        transitionRisk: 3,
        physicalRisk: 2,
        natureRisk: 2,
        socialRisk: 2,
        governanceScore: 3
    }
  });

  const availableSectorKPIs = KPI_CATALOG[formData.sector] || [];

  const handleChange = (field: keyof CaseInput, value: string | number | ClientType | DealPurpose | ProductPreference | string[]) => {
    setFormData(prev => {
      // Validación básica
      if (field === 'amount' && value < 0) value = 0;
      if (field === 'revenue' && value < 0) value = 0;
      return { ...prev, [field]: value };
    });
  };

  const handleEsgChange = (field: keyof ESGRiskProfile, value: number) => {
      setFormData(prev => ({
          ...prev,
          esgProfile: {
              ...prev.esgProfile,
              [field]: value
          }
      }));
  };

  const handleKpiToggle = (kpiId: string) => {
    setFormData(prev => {
      const current = prev.availableKPIs;
      if (current.includes(kpiId)) return { ...prev, availableKPIs: current.filter(id => id !== kpiId) };
      return { ...prev, availableKPIs: [...current, kpiId] };
    });
  };

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <button onClick={onCancel} className="flex items-center text-slate-500 hover:text-slate-800 mb-6">
        <ArrowLeft size={18} className="mr-1" /> Back to Dashboard
      </button>

      <div className="bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden">
        <div className="bg-slate-50 px-8 py-4 border-b border-slate-200 flex justify-between items-center">
          <h2 className="text-xl font-bold text-slate-800">{initialData ? 'Edit Case Inputs' : 'New Structuring Request'}</h2>
          <span className="text-xs font-mono text-slate-400">ID: AUTO-GEN</span>
        </div>

        <div className="p-8 space-y-8">
          {/* Section 1: Client Info */}
          <div>
            <h3 className="text-sm font-semibold text-blue-600 uppercase tracking-wide mb-4">Client Profile</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <InputGroup label="Client Name">
                <input type="text" className="w-full border border-slate-300 rounded p-2" 
                  value={formData.clientName} onChange={e => handleChange('clientName', e.target.value)} />
              </InputGroup>
              <InputGroup label="Client Type">
                <select className="w-full border border-slate-300 rounded p-2"
                  value={formData.clientType} onChange={e => handleChange('clientType', e.target.value as ClientType)}>
                  {Object.values(ClientType).map(v => <option key={v} value={v}>{v}</option>)}
                </select>
              </InputGroup>
              <InputGroup label="Sector">
                <select className="w-full border border-slate-300 rounded p-2"
                  value={formData.sector} onChange={e => handleChange('sector', e.target.value)}>
                  {SECTORS.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </InputGroup>
              <InputGroup label="Annual Revenue (€M)">
                <input type="number" className="w-full border border-slate-300 rounded p-2" 
                  value={formData.revenue} onChange={e => handleChange('revenue', Number(e.target.value))} />
              </InputGroup>
            </div>
          </div>

          {/* Section 2: ESG Risk Overlay */}
          <div className="bg-slate-50 p-6 rounded-lg border border-slate-200">
             <div className="flex items-center gap-2 mb-4">
                 <ShieldAlert className="text-amber-500" />
                 <h3 className="text-sm font-semibold text-slate-800 uppercase tracking-wide">ESG Risk Characterization (Overlay)</h3>
             </div>
             <p className="text-xs text-slate-500 mb-6">Characterize the client's material exposure. Score 1 (Low Risk/High Perf) to 5 (Critical Risk/Low Perf).</p>
             
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
                 <RiskSlider label="Transition Risk" value={formData.esgProfile.transitionRisk} onChange={(v) => handleEsgChange('transitionRisk', v)} />
                 <RiskSlider label="Physical Risk" value={formData.esgProfile.physicalRisk} onChange={(v) => handleEsgChange('physicalRisk', v)} />
                 <RiskSlider label="Nature Capital" value={formData.esgProfile.natureRisk} onChange={(v) => handleEsgChange('natureRisk', v)} />
                 <RiskSlider label="Social Risk" value={formData.esgProfile.socialRisk} onChange={(v) => handleEsgChange('socialRisk', v)} />
                 <RiskSlider label="Gov. Score (Inv)" value={formData.esgProfile.governanceScore} onChange={(v) => handleEsgChange('governanceScore', v)} />
             </div>
          </div>

          {/* Section 3: Deal Info */}
          <div className="border-t border-slate-100 pt-6">
            <h3 className="text-sm font-semibold text-blue-600 uppercase tracking-wide mb-4">Transaction Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <InputGroup label="Amount (€M)">
                <input type="number" className="w-full border border-slate-300 rounded p-2" 
                  value={formData.amount} onChange={e => handleChange('amount', Number(e.target.value))} />
              </InputGroup>
              <InputGroup label="Use of Proceeds (Purpose)">
                <select className="w-full border border-slate-300 rounded p-2"
                  value={formData.purpose} onChange={e => handleChange('purpose', e.target.value as DealPurpose)}>
                  {Object.values(DealPurpose).map(v => <option key={v} value={v}>{v}</option>)}
                </select>
              </InputGroup>
            </div>
            <div className="mt-4">
              <InputGroup label="Project Description / UoP Details">
                <textarea className="w-full border border-slate-300 rounded p-2 h-24" 
                  placeholder="Describe the asset, project, or general need..."
                  value={formData.projectDescription} onChange={e => handleChange('projectDescription', e.target.value)} />
              </InputGroup>
            </div>
          </div>

          {/* Section 4: ESG Data & Preferences */}
          <div className="border-t border-slate-100 pt-6">
            <h3 className="text-sm font-semibold text-blue-600 uppercase tracking-wide mb-4">Data & Preferences</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Available Data (KPIs tracked)</label>
                <div className="bg-slate-50 border border-slate-200 rounded p-3 h-32 overflow-y-auto">
                   {availableSectorKPIs.length === 0 ? <p className="text-xs text-slate-400">Select a sector to see typical KPIs</p> : 
                    availableSectorKPIs.map(kpi => (
                      <label key={kpi.id} className="flex items-center gap-2 mb-2 cursor-pointer">
                        <input type="checkbox" 
                          checked={formData.availableKPIs.includes(kpi.id)}
                          onChange={() => handleKpiToggle(kpi.id)}
                        />
                        <span className="text-sm text-slate-600">{kpi.name}</span>
                      </label>
                    ))
                   }
                </div>
              </div>
              <InputGroup label="Structuring Preference">
                <select className="w-full border border-slate-300 rounded p-2"
                  value={formData.preference} onChange={e => handleChange('preference', e.target.value as ProductPreference)}>
                  {Object.values(ProductPreference).map(v => <option key={v} value={v}>{v}</option>)}
                </select>
              </InputGroup>
            </div>
          </div>

        </div>

        <div className="bg-slate-50 p-4 flex justify-end gap-3 border-t border-slate-200">
          <button onClick={onCancel} className="px-4 py-2 text-slate-600 hover:text-slate-800 font-medium">Cancel</button>
          <button 
            onClick={() => {
              // Validación antes de enviar
              if (!formData.clientName.trim()) {
                alert('Por favor ingrese el nombre del cliente');
                return;
              }
              if (formData.amount <= 0) {
                alert('El monto debe ser mayor a 0');
                return;
              }
              onSubmit(formData);
            }} 
            className="px-6 py-2 bg-blue-600 text-white rounded font-medium hover:bg-blue-700 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={!formData.clientName.trim() || formData.amount <= 0}
          >
            <Save size={18} />
            Evaluate & Save
          </button>
        </div>
      </div>
    </div>
  );
};

const InputGroup = ({ label, children }: { label: string, children?: React.ReactNode }) => (
  <div className="mb-2">
    <label className="block text-sm font-medium text-slate-700 mb-1">{label}</label>
    {children}
  </div>
);

const RiskSlider = ({ label, value, onChange }: { label: string, value: number, onChange: (v: number) => void }) => {
    // 1: Low Risk (Green), 5: Critical (Red)
    const colorClass = value <= 2 ? 'bg-green-500' : value === 3 ? 'bg-yellow-500' : 'bg-red-500';
    return (
        <div className="flex flex-col">
            <div className="flex justify-between mb-1">
                <label className="text-xs font-semibold text-slate-600">{label}</label>
                <span className="text-xs font-bold text-slate-800">{value} / 5</span>
            </div>
            <input 
                type="range" min="1" max="5" step="1" 
                value={value} 
                onChange={(e) => onChange(Number(e.target.value))}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
            />
            <div className={`mt-2 h-1 w-full rounded-full ${colorClass}`}></div>
            <span className="text-[10px] text-slate-400 mt-1">
                {value === 1 ? 'Low Risk' : value === 5 ? 'Critical' : 'Medium'}
            </span>
        </div>
    );
}