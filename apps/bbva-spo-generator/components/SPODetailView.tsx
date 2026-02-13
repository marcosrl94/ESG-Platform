import React, { useState, useEffect } from 'react';
import { SPORequest, ProductType, SustainabilityLabel, SPOAnalysis, ComplianceStatus, AssessmentScope } from '../types';
import { analyzeCompliance, getComplianceAnalysis } from '../services/api';
import { wsService } from '../services/websocket';
import { ArrowLeft, FileText, Download, Building2, TrendingUp, ShieldCheck, PieChart, Activity, AlertTriangle, Leaf, Calendar, Bot, CheckCircle, AlertCircle, Search, RefreshCw, Layers } from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';

interface SPODetailViewProps {
  request: SPORequest;
  onBack: () => void;
}

export const SPODetailView: React.FC<SPODetailViewProps> = ({ request, onBack }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'strategy' | 'kpis' | 'documents' | 'spo'>('overview');
  const [isGenerating, setIsGenerating] = useState(false);
  const [spoAnalysis, setSpoAnalysis] = useState<SPOAnalysis | undefined>(request.analysis);
  const [complianceProgress, setComplianceProgress] = useState(0);
  const [complianceJobId, setComplianceJobId] = useState<string | null>(null);

  // Configurar WebSocket una sola vez al montar
  useEffect(() => {
    wsService.connect();

    const handleComplianceProgress = (data: { jobId: string; progress: number }) => {
      setComplianceProgress(prev => {
        // Actualizar si es el job actual o si no hay jobId guardado aún
        if (!complianceJobId || data.jobId === complianceJobId) {
          return data.progress;
        }
        return prev;
      });
    };

    const handleComplianceCompleted = async (data: { jobId: string; result: any }) => {
      console.log('Compliance completed:', data);
      if (data.result && data.result.analysis) {
        setSpoAnalysis(data.result.analysis);
        setIsGenerating(false);
        setComplianceProgress(100);
        setComplianceJobId(null);
      }
    };

    const handleComplianceFailed = (data: { jobId: string; error: string }) => {
      console.error('Compliance analysis failed:', data);
      alert('Error en el análisis de cumplimiento: ' + data.error);
      setIsGenerating(false);
      setComplianceProgress(0);
      setComplianceJobId(null);
    };

    wsService.on('compliance:progress', handleComplianceProgress);
    wsService.on('compliance:completed', handleComplianceCompleted);
    wsService.on('compliance:failed', handleComplianceFailed);

    return () => {
      wsService.off('compliance:progress', handleComplianceProgress);
      wsService.off('compliance:completed', handleComplianceCompleted);
      wsService.off('compliance:failed', handleComplianceFailed);
    };
  }, []); // Solo ejecutar una vez al montar

  const handleGenerateAnalysis = async () => {
    console.log('🔄 Iniciando análisis de cumplimiento...');
    console.log('📋 Request data:', request);
    
    setIsGenerating(true);
    setComplianceProgress(0);
    setComplianceJobId(null);
    
    try {
      // Verificar que tenemos los datos necesarios
      if (!request.company || !request.deal || !request.kpis) {
        throw new Error('Datos incompletos: se requieren company, deal y kpis');
      }

      // Asegurar que WebSocket esté conectado
      if (!wsService.isConnected()) {
        console.log('🔌 Conectando WebSocket...');
        wsService.connect();
        // Esperar un momento para que se establezca la conexión
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        if (!wsService.isConnected()) {
          console.warn('⚠️ WebSocket no se conectó, continuando con polling');
        }
      }

      // Preparar datos
      const complianceData = {
        company: {
          name: request.company.name,
          description: request.company.description,
          sector: request.company.sector,
          industryContext: request.company.industryContext || '',
          sustainabilityStrategy: request.company.sustainabilityStrategy || ''
        },
        deal: {
          productType: request.deal.productType,
          bankingProduct: request.deal.bankingProduct,
          principles: request.deal.principles || [],
          financialCharacteristics: request.deal.financialCharacteristics || '',
          sdgs: request.deal.sdgs || [],
          segment: request.deal.segment || ''
        },
        kpis: request.kpis.map(kpi => ({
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
        })),
        documents: (request.documents || []).map(doc => ({
          name: doc.name,
          type: doc.type,
          content: doc.content || ''
        }))
      };

      console.log('📤 Enviando solicitud de análisis a:', `${import.meta.env.VITE_API_URL || 'http://localhost:3001'}/api/compliance/analyze`);
      console.log('📦 Datos enviados:', JSON.stringify(complianceData, null, 2));

      // Iniciar análisis de cumplimiento específico
      const response = await analyzeCompliance(complianceData);
      
      console.log('✅ Respuesta recibida del backend:', response);
      
      if (!response.analysisId || !response.jobId) {
        throw new Error('Respuesta inválida del backend: falta analysisId o jobId');
      }
      
      // Guardar jobId y suscribirse
      setComplianceJobId(response.jobId);
      
      if (wsService.isConnected()) {
        wsService.subscribeToJob(response.jobId);
        console.log('📡 Suscrito a job vía WebSocket:', response.jobId);
      } else {
        console.log('⚠️ WebSocket no disponible, usando solo polling');
      }
      
      // También hacer polling como fallback si WebSocket falla
      const pollInterval = setInterval(async () => {
        try {
          const status = await getComplianceAnalysis(response.analysisId);
          if (status.status === 'completed' && status.result) {
            clearInterval(pollInterval);
            setSpoAnalysis(status.result.analysis);
            setIsGenerating(false);
            setComplianceProgress(100);
            setComplianceJobId(null);
          } else if (status.status === 'failed') {
            clearInterval(pollInterval);
            alert('Error en el análisis: ' + (status.failedReason || 'Error desconocido'));
            setIsGenerating(false);
            setComplianceJobId(null);
          } else if (typeof status.progress === 'number') {
            setComplianceProgress(status.progress);
          }
        } catch (e) {
          console.error('Error en polling:', e);
        }
      }, 2000); // Poll cada 2 segundos

      // Limpiar polling después de 5 minutos
      setTimeout(() => clearInterval(pollInterval), 5 * 60 * 1000);
      
    } catch (e) {
      console.error('❌ Error iniciando análisis de cumplimiento:', e);
      console.error('❌ Stack trace:', e instanceof Error ? e.stack : 'N/A');
      setIsGenerating(false);
      setComplianceProgress(0);
      setComplianceJobId(null);
      
      const errorMessage = e instanceof Error ? e.message : 'Error desconocido';
      const fullError = e instanceof Error && e.stack ? `${errorMessage}\n\n${e.stack}` : errorMessage;
      
      console.error('❌ Error completo:', fullError);
      alert(`Error al iniciar análisis de cumplimiento:\n\n${errorMessage}\n\nVerifica:\n1. Que el backend esté ejecutándose en http://localhost:3001\n2. Que Redis esté disponible\n3. Que GEMINI_API_KEY esté configurada\n4. Abre la consola del navegador para más detalles`);
    }
  };

  const getLabelBadge = (label: SustainabilityLabel) => {
    const colors = label === SustainabilityLabel.GREEN ? 'bg-green-100 text-green-800 border-green-200' :
                   label === SustainabilityLabel.AMBER ? 'bg-orange-100 text-orange-800 border-orange-200' :
                   'bg-purple-100 text-purple-800 border-purple-200';
    return (
      <span className={`px-3 py-1 rounded-full text-xs font-bold border ${colors} flex items-center gap-1`}>
         {label === SustainabilityLabel.GREEN && <Leaf size={12}/>}
         {label === SustainabilityLabel.AMBER && <AlertTriangle size={12}/>}
         {label}
      </span>
    );
  };

  const getComplianceBadge = (status: ComplianceStatus) => {
    switch (status) {
      case ComplianceStatus.ALIGNED:
        return <span className="flex items-center gap-1 text-xs font-bold text-green-700 bg-green-100 px-2 py-1 rounded border border-green-200"><CheckCircle size={12}/> Aligned</span>;
      case ComplianceStatus.PARTIAL:
        return <span className="flex items-center gap-1 text-xs font-bold text-orange-700 bg-orange-100 px-2 py-1 rounded border border-orange-200"><AlertTriangle size={12}/> Partial</span>;
      case ComplianceStatus.GAP:
        return <span className="flex items-center gap-1 text-xs font-bold text-red-700 bg-red-100 px-2 py-1 rounded border border-red-200"><AlertCircle size={12}/> Gap</span>;
      default:
        return <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">N/A</span>;
    }
  };

  const renderOverview = () => (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in fade-in">
      {/* Deal Card */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 md:col-span-1">
        <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Deal Structure</h3>
        <div className="space-y-4">
          <div>
            <span className="text-xs text-gray-500">Banking Product</span>
            <p className="font-semibold text-bbva-navy">{request.deal.bankingProduct}</p>
          </div>
          <div>
             <span className="text-xs text-gray-500">Product Type</span>
             <p className="font-medium text-bbva-blue">{request.deal.productType}</p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <span className="text-xs text-gray-500">Greenium</span>
              <p className={`font-mono font-bold ${request.deal.greenium < 0 ? 'text-green-600' : 'text-gray-800'}`}>
                {request.deal.greenium} bps
              </p>
            </div>
            <div>
              <span className="text-xs text-gray-500">Taxonomy</span>
              <p className="font-mono font-bold text-bbva-lightblue">{request.deal.taxonomyAlignment}%</p>
            </div>
          </div>
          <div className="pt-4 border-t border-gray-100">
             <span className="text-xs text-gray-500">Principles</span>
             <div className="flex flex-wrap gap-2 mt-2">
               {request.deal.principles.map(p => (
                 <span key={p} className="text-xs bg-gray-100 px-2 py-1 rounded text-gray-600">{p}</span>
               ))}
             </div>
          </div>
        </div>
      </div>

      {/* KPI Highlight */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 md:col-span-2">
        <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Core KPI Trajectory</h3>
        <div className="h-64">
           {request.kpis.length > 0 ? (
             <ResponsiveContainer width="100%" height="100%">
               <LineChart data={[
                   { year: request.kpis[0].baselineYear, value: request.kpis[0].baselineValue },
                   ...request.kpis[0].spts.map(s => ({ year: s.year, value: s.value }))
               ].sort((a,b) => a.year - b.year)}>
                   <CartesianGrid strokeDasharray="3 3" vertical={false} />
                   <XAxis dataKey="year" />
                   <YAxis />
                   <Tooltip />
                   <Legend />
                   <Line type="monotone" name={request.kpis[0].name} dataKey="value" stroke="#2DCCCD" strokeWidth={3} dot={{r:6}} />
               </LineChart>
             </ResponsiveContainer>
           ) : (
             <div className="h-full flex items-center justify-center text-gray-400 italic">No KPIs defined</div>
           )}
        </div>
      </div>

      {/* Financial Characteristics */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 md:col-span-3">
        <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-2">Financial Mechanism</h3>
        <p className="text-gray-700">{request.deal.financialCharacteristics || "Standard mechanism."}</p>
      </div>
    </div>
  );

  const renderStrategy = () => (
    <div className="space-y-6 animate-in fade-in">
       <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-start gap-4 mb-6">
            <div className="bg-bbva-blue/10 p-3 rounded-lg"><Building2 className="text-bbva-blue h-6 w-6" /></div>
            <div>
              <h3 className="text-xl font-bold text-bbva-navy">{request.company.name}</h3>
              <p className="text-gray-500">{request.company.sector} • {request.deal.segment}</p>
            </div>
          </div>
          
          <div className="space-y-6">
            <div>
              <h4 className="font-bold text-gray-800 mb-2">Company Description</h4>
              <p className="text-gray-600 leading-relaxed">{request.company.description}</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-gray-50 p-6 rounded-lg">
                <h4 className="font-bold text-gray-800 mb-2 flex items-center gap-2"><Activity size={18}/> Industry Context</h4>
                <p className="text-sm text-gray-600 leading-relaxed">{request.company.industryContext}</p>
              </div>
              <div className="bg-green-50 p-6 rounded-lg">
                <h4 className="font-bold text-green-800 mb-2 flex items-center gap-2"><Leaf size={18}/> Sustainability Strategy</h4>
                <p className="text-sm text-green-700 leading-relaxed">{request.company.sustainabilityStrategy}</p>
              </div>
            </div>
          </div>
       </div>
    </div>
  );

  const renderDocuments = () => (
     <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden animate-in fade-in">
        <div className="p-6 border-b border-gray-100 flex justify-between items-center">
           <h3 className="font-bold text-bbva-navy">Document Evidence Library</h3>
           <span className="text-sm text-gray-500">{request.documents.length} files</span>
        </div>
        <div className="divide-y divide-gray-100">
           {request.documents.length === 0 && <div className="p-8 text-center text-gray-400">No documents uploaded.</div>}
           {request.documents.map(doc => (
             <div key={doc.id} className="p-4 hover:bg-gray-50 transition-colors flex items-start justify-between">
                <div className="flex gap-4">
                  <div className="bg-blue-50 p-3 rounded-lg"><FileText className="text-bbva-blue"/></div>
                  <div>
                    <h4 className="font-bold text-gray-800">{doc.name}</h4>
                    <div className="flex gap-2 text-xs mt-1">
                      <span className="bg-gray-200 px-2 py-0.5 rounded text-gray-600">{doc.type}</span>
                      <span className="text-gray-400 flex items-center"><Calendar size={10} className="mr-1"/> {doc.uploadDate.split('T')[0]}</span>
                    </div>
                  </div>
                </div>
                <button className="text-bbva-blue hover:underline text-sm font-medium">View Analysis</button>
             </div>
           ))}
        </div>
     </div>
  );

  // Función para determinar principios LMA aplicables según el tipo de producto
  const getLMAReferencePrinciples = (): Array<{ name: string; applicable: boolean; description: string }> => {
    const productType = request.deal.productType;
    const principles: Array<{ name: string; applicable: boolean; description: string }> = [];

    // Principios generales LMA (siempre aplicables)
    principles.push({
      name: 'LMA General Principles',
      applicable: true,
      description: 'Due Diligence, Documentation, Transparency'
    });

    // Principios específicos según tipo de producto
    if (productType.includes('Green Loan') || productType.includes('Green')) {
      principles.push(
        {
          name: 'LMA Green Loan Principle 1',
          applicable: true,
          description: 'Use of Proceeds - Fondos exclusivamente para proyectos verdes elegibles'
        },
        {
          name: 'LMA Green Loan Principle 2',
          applicable: true,
          description: 'Process for Project Evaluation and Selection - Proceso transparente'
        },
        {
          name: 'LMA Green Loan Principle 3',
          applicable: true,
          description: 'Management of Proceeds - Rastreo y gestión adecuada de fondos'
        },
        {
          name: 'LMA Green Loan Principle 4',
          applicable: true,
          description: 'Reporting - Reporte anual sobre uso de fondos e impacto'
        }
      );
    }

    if (productType.includes('Social Loan') || productType.includes('Social')) {
      principles.push(
        {
          name: 'LMA Social Loan Principle 1',
          applicable: true,
          description: 'Use of Proceeds - Fondos exclusivamente para proyectos sociales elegibles'
        },
        {
          name: 'LMA Social Loan Principle 2',
          applicable: true,
          description: 'Process for Project Evaluation and Selection - Proceso transparente'
        },
        {
          name: 'LMA Social Loan Principle 3',
          applicable: true,
          description: 'Management of Proceeds - Rastreo y gestión adecuada de fondos'
        },
        {
          name: 'LMA Social Loan Principle 4',
          applicable: true,
          description: 'Reporting - Reporte anual sobre uso de fondos e impacto social'
        }
      );
    }

    if (productType.includes('KPI-Linked') || productType.includes('Sustainability-Linked') || productType.includes('SLL')) {
      principles.push(
        {
          name: 'SLLP Principle 1',
          applicable: true,
          description: 'Selection of KPIs - KPIs relevantes, medibles y materiales'
        },
        {
          name: 'SLLP Principle 2',
          applicable: true,
          description: 'Calibration of SPTs - SPTs ambiciosos y alineados con estrategia'
        },
        {
          name: 'SLLP Principle 3',
          applicable: true,
          description: 'Loan Characteristics - Características reflejan cumplimiento de SPTs'
        },
        {
          name: 'SLLP Principle 4',
          applicable: true,
          description: 'Reporting - Reporte anual sobre rendimiento de KPIs y progreso'
        },
        {
          name: 'SLLP Principle 5',
          applicable: true,
          description: 'Verification - Verificación externa independiente del cumplimiento'
        }
      );
    }

    // EU Taxonomy si aplica
    if (productType.includes('Green') || request.deal.taxonomyAlignment > 0) {
      principles.push(
        {
          name: 'EU Taxonomy Alignment',
          applicable: true,
          description: 'Alineación con actividades económicas sostenibles'
        },
        {
          name: 'EU Taxonomy DNSH',
          applicable: true,
          description: 'Do No Significant Harm - No causar daño significativo'
        },
        {
          name: 'EU Taxonomy Minimum Safeguards',
          applicable: true,
          description: 'Minimum Safeguards - Cumplimiento de salvaguardas mínimas'
        }
      );
    }

    return principles;
  };

  const renderSPO = () => {
    const lmaPrinciples = getLMAReferencePrinciples();
    
    return (
    <div className="space-y-6 animate-in fade-in">
       {/* Compliance Header / Generator */}
       <div className="bg-bbva-navy text-white p-6 rounded-xl shadow-lg flex justify-between items-center">
          <div>
            <h3 className="text-xl font-bold flex items-center gap-2"><ShieldCheck/> Compliance & Audit Workspace</h3>
            <p className="text-blue-200 text-sm mt-1">Validate framework against LMA, SLLP, Green/Social Loan Principles and EU Taxonomy using Generative AI.</p>
          </div>
          <button 
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              console.log('🔘 Botón clickeado');
              handleGenerateAnalysis();
            }}
            disabled={isGenerating}
            className={`px-6 py-3 rounded-lg font-bold flex items-center gap-2 transition-colors ${isGenerating ? 'bg-gray-600 text-gray-300 cursor-not-allowed' : 'bg-bbva-lightblue text-bbva-navy hover:bg-white cursor-pointer'}`}
            type="button"
          >
            {isGenerating ? <RefreshCw className="animate-spin"/> : <Bot/>}
            {isGenerating ? `Auditing... ${complianceProgress}%` : 'Run Compliance Audit'}
          </button>
       </div>

       {/* LMA Reference Principles Check */}
       <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-4 border-b border-gray-100 bg-gradient-to-r from-bbva-blue/10 to-bbva-lightblue/10">
            <h4 className="font-bold text-bbva-navy flex items-center gap-2">
              <Layers size={18} className="text-bbva-blue"/>
              LMA Reference Principles Check
            </h4>
            <p className="text-sm text-gray-600 mt-1">Principios aplicables según el tipo de producto: <span className="font-semibold text-bbva-navy">{request.deal.productType}</span></p>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {lmaPrinciples.map((principle, idx) => (
                <div 
                  key={idx}
                  className={`p-4 rounded-lg border-2 transition-all ${
                    principle.applicable 
                      ? 'border-green-200 bg-green-50/50 hover:bg-green-50' 
                      : 'border-gray-200 bg-gray-50'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        {principle.applicable ? (
                          <CheckCircle size={16} className="text-green-600 flex-shrink-0" />
                        ) : (
                          <AlertCircle size={16} className="text-gray-400 flex-shrink-0" />
                        )}
                        <span className={`font-semibold text-sm ${principle.applicable ? 'text-green-800' : 'text-gray-500'}`}>
                          {principle.name}
                        </span>
                      </div>
                      <p className={`text-xs mt-1 ${principle.applicable ? 'text-green-700' : 'text-gray-500'}`}>
                        {principle.description}
                      </p>
                    </div>
                    {principle.applicable && (
                      <span className="ml-2 px-2 py-1 bg-green-100 text-green-700 text-[10px] font-bold rounded uppercase">
                        Applicable
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 pt-4 border-t border-gray-200">
              <p className="text-xs text-gray-600">
                <strong>Total:</strong> {lmaPrinciples.length} principio(s) aplicable(s) para este tipo de producto.
                {request.deal.principles && request.deal.principles.length > 0 && (
                  <span className="ml-2">
                    Principios declarados: {request.deal.principles.join(', ')}
                  </span>
                )}
              </p>
            </div>
          </div>
       </div>

       {isGenerating && complianceProgress < 100 ? (
         <div className="text-center py-16 bg-white border border-gray-300 rounded-xl">
           <RefreshCw className="mx-auto h-12 w-12 text-bbva-blue mb-4 animate-spin"/>
           <h3 className="text-lg font-medium text-gray-900">Analizando Cumplimiento...</h3>
           <p className="text-gray-500 mt-2">Evaluando contra LMA, SLLP y Green/Social Loan Principles</p>
           <div className="mt-6 max-w-md mx-auto">
             <div className="bg-gray-200 rounded-full h-2.5">
               <div 
                 className="bg-bbva-blue h-2.5 rounded-full transition-all duration-300" 
                 style={{ width: `${complianceProgress}%` }}
               ></div>
             </div>
             <p className="text-xs text-gray-500 mt-2">{complianceProgress}% completado</p>
           </div>
         </div>
       ) : !spoAnalysis ? (
         <div className="text-center py-16 bg-white border border-dashed border-gray-300 rounded-xl">
           <Bot className="mx-auto h-12 w-12 text-gray-300 mb-4"/>
           <h3 className="text-lg font-medium text-gray-900">No Analysis Generated</h3>
           <p className="text-gray-500 mt-1">Run the compliance audit to evaluate against LMA, SLLP, and Green/Social Loan Principles.</p>
           {request.documents.length > 0 && (
             <p className="text-sm text-gray-400 mt-2">{request.documents.length} document(s) available for analysis</p>
           )}
         </div>
       ) : (
         <>
          {/* Executive Summary */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
             <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-2">
               <FileText size={16}/> Executive Opinion
             </h4>
             <div className="prose max-w-none text-sm text-gray-800 leading-relaxed whitespace-pre-wrap">
               {spoAnalysis.executiveSummary}
             </div>
          </div>

          {/* Compliance Matrix */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
             <div className="p-4 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
                <h4 className="font-bold text-bbva-navy flex items-center gap-2"><Layers size={16}/> Alignment Matrix</h4>
                <span className="text-xs text-gray-500">Last updated: {spoAnalysis.lastUpdated.split('T')[0]}</span>
             </div>
             <table className="w-full text-left text-sm">
                <thead className="bg-gray-100 text-gray-600 uppercase text-xs">
                   <tr>
                     <th className="px-6 py-3">Principle / Standard</th>
                     <th className="px-6 py-3">Scope</th>
                     <th className="px-6 py-3">Assessment</th>
                     <th className="px-6 py-3">Evidence Source</th>
                     <th className="px-6 py-3 text-right">Status</th>
                   </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {spoAnalysis.items.map((item) => (
                    <tr key={item.id} className="hover:bg-gray-50">
                       <td className="px-6 py-4 font-semibold text-gray-800 w-1/4">{item.standard}</td>
                       <td className="px-6 py-4">
                         <span className={`text-[10px] px-2 py-1 rounded-full uppercase tracking-wide font-bold ${item.scope === AssessmentScope.COMPANY ? 'bg-blue-50 text-blue-700' : 'bg-purple-50 text-purple-700'}`}>
                           {item.scope === AssessmentScope.COMPANY ? 'Entity' : 'Instrument'}
                         </span>
                       </td>
                       <td className="px-6 py-4 text-gray-600 w-1/3 text-xs leading-relaxed">{item.assessment}</td>
                       <td className="px-6 py-4 text-xs font-mono text-gray-500">
                          {item.evidenceRef ? (
                            <span className="flex items-center gap-1"><Search size={10}/> {item.evidenceRef}</span>
                          ) : <span className="text-gray-300">-</span>}
                       </td>
                       <td className="px-6 py-4 text-right">
                          <div className="flex justify-end">{getComplianceBadge(item.status)}</div>
                       </td>
                    </tr>
                  ))}
                </tbody>
             </table>
          </div>

          <div className="flex justify-end">
             <button className="flex items-center gap-2 text-sm bg-bbva-navy text-white px-6 py-3 rounded-lg hover:bg-bbva-blue shadow-lg">
               <Download size={16}/> Export Full SPO Report (PDF)
             </button>
          </div>
         </>
       )}
    </div>
    );
  };

  return (
    <div className="h-full flex flex-col space-y-6">
      {/* Header Navigation */}
      <div className="flex items-center justify-between">
        <button onClick={onBack} className="flex items-center text-gray-500 hover:text-bbva-blue transition-colors">
          <ArrowLeft size={20} className="mr-2" /> Back to Portfolio
        </button>
        <div className="flex gap-3">
           <span className={`px-3 py-1 rounded-full text-sm font-medium ${request.status === 'Completed' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>
             Status: {request.status}
           </span>
        </div>
      </div>

      {/* Hero Header */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
         <div>
            <h1 className="text-3xl font-bold text-bbva-navy">{request.company.name}</h1>
            <p className="text-gray-500 flex items-center gap-2 mt-1">
               {request.deal.bankingProduct} <span className="text-gray-300">|</span> {request.company.sector}
            </p>
         </div>
         <div className="flex flex-col items-end gap-2">
            {getLabelBadge(request.deal.sustainabilityLabel)}
            <span className="text-xs text-gray-400">ID: {request.id}</span>
         </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {[
            { id: 'overview', label: 'Overview', icon: PieChart },
            { id: 'strategy', label: 'Company Profile', icon: Building2 },
            { id: 'kpis', label: 'KPIs & Data', icon: TrendingUp },
            { id: 'documents', label: 'Evidence', icon: ShieldCheck },
            { id: 'spo', label: 'SPO Opinion', icon: FileText },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`
                group inline-flex items-center py-4 px-1 border-b-2 font-medium text-sm transition-colors
                ${activeTab === tab.id 
                  ? 'border-bbva-blue text-bbva-blue' 
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}
              `}
            >
              <tab.icon className={`mr-2 h-4 w-4 ${activeTab === tab.id ? 'text-bbva-blue' : 'text-gray-400 group-hover:text-gray-500'}`} />
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Content Area */}
      <div className="flex-1">
        {activeTab === 'overview' && renderOverview()}
        {activeTab === 'strategy' && renderStrategy()}
        {activeTab === 'kpis' && renderOverview()} {/* Reusing overview charts for simplicity in this demo, typically would include Materiality Matrix here */}
        {activeTab === 'documents' && renderDocuments()}
        {activeTab === 'spo' && renderSPO()}
      </div>
    </div>
  );
};