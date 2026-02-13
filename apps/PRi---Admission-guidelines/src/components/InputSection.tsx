import React, { useState, useEffect } from 'react';
import { AssetData } from '../domain/types';
import { SCENARIO_PRESETS } from '../domain/constants';
import { extractTextFromFiles } from '../services/ai/documentExtractor';
import { Play, RotateCcw, Building2, MapPin, DollarSign, Sprout, ArrowRight, ArrowLeft, CheckCircle2, FileText, X } from 'lucide-react';

export interface AnalyzePayload {
  data: AssetData;
  documentContext?: string;
}

interface InputSectionProps {
  onAnalyze: (payload: AnalyzePayload) => void | Promise<void>;
  isLoading: boolean;
  initialData?: AssetData | null;
}

export const InputSection: React.FC<InputSectionProps> = ({ onAnalyze, isLoading, initialData }) => {
  const [formData, setFormData] = useState<AssetData>(initialData || SCENARIO_PRESETS[0].data);
  const [step, setStep] = useState(1);
  const [documentFiles, setDocumentFiles] = useState<File[]>([]);

  useEffect(() => {
    if (initialData) {
      setFormData(initialData);
    }
  }, [initialData]);

  const handlePresetClick = (presetData: AssetData) => {
    setFormData(presetData);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'loanAmount' || name === 'currentEbitda' || name === 'currentDebt' 
        ? parseFloat(value) 
        : value
    }));
  };

  const handleNext = () => setStep(2);
  const handleBack = () => setStep(1);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    let documentContext: string | undefined;
    if (documentFiles.length > 0) {
      try {
        documentContext = await extractTextFromFiles(documentFiles);
      } catch (err) {
        console.warn('Document extraction failed:', err);
        alert('Could not extract text from some documents. Proceeding without RAG context.');
      }
    }
    await onAnalyze({ data: formData, documentContext });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setDocumentFiles(files);
  };

  const removeFile = (index: number) => {
    setDocumentFiles((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700 overflow-hidden max-w-5xl mx-auto">
      <div className="bg-slate-900 px-8 py-6">
        <div className="flex justify-between items-center mb-6">
            <h2 className="text-white font-bold text-xl flex items-center gap-2">
            <Building2 className="w-6 h-6 text-blue-400" />
            New Risk Assessment
            </h2>
            <div className="flex gap-2">
                <span className={`h-2 w-12 rounded-full transition-colors ${step >= 1 ? 'bg-blue-500' : 'bg-slate-700'}`}></span>
                <span className={`h-2 w-12 rounded-full transition-colors ${step >= 2 ? 'bg-blue-500' : 'bg-slate-700'}`}></span>
            </div>
        </div>
        
        {step === 1 && (
            <div className="animate-in slide-in-from-top duration-300">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 block">Quick Load Scenario</label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {SCENARIO_PRESETS.map((preset) => (
                    <button
                        key={preset.id}
                        type="button"
                        onClick={() => handlePresetClick(preset.data)}
                        className={`text-sm px-4 py-3 rounded-lg border transition-all duration-200 text-left flex flex-col gap-1 relative overflow-hidden group
                        ${JSON.stringify(formData) === JSON.stringify(preset.data)
                            ? 'border-blue-500 bg-blue-600 text-white ring-1 ring-blue-500 shadow-lg' 
                            : 'border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700'
                        }`}
                    >
                        <span className="font-bold relative z-10">{preset.label.split(' - ')[0]}</span>
                        <span className={`text-xs relative z-10 ${JSON.stringify(formData) === JSON.stringify(preset.data) ? 'text-blue-100' : 'text-slate-500'}`}>{preset.label.split(' - ')[1]}</span>
                        {JSON.stringify(formData) === JSON.stringify(preset.data) && (
                            <CheckCircle2 className="absolute right-2 top-2 w-4 h-4 text-blue-300 opacity-50" />
                        )}
                    </button>
                    ))}
                </div>
            </div>
        )}
      </div>
      
      <div className="p-8">
        <form onSubmit={handleSubmit} className="min-h-[300px] flex flex-col justify-between">
          
          {step === 1 && (
              <div className="space-y-6 fade-in">
                <div className="flex items-center gap-3 border-b border-slate-100 dark:border-slate-700 pb-2 mb-6">
                    <div className="bg-blue-100 dark:bg-blue-900/50 p-2 rounded-lg text-blue-600 dark:text-blue-400">
                        <MapPin className="w-5 h-5" />
                    </div>
                    <div>
                        <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200">Asset Identity</h3>
                        <p className="text-sm text-slate-500 dark:text-slate-400">Define the physical collateral and location.</p>
                    </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Company Name</label>
                        <input required type="text" name="companyName" value={formData.companyName} onChange={handleChange} className="w-full px-4 py-3 rounded-lg border border-slate-300 dark:border-slate-600 focus:ring-2 focus:ring-cyan-500 outline-none transition-shadow bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100" placeholder="e.g. Solar Corp" />
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Location (City, Country)</label>
                        <div className="relative">
                            <MapPin className="absolute left-3 top-3.5 w-4 h-4 text-slate-400" />
                            <input required type="text" name="location" value={formData.location} onChange={handleChange} className="w-full pl-10 px-4 py-3 rounded-lg border border-slate-300 dark:border-slate-600 focus:ring-2 focus:ring-cyan-500 outline-none transition-shadow bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100" placeholder="e.g. Seville, Spain" />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Sector</label>
                        <select name="sector" value={formData.sector} onChange={handleChange} className="w-full px-4 py-3 rounded-lg border border-slate-300 dark:border-slate-600 focus:ring-2 focus:ring-cyan-500 outline-none bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100">
                            <option>Agriculture</option>
                            <option>Energy</option>
                            <option>Real Estate</option>
                            <option>Hospitality</option>
                            <option>Logistics</option>
                            <option>Manufacturing</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Asset Type</label>
                        <input required type="text" name="assetType" value={formData.assetType} onChange={handleChange} className="w-full px-4 py-3 rounded-lg border border-slate-300 dark:border-slate-600 focus:ring-2 focus:ring-cyan-500 outline-none transition-shadow bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100" placeholder="e.g. Warehouse" />
                    </div>
                </div>
              </div>
          )}

          {step === 2 && (
             <div className="space-y-6 fade-in">
                <div className="flex items-center gap-3 border-b border-slate-100 dark:border-slate-700 pb-2 mb-6">
                    <div className="bg-green-100 dark:bg-green-900/50 p-2 rounded-lg text-green-600 dark:text-green-400">
                        <DollarSign className="w-5 h-5" />
                    </div>
                    <div>
                        <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200">Financial Profile</h3>
                        <p className="text-sm text-slate-500 dark:text-slate-400">Input base-case metrics for stress testing.</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="md:col-span-3">
                        <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Requested Loan Amount (M€)</label>
                        <div className="relative">
                            <span className="absolute left-4 top-3.5 text-slate-400 font-bold">€</span>
                            <input required type="number" step="0.1" name="loanAmount" value={formData.loanAmount} onChange={handleChange} className="w-full pl-8 px-4 py-3 rounded-lg border border-slate-300 dark:border-slate-600 focus:ring-2 focus:ring-cyan-500 outline-none text-lg font-semibold bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100" />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Current EBITDA (M€)</label>
                        <input required type="number" step="0.1" name="currentEbitda" value={formData.currentEbitda} onChange={handleChange} className="w-full px-4 py-3 rounded-lg border border-slate-300 dark:border-slate-600 focus:ring-2 focus:ring-cyan-500 outline-none bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100" />
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Current Debt (M€)</label>
                        <input required type="number" step="0.1" name="currentDebt" value={formData.currentDebt} onChange={handleChange} className="w-full px-4 py-3 rounded-lg border border-slate-300 dark:border-slate-600 focus:ring-2 focus:ring-cyan-500 outline-none bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100" />
                    </div>
                    <div className="flex flex-col justify-end pb-3">
                        <div className="text-sm text-slate-500 dark:text-slate-400 font-medium">Initial Leverage:</div>
                        <div className="text-2xl font-bold text-slate-800 dark:text-slate-200">{(formData.currentDebt / formData.currentEbitda).toFixed(2)}x</div>
                    </div>
                </div>

                <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-200 dark:border-slate-700 mt-4 flex gap-4 items-start">
                     <Sprout className="w-6 h-6 text-green-600 shrink-0 mt-0.5" />
                     <div className="text-sm text-slate-600 dark:text-slate-400">
                        <strong>Ready to Analyze:</strong> The AI Engine will simulate climate hazards for {formData.location} and project their impact on the {formData.currentEbitda}M€ EBITDA based on {formData.sector} vulnerability curves.
                     </div>
                </div>

                {/* RAG: Document upload for context */}
                <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-100 dark:border-blue-800">
                  <div className="flex items-center gap-2 mb-2">
                    <FileText className="w-4 h-4 text-blue-600" />
                    <span className="text-sm font-bold text-slate-800 dark:text-slate-200">Supporting Documents (optional)</span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mb-3">
                    Upload PDFs or TXT reports (e.g. technical studies, vulnerability assessments). The AI will use them as context to enrich the analysis.
                  </p>
                  <input
                    type="file"
                    accept=".pdf,.txt,application/pdf,text/plain"
                    multiple
                    onChange={handleFileChange}
                    className="block w-full text-sm text-slate-600 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-blue-600 file:text-white file:font-medium hover:file:bg-blue-700"
                  />
                  {documentFiles.length > 0 && (
                    <ul className="mt-2 space-y-1 text-xs text-slate-600 dark:text-slate-400">
                      {documentFiles.map((f, i) => (
                        <li key={i} className="flex items-center justify-between">
                          <span className="truncate max-w-[200px]">{f.name}</span>
                          <button type="button" onClick={() => removeFile(i)} className="text-red-500 hover:text-red-700">
                            <X className="w-3 h-3" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
             </div>
          )}

          <div className="pt-8 mt-4 border-t border-slate-100 dark:border-slate-700 flex justify-between items-center">
             {step === 1 ? (
                 <button
                    type="button"
                    onClick={() => setFormData(SCENARIO_PRESETS[0].data)}
                    className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 text-sm font-medium flex items-center gap-2"
                 >
                    <RotateCcw className="w-3 h-3" /> Reset Defaults
                 </button>
             ) : (
                <button
                    type="button"
                    onClick={handleBack}
                    className="px-6 py-3 text-slate-600 dark:text-slate-300 font-bold hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors flex items-center gap-2"
                >
                    <ArrowLeft className="w-4 h-4" /> Back
                </button>
             )}

             {step === 1 ? (
                <button
                    type="button"
                    onClick={handleNext}
                    className="bg-slate-900 hover:bg-blue-600 text-white px-8 py-3 rounded-lg font-bold shadow-lg transition-all flex items-center gap-2 ml-auto"
                >
                    Next Step <ArrowRight className="w-4 h-4" />
                </button>
             ) : (
                <button
                    type="submit"
                    disabled={isLoading}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg font-bold shadow-lg shadow-blue-600/30 transition-all flex items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                >
                {isLoading ? (
                    <>Processing...</>
                ) : (
                    <>
                    <Play className="w-4 h-4 fill-current" />
                    Run AI Risk Engine
                    </>
                )}
                </button>
             )}
          </div>
        </form>
      </div>
    </div>
  );
};
