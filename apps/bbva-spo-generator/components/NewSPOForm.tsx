import React, { useState, useEffect } from 'react';
import { SPORequest, ProductType, AgentType, BankSegment, MaterialityPoint, AnalysisResult, SustainabilityLabel, DocumentType, SPODocument, DetailedKPI, SPT, CompanyProfile } from '../types';
import { analyzeDocument, generateSPO, getDocumentAnalysis, getSPO, getUnifiedCompanies } from '../services/api';
import { wsService } from '../services/websocket';
import { Upload, ChevronRight, Check, Loader2, BarChart2, DollarSign, AlertCircle, FileText, Trash2, Plus } from 'lucide-react';
import { ResponsiveContainer, ScatterChart, Scatter, XAxis, YAxis, Tooltip, Cell, ReferenceLine, LineChart, Line, CartesianGrid, Legend } from 'recharts';

interface NewSPOFormProps {
  onCancel: () => void;
  onComplete: (request: SPORequest) => void;
}

const STEPS = ['Company Profile', 'Deal Structure', 'Documents & Data', 'KPIs & Targets', 'Opinion Review'];

const PRINCIPLES_OPTIONS = ['SLLP 2023', 'GLP 2023', 'SBG', 'Climate Transition Finance Handbook'];

export const NewSPOForm: React.FC<NewSPOFormProps> = ({ onCancel, onComplete }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<AnalysisResult[]>([]);
  
  // State for document management
  const [docType, setDocType] = useState<DocumentType>(DocumentType.STRATEGY);
  const [docContent, setDocContent] = useState('');
  const [docName, setDocName] = useState('');
  
  // State for async operations
  const [documentJobs, setDocumentJobs] = useState<Map<string, { jobId: string; progress: number }>>(new Map());
  const [spoJobId, setSpoJobId] = useState<string | null>(null);
  const [spoProgress, setSpoProgress] = useState(0);
  
  // Initialize WebSocket
  useEffect(() => {
    wsService.connect();
    
    // Listen for document analysis updates
    wsService.on('document:progress', (data: { jobId: string; progress: number }) => {
      setDocumentJobs(prev => {
        const newMap = new Map(prev);
        const existing = newMap.get(data.jobId);
        if (existing) {
          newMap.set(data.jobId, { ...existing, progress: data.progress });
        }
        return newMap;
      });
    });
    
    wsService.on('document:completed', async (data: { jobId: string; result: any }) => {
      const job = documentJobs.get(data.jobId);
      if (job && data.result) {
        setAiAnalysis(prev => [...prev, data.result.analysis]);
        setDocumentJobs(prev => {
          const newMap = new Map(prev);
          newMap.delete(data.jobId);
          return newMap;
        });
      }
    });
    
    wsService.on('document:failed', (data: { jobId: string; error: string }) => {
      console.error('Document analysis failed:', data.error);
      setDocumentJobs(prev => {
        const newMap = new Map(prev);
        newMap.delete(data.jobId);
        return newMap;
      });
    });
    
    // Listen for SPO generation updates
    wsService.on('spo:progress', (data: { jobId: string; progress: number }) => {
      if (data.jobId === spoJobId) {
        setSpoProgress(data.progress);
      }
    });
    
    wsService.on('spo:completed', async (data: { jobId: string; result: any }) => {
      if (data.jobId === spoJobId && data.result) {
        const finalRequest: SPORequest = {
          ...request as SPORequest,
          id: data.result.spoId,
          generatedOpinion: data.result.generatedOpinion,
          status: 'Completed'
        };
        setIsLoading(false);
        setSpoJobId(null);
        onComplete(finalRequest);
      }
    });
    
    wsService.on('spo:failed', (data: { jobId: string; error: string }) => {
      if (data.jobId === spoJobId) {
        console.error('SPO generation failed:', data.error);
        setIsLoading(false);
        setSpoJobId(null);
        alert('Error generando SPO: ' + data.error);
      }
    });
    
    return () => {
      // Cleanup listeners if needed
    };
  }, [spoJobId, documentJobs]);

  const [companies, setCompanies] = useState<CompanyProfile[]>([]);
  useEffect(() => {
    getUnifiedCompanies().then((r) => setCompanies(r.items ?? []));
  }, []);

  // Complex Form State
  const [request, setRequest] = useState<Partial<SPORequest>>({
    company: {
      name: '',
      description: '',
      sector: '',
      industryContext: '',
      sustainabilityStrategy: ''
    },
    deal: {
      segment: BankSegment.ENTERPRISE,
      bankingProduct: '',
      productType: ProductType.KPI_LINKED,
      sustainabilityLabel: SustainabilityLabel.GREEN,
      taxonomyAlignment: 0,
      greenium: 0,
      principles: [],
      financialCharacteristics: '',
      sdgs: []
    },
    kpis: [
      { 
        id: '1', 
        name: 'GHG Emissions (Scope 1+2)', 
        unit: 'tCO2e',
        rationale: 'Material for the sector.',
        baselineYear: 2023, 
        baselineValue: 1000, 
        spts: [
            { year: 2025, value: 900, ambition: 'Aligned' },
            { year: 2030, value: 600, ambition: 'Ambitious' }
        ]
      }
    ],
    documents: [],
    materiality: [],
    status: 'Draft'
  });

  // Helper to update deeply nested state
  const updateCompany = (field: string, value: string) => {
    setRequest(prev => ({ ...prev, company: { ...prev.company!, [field]: value } }));
  };
  const updateDeal = (field: string, value: any) => {
    setRequest(prev => ({ ...prev, deal: { ...prev.deal!, [field]: value } }));
  };

  const handleDocumentAdd = async () => {
    if (!docContent || !docName) return;
    setIsLoading(true);
    
    try {
      // Enviar documento al backend para análisis
      const response = await analyzeDocument({
        documentText: docContent,
        productType: request.deal?.productType || ProductType.KPI_LINKED,
        documentName: docName,
        documentType: docType
      });
      
      // Guardar documento localmente
      const newDoc: SPODocument = {
        id: response.documentId,
        name: docName,
        type: docType,
        content: docContent,
        uploadDate: new Date().toISOString()
      };
      
      setRequest(prev => ({...prev, documents: [...(prev.documents || []), newDoc]}));
      
      // Suscribirse a updates del job
      wsService.subscribeToJob(response.jobId);
      setDocumentJobs(prev => new Map(prev).set(response.jobId, { jobId: response.jobId, progress: 0 }));
      
      setDocContent('');
      setDocName('');
    } catch(e) {
      console.error('Error analizando documento:', e);
      alert('Error al analizar documento: ' + (e instanceof Error ? e.message : 'Error desconocido'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateFinal = async () => {
    if (!request.company || !request.deal || !request.kpis) {
      alert('Por favor completa todos los campos requeridos');
      return;
    }
    
    setIsLoading(true);
    setSpoProgress(0);
    
    try {
      // Preparar datos para el backend
      const kpisForAPI = request.kpis.map(kpi => ({
        name: kpi.name,
        unit: kpi.unit,
        rationale: kpi.rationale,
        baselineValue: kpi.baselineValue,
        baselineYear: kpi.baselineYear,
        spts: kpi.spts.map(spt => ({
          year: spt.year,
          value: spt.value,
          ambition: spt.ambition
        }))
      }));
      
      const documentsForAPI = (request.documents || []).map(doc => ({
        name: doc.name,
        type: doc.type,
        content: doc.content
      }));
      
      // Enviar solicitud al backend
      const response = await generateSPO({
        company: request.company,
        deal: {
          segment: request.deal.segment,
          bankingProduct: request.deal.bankingProduct,
          productType: request.deal.productType,
          sustainabilityLabel: request.deal.sustainabilityLabel,
          taxonomyAlignment: request.deal.taxonomyAlignment,
          greenium: request.deal.greenium,
          principles: request.deal.principles,
          financialCharacteristics: request.deal.financialCharacteristics,
          sdgs: request.deal.sdgs
        },
        kpis: kpisForAPI,
        analysisResults: aiAnalysis,
        documents: documentsForAPI,
        generateDeepAnalysis: true
      });
      
      // Suscribirse a updates del job
      setSpoJobId(response.jobId);
      wsService.subscribeToJob(response.jobId);
      
      // El resultado llegará vía WebSocket en el listener 'spo:completed'
      
    } catch(e) {
      console.error('Error generando SPO:', e);
      setIsLoading(false);
      alert('Error generando SPO: ' + (e instanceof Error ? e.message : 'Error desconocido'));
    }
  };

  // --- Render Steps ---

  const renderStep1_Company = () => (
    <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
       <h3 className="text-lg font-semibold text-bbva-navy border-b pb-2">Company Profile & Strategy</h3>
       {companies.length > 0 && (
         <div>
           <label className="block text-sm font-medium text-gray-700 mb-1">Cargar compañía existente (plataforma unificada)</label>
           <select
             className="w-full max-w-md border rounded-lg p-3 bg-white"
             value=""
             onChange={(e) => {
               const c = companies.find((x) => (x.id || x.name) === e.target.value);
               if (c) {
                 setRequest((prev) => ({
                   ...prev,
                   company: {
                     ...prev?.company,
                     name: c.name,
                     description: c.description ?? '',
                     sector: c.sector ?? '',
                     industryContext: c.industryContext ?? '',
                     sustainabilityStrategy: c.sustainabilityStrategy ?? '',
                   },
                 }));
               }
             }}
           >
             <option value="">-- Seleccionar compañía --</option>
             {companies.map((c) => (
               <option key={c.id ?? c.name} value={c.id ?? c.name}>{c.name}</option>
             ))}
           </select>
         </div>
       )}
       <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
                <label className="block text-sm font-medium text-gray-700">Company Name</label>
                <input value={request.company?.name} onChange={e => updateCompany('name', e.target.value)} className="w-full border rounded-lg p-3" placeholder="Grupo Fernando Corral" />
            </div>
             <div>
                <label className="block text-sm font-medium text-gray-700">Sector</label>
                <input value={request.company?.sector} onChange={e => updateCompany('sector', e.target.value)} className="w-full border rounded-lg p-3" placeholder="Meat Byproduct Valorization" />
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700">Description</label>
                <textarea value={request.company?.description} onChange={e => updateCompany('description', e.target.value)} className="w-full border rounded-lg p-3" rows={3} placeholder="History, activities..." />
            </div>
          </div>
          <div className="space-y-4">
             <div>
                <label className="block text-sm font-medium text-gray-700">Industry Context</label>
                <textarea value={request.company?.industryContext} onChange={e => updateCompany('industryContext', e.target.value)} className="w-full border rounded-lg p-3" rows={4} placeholder="Key ESG challenges in the sector (e.g. Circular economy, emissions)..." />
            </div>
             <div>
                <label className="block text-sm font-medium text-gray-700">Sustainability Strategy</label>
                <textarea value={request.company?.sustainabilityStrategy} onChange={e => updateCompany('sustainabilityStrategy', e.target.value)} className="w-full border rounded-lg p-3" rows={4} placeholder="Internal policies, ISO certifications, HR policies..." />
            </div>
          </div>
       </div>
    </div>
  );

  const renderStep2_Deal = () => (
    <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
        <h3 className="text-lg font-semibold text-bbva-navy border-b pb-2">Deal Structure</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
             <div>
                <label className="block text-sm font-medium text-gray-700">Bank Segment</label>
                <select value={request.deal?.segment} onChange={e => updateDeal('segment', e.target.value)} className="w-full border rounded-lg p-3 bg-white">
                    {Object.values(BankSegment).map(s => <option key={s} value={s}>{s}</option>)}
                </select>
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700">Product</label>
                <input value={request.deal?.bankingProduct} onChange={e => updateDeal('bankingProduct', e.target.value)} className="w-full border rounded-lg p-3" placeholder="Syndicated Loan" />
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700">Instrument Type</label>
                <select value={request.deal?.productType} onChange={e => updateDeal('productType', e.target.value)} className="w-full border rounded-lg p-3 bg-white">
                    {Object.values(ProductType).map(s => <option key={s} value={s}>{s}</option>)}
                </select>
            </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Framework Principles</label>
                <div className="flex flex-wrap gap-2">
                    {PRINCIPLES_OPTIONS.map(p => (
                        <button key={p} 
                            onClick={() => {
                                const current = request.deal?.principles || [];
                                const next = current.includes(p) ? current.filter(x => x !== p) : [...current, p];
                                updateDeal('principles', next);
                            }}
                            className={`px-3 py-1 text-xs border rounded-full ${request.deal?.principles?.includes(p) ? 'bg-bbva-blue text-white' : 'bg-gray-50'}`}>
                            {p}
                        </button>
                    ))}
                </div>
            </div>
             <div>
                <label className="block text-sm font-medium text-gray-700">Financial Characteristics</label>
                <textarea value={request.deal?.financialCharacteristics} onChange={e => updateDeal('financialCharacteristics', e.target.value)} className="w-full border rounded-lg p-3" rows={2} placeholder="Margin ratchet mechanism..." />
            </div>
        </div>

        <div className="bg-gray-50 p-4 rounded-lg">
            <h4 className="text-sm font-bold text-gray-700 mb-2">Sustainability Classification</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                 <select value={request.deal?.sustainabilityLabel} onChange={e => updateDeal('sustainabilityLabel', e.target.value)} className="border rounded p-2 text-sm bg-white">
                    {Object.values(SustainabilityLabel).map(s => <option key={s} value={s}>{s}</option>)}
                </select>
                <div className="flex items-center gap-2">
                    <span className="text-sm">Taxonomy:</span>
                    <input type="number" value={request.deal?.taxonomyAlignment} onChange={e => updateDeal('taxonomyAlignment', Number(e.target.value))} className="w-20 border rounded p-2 text-sm" placeholder="%" />
                    <span className="text-sm">%</span>
                </div>
                <div className="flex items-center gap-2">
                    <span className="text-sm">Greenium:</span>
                    <input type="number" value={request.deal?.greenium} onChange={e => updateDeal('greenium', Number(e.target.value))} className="w-20 border rounded p-2 text-sm" placeholder="bps" />
                    <span className="text-sm">bps</span>
                </div>
            </div>
        </div>
    </div>
  );

  const renderStep3_Docs = () => (
    <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
        <h3 className="text-lg font-semibold text-bbva-navy border-b pb-2">Documents & Evidence</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-1 space-y-4">
                <div className="bg-white p-4 border rounded-lg shadow-sm">
                    <h4 className="font-medium text-bbva-blue mb-3">Add Document</h4>
                    <input value={docName} onChange={e => setDocName(e.target.value)} className="w-full border rounded p-2 mb-2 text-sm" placeholder="Document Name" />
                    <select value={docType} onChange={e => setDocType(e.target.value as DocumentType)} className="w-full border rounded p-2 mb-2 text-sm bg-white">
                        {Object.values(DocumentType).map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                    <textarea value={docContent} onChange={e => setDocContent(e.target.value)} className="w-full border rounded p-2 mb-2 text-sm h-32 font-mono" placeholder="Paste text content here..." />
                    <button onClick={handleDocumentAdd} disabled={isLoading || !docContent} className="w-full bg-bbva-lightblue text-white py-2 rounded text-sm font-bold flex justify-center items-center gap-2">
                        {isLoading ? <Loader2 className="animate-spin h-4 w-4" /> : <Plus size={16} />}
                        Analyze & Add
                    </button>
                    {documentJobs.size > 0 && (
                      <div className="mt-2 text-xs text-gray-500">
                        {documentJobs.size} documento(s) procesándose...
                      </div>
                    )}
                </div>
            </div>
            
            <div className="md:col-span-2">
                <h4 className="font-medium text-gray-700 mb-3">Document Library</h4>
                {request.documents?.length === 0 ? (
                    <div className="text-center p-8 border-2 border-dashed rounded-lg text-gray-400">No documents added yet.</div>
                ) : (
                    <div className="space-y-3">
                        {request.documents?.map(doc => (
                            <div key={doc.id} className="flex justify-between items-start p-3 bg-white border rounded shadow-sm">
                                <div className="flex items-start gap-3">
                                    <div className="bg-blue-50 p-2 rounded"><FileText className="text-bbva-blue h-5 w-5" /></div>
                                    <div>
                                        <p className="font-semibold text-sm text-bbva-navy">{doc.name}</p>
                                        <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">{doc.type}</span>
                                        <p className="text-xs text-gray-400 mt-1">{doc.uploadDate.split('T')[0]}</p>
                                    </div>
                                </div>
                                <button className="text-red-400 hover:text-red-600"><Trash2 size={16}/></button>
                            </div>
                        ))}
                    </div>
                )}

                {/* AI Findings Summary */}
                {aiAnalysis.length > 0 && (
                    <div className="mt-6">
                        <h4 className="font-medium text-gray-700 mb-3">AI Findings Summary</h4>
                        <div className="bg-bbva-coolgray p-4 rounded-lg text-sm space-y-2">
                            {aiAnalysis.map((a, i) => (
                                <div key={i} className="border-b border-gray-200 pb-2 last:border-0">
                                    <p className="font-semibold text-bbva-blue">Analysis {i+1}:</p>
                                    <p className="text-gray-700 mb-1">{a.summary}</p>
                                    {a.detectedRisks.length > 0 && (
                                        <p className="text-red-600 text-xs">Risks: {a.detectedRisks.join(', ')}</p>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    </div>
  );

  const renderStep4_KPIs = () => (
      <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
          <h3 className="text-lg font-semibold text-bbva-navy border-b pb-2">KPIs & SPT Calibration</h3>
          <p className="text-sm text-gray-500">Define the Key Performance Indicators and their trajectory targets (SPTs) over time.</p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* KPI Edit List (Simplified for demo) */}
              <div className="space-y-4">
                  {request.kpis?.map((kpi, index) => (
                      <div key={index} className="border p-4 rounded-lg bg-white shadow-sm">
                          <div className="flex justify-between mb-2">
                              <h4 className="font-bold text-bbva-blue">{kpi.name}</h4>
                              <span className="text-xs bg-gray-100 px-2 py-1 rounded">{kpi.unit}</span>
                          </div>
                          <p className="text-xs text-gray-600 mb-3 italic">{kpi.rationale}</p>
                          <div className="bg-gray-50 p-2 rounded text-sm">
                              <div className="flex justify-between font-semibold border-b pb-1 mb-1">
                                  <span>Year</span>
                                  <span>Target</span>
                                  <span>Ambition</span>
                              </div>
                              <div className="flex justify-between text-gray-700 py-1">
                                  <span>{kpi.baselineYear} (Base)</span>
                                  <span>{kpi.baselineValue}</span>
                                  <span>-</span>
                              </div>
                              {kpi.spts.map((spt, i) => (
                                  <div key={i} className="flex justify-between text-gray-700 py-1">
                                      <span>{spt.year}</span>
                                      <span>{spt.value}</span>
                                      <span className={`text-xs px-1 rounded ${spt.ambition.includes('Very') ? 'bg-green-100 text-green-800' : 'bg-blue-50 text-blue-800'}`}>{spt.ambition}</span>
                                  </div>
                              ))}
                          </div>
                      </div>
                  ))}
                  <button className="w-full border-2 border-dashed border-gray-300 p-3 rounded-lg text-gray-400 hover:border-bbva-blue hover:text-bbva-blue transition-colors flex items-center justify-center gap-2">
                      <Plus size={16} /> Add Another KPI
                  </button>
              </div>

              {/* Chart Visualization */}
              <div className="bg-white p-4 border rounded-lg h-80">
                  <h4 className="text-sm font-bold text-gray-700 mb-4 text-center">Trajectory Analysis</h4>
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={[
                        { year: request.kpis![0].baselineYear, value: request.kpis![0].baselineValue },
                        ...request.kpis![0].spts.map(s => ({ year: s.year, value: s.value }))
                    ].sort((a,b) => a.year - b.year)}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="year" />
                        <YAxis domain={['auto', 'auto']} />
                        <Tooltip />
                        <Line type="monotone" dataKey="value" stroke="#2DCCCD" strokeWidth={3} dot={{r:5}} />
                    </LineChart>
                  </ResponsiveContainer>
              </div>
          </div>
      </div>
  );

  const renderStep5_Review = () => (
    <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
      <div className="bg-white border p-8 rounded-lg shadow-sm font-serif max-w-4xl mx-auto">
        <h2 className="text-2xl text-center font-bold text-gray-900 mb-2">Second Party Opinion</h2>
        <p className="text-center text-gray-500 mb-6 italic">Sustainability-Linked Loan - {request.company?.name}</p>
        
        {isLoading ? (
          <div className="h-64 flex flex-col items-center justify-center text-gray-400">
            <Loader2 className="h-10 w-10 animate-spin mb-4 text-bbva-blue" />
            <p>Generative AI is drafting the legal opinion based on {request.documents?.length} documents...</p>
            {spoProgress > 0 && (
              <div className="mt-4 w-full max-w-md">
                <div className="bg-gray-200 rounded-full h-2.5">
                  <div 
                    className="bg-bbva-blue h-2.5 rounded-full transition-all duration-300" 
                    style={{ width: `${spoProgress}%` }}
                  ></div>
                </div>
                <p className="text-xs text-gray-500 mt-2 text-center">{spoProgress}% completado</p>
              </div>
            )}
          </div>
        ) : request.generatedOpinion ? (
          <div className="prose max-w-none text-sm text-gray-800 whitespace-pre-wrap">
            {request.generatedOpinion}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="mb-6 flex justify-center gap-4 text-sm text-gray-600">
                <div className="flex items-center gap-2"><Check size={16} className="text-green-500"/> Company Profile</div>
                <div className="flex items-center gap-2"><Check size={16} className="text-green-500"/> Deal Structure</div>
                <div className="flex items-center gap-2"><Check size={16} className="text-green-500"/> {request.kpis?.length} KPI(s)</div>
            </div>
            <button 
              onClick={handleGenerateFinal}
              className="bg-bbva-navy hover:bg-bbva-blue text-white px-8 py-3 rounded-full font-bold shadow-lg transition-transform transform hover:scale-105"
            >
              Generate Final SPO
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="bg-white rounded-xl shadow-xl border border-gray-100 h-full flex flex-col">
      {/* Wizard Header */}
      <div className="px-8 py-6 border-b border-gray-100 flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-bbva-navy">New Framework Analysis</h2>
          <p className="text-sm text-gray-400">Step {currentStep + 1}: {STEPS[currentStep]}</p>
        </div>
        <div className="flex space-x-1">
           {STEPS.map((step, idx) => (
             <div key={idx} className={`h-2 w-8 rounded-full transition-colors ${idx <= currentStep ? 'bg-bbva-lightblue' : 'bg-gray-200'}`} />
           ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-8 bg-gray-50/50">
        {currentStep === 0 && renderStep1_Company()}
        {currentStep === 1 && renderStep2_Deal()}
        {currentStep === 2 && renderStep3_Docs()}
        {currentStep === 3 && renderStep4_KPIs()}
        {currentStep === 4 && renderStep5_Review()}
      </div>

      {/* Footer Actions */}
      <div className="px-8 py-4 border-t border-gray-100 flex justify-between bg-white rounded-b-xl">
        <button 
          onClick={onCancel}
          className="text-gray-500 hover:text-gray-800 font-medium px-4 py-2"
        >
          Cancel
        </button>
        <div className="flex space-x-4">
          {currentStep > 0 && (
            <button 
              onClick={() => setCurrentStep(c => c - 1)}
              className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50"
            >
              Back
            </button>
          )}
          {currentStep < STEPS.length - 1 && (
            <button 
              onClick={() => setCurrentStep(c => c + 1)}
              className="px-6 py-2 bg-bbva-blue hover:bg-bbva-navy text-white rounded-lg font-medium flex items-center space-x-2 shadow-md transition-all"
            >
              <span>Next Step</span>
              <ChevronRight size={16} />
            </button>
          )}
          {currentStep === STEPS.length - 1 && request.generatedOpinion && (
             <button 
             onClick={onCancel} // Closes modal
             className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium flex items-center space-x-2 shadow-md"
           >
             <span>Approve & Save</span>
             <Check size={16} />
           </button>
          )}
        </div>
      </div>
    </div>
  );
};