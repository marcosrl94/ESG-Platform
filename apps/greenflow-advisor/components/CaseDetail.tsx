import React, { useState } from 'react';
import { Case, RecommendationType, CaseInput } from '../types';
import { RecommendationCard } from './RecommendationCard';
import { TermSheet } from './TermSheet';
import { NewCaseForm } from './NewCaseForm';
import { ArrowLeft, Printer, Edit2, PlayCircle } from 'lucide-react';
import { ruleEngine } from '../services/ruleEngine';

interface CaseDetailProps {
  caseData: Case;
  onBack: () => void;
  onUpdate: (updatedCase: Case) => void;
}

export const CaseDetail: React.FC<CaseDetailProps> = ({ caseData, onBack, onUpdate }) => {
  const [view, setView] = useState<'analysis' | 'edit' | 'termsheet'>('analysis');
  const [tempCase, setTempCase] = useState<Case>(caseData);

  // Simple What-If simulator
  const handleRecalculate = (newInputs: CaseInput) => {
    const newRec = ruleEngine.evaluate(newInputs);
    const updated = {
        ...tempCase,
        inputs: newInputs,
        recommendation: newRec,
        status: 'Evaluated' as const,
        updatedAt: new Date().toISOString(),
        auditTrail: [...tempCase.auditTrail, {
            timestamp: new Date().toISOString(),
            user: 'RM_User',
            action: 'RECALCULATE',
            details: 'Updated inputs via What-If simulator'
        }]
    };
    onUpdate(updated);
    setView('analysis');
  };

  if (view === 'edit') {
      return <NewCaseForm initialData={caseData.inputs} onCancel={() => setView('analysis')} onSubmit={handleRecalculate} />;
  }

  if (view === 'termsheet') {
      return <TermSheet caseData={caseData} onBack={() => setView('analysis')} />;
  }

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <button onClick={onBack} className="flex items-center text-slate-500 hover:text-slate-800">
          <ArrowLeft size={18} className="mr-1" /> Back to Dashboard
        </button>
        <div className="flex gap-2">
           <button onClick={() => setView('edit')} className="flex items-center gap-2 px-4 py-2 border border-slate-300 rounded text-slate-700 hover:bg-slate-50 bg-white">
             <Edit2 size={16} /> What-If / Edit
           </button>
           <button onClick={() => setView('termsheet')} className="flex items-center gap-2 px-4 py-2 bg-slate-800 text-white rounded hover:bg-slate-900">
             <Printer size={16} /> Export Term Sheet
           </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Col: Case Context */}
        <div className="lg:col-span-1 space-y-6">
           <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
              <h3 className="text-lg font-bold text-slate-800 mb-4">Client Snapshot</h3>
              <div className="space-y-3 text-sm">
                  <div className="flex justify-between"><span className="text-slate-500">Name</span> <span className="font-medium">{caseData.inputs.clientName}</span></div>
                  <div className="flex justify-between"><span className="text-slate-500">Sector</span> <span className="font-medium">{caseData.inputs.sector}</span></div>
                  <div className="flex justify-between"><span className="text-slate-500">Amount</span> <span className="font-medium">€{caseData.inputs.amount}M</span></div>
                  <div className="flex justify-between"><span className="text-slate-500">Purpose</span> <span className="font-medium text-right w-1/2">{caseData.inputs.purpose}</span></div>
                  
                  <div className="border-t pt-3 mt-3">
                      <p className="text-xs font-semibold text-slate-500 mb-2 uppercase">Risk Profile</p>
                      <div className="grid grid-cols-2 gap-2 text-xs">
                          <div className="bg-slate-50 p-1 rounded">Trans: {caseData.inputs.esgProfile?.transitionRisk}/5</div>
                          <div className="bg-slate-50 p-1 rounded">Phys: {caseData.inputs.esgProfile?.physicalRisk}/5</div>
                          <div className="bg-slate-50 p-1 rounded">Nature: {caseData.inputs.esgProfile?.natureRisk}/5</div>
                          <div className="bg-slate-50 p-1 rounded">Soc: {caseData.inputs.esgProfile?.socialRisk}/5</div>
                      </div>
                  </div>
              </div>
           </div>

           <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
              <h3 className="text-lg font-bold text-slate-800 mb-4">Audit Trail</h3>
              <div className="space-y-4">
                  {caseData.auditTrail.map((entry, idx) => (
                      <div key={idx} className="relative pl-4 border-l-2 border-slate-200 pb-2">
                          <div className="text-xs text-slate-400 mb-1">{new Date(entry.timestamp).toLocaleTimeString()} - {entry.user}</div>
                          <div className="text-sm font-medium text-slate-700">{entry.action}</div>
                          <div className="text-xs text-slate-500">{entry.details}</div>
                      </div>
                  ))}
              </div>
           </div>
        </div>

        {/* Right Col: Recommendation Engine */}
        <div className="lg:col-span-2">
            {caseData.recommendation && (
                <RecommendationCard 
                    recommendation={caseData.recommendation} 
                    esgProfile={caseData.inputs.esgProfile}
                />
            )}
            
            {!caseData.recommendation && (
                <div className="h-full flex flex-col items-center justify-center bg-slate-100 rounded-lg border-2 border-dashed border-slate-300 p-12">
                    <p className="text-slate-500 mb-4">No analysis run yet.</p>
                    <button className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-full hover:bg-blue-700 shadow-lg"
                        onClick={() => handleRecalculate(caseData.inputs)}>
                        <PlayCircle /> Run Rule Engine
                    </button>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};