import React, { useState, useEffect } from 'react';
import { maturityEngine } from '../services/MaturityEngine';
import { MATERIAL_TOPICS } from '../data/materiality';
import { Case, MaturityGap, QuestionnaireItem, MaterialityAssessment } from '../types';
import { Save, ArrowRight, Zap, Target, Layers, AlertCircle, CheckCircle2 } from 'lucide-react';
import { 
    ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, ReferenceLine, Label, Cell 
} from 'recharts';

interface MaturityAnalysisProps {
    activeCase?: Case;
    onSave: (score: number, gaps: MaturityGap[], matrix: MaterialityAssessment[]) => void;
}

export const MaturityAnalysis: React.FC<MaturityAnalysisProps> = ({ activeCase, onSave }) => {
    const [step, setStep] = useState<'materiality' | 'questionnaire' | 'results'>('materiality');
    const [materiality, setMateriality] = useState<MaterialityAssessment[]>([]);
    const [questions, setQuestions] = useState<QuestionnaireItem[]>([]);
    const [answers, setAnswers] = useState<Record<string, number>>({});
    const [results, setResults] = useState<{ score: number; gaps: MaturityGap[]; channeling: string; purposes: string[] } | null>(null);

    useEffect(() => {
        if (activeCase) {
            const mat = maturityEngine.generateMateriality(activeCase.inputs.sector);
            setMateriality(mat);
            const qs = maturityEngine.generateQuestionnaire(mat, activeCase.inputs.sector);
            setQuestions(qs);
            setStep('materiality');
            setAnswers({});
        }
    }, [activeCase]);

    if (!activeCase) return <div className="p-8 text-center text-slate-500">Select a case to begin analysis.</div>;

    const handleAnswer = (qId: string, val: number) => {
        setAnswers(prev => ({ ...prev, [qId]: val }));
    };

    const handleFinish = () => {
        if (!activeCase) return;
        
        // Validar que todas las preguntas fueron respondidas
        const unanswered = questions.filter(q => !(q.id in answers));
        if (unanswered.length > 0) {
            alert(`Por favor responda todas las preguntas. Faltan ${unanswered.length} pregunta(s).`);
            return;
        }
        
        const res = maturityEngine.calculateAnalysis(answers, questions, activeCase.inputs);
        setResults(res);
        setStep('results');
        
        // No mutar directamente, solo actualizar el estado local para mostrar
        // La mutación real se hará en handleSave
    };

    const handleSave = () => {
        if (results) {
            onSave(results.score, results.gaps, materiality);
        }
    };

    // Helper to group items by dimension
    const groupByDimension = <T extends { topicId: string }>(items: T[]) => {
        return items.reduce((acc, item) => {
            const dim = MATERIAL_TOPICS[item.topicId]?.dimension || 'Other';
            if (!acc[dim]) acc[dim] = [];
            acc[dim].push(item);
            return acc;
        }, {} as Record<string, T[]>);
    };

    // --- STEP 1: MATERIALITY MATRIX VIEW ---
    if (step === 'materiality') {
        // Prepare data for Scatter Chart
        const chartData = materiality.map(m => ({
            x: m.financialScore,
            y: m.impactScore,
            name: MATERIAL_TOPICS[m.topicId].name,
            code: MATERIAL_TOPICS[m.topicId].esrsCode,
            dimension: MATERIAL_TOPICS[m.topicId].dimension,
            level: m.level
        }));

        const groupedMateriality = groupByDimension(materiality);

        return (
            <div className="max-w-7xl mx-auto p-6">
                <div className="mb-6 flex justify-between items-end">
                    <div>
                        <h2 className="text-2xl font-bold text-slate-800">Double Materiality Assessment</h2>
                        <p className="text-slate-600">Evaluating topics based on <strong>Impact Materiality</strong> (Inside-Out) and <strong>Financial Materiality</strong> (Outside-In).</p>
                    </div>
                    <button onClick={() => setStep('questionnaire')} className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-bold flex items-center gap-2 transition-all shadow-md">
                        Proceed to Assessment <ArrowRight size={18} />
                    </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
                    {/* MATRIX CHART */}
                    <div className="lg:col-span-2 bg-white p-4 rounded-xl shadow-sm border border-slate-200 h-[500px]">
                        <h3 className="text-sm font-bold text-slate-500 uppercase mb-4 text-center">Materiality Matrix</h3>
                        <ResponsiveContainer width="100%" height="90%">
                            <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis type="number" dataKey="x" name="Financial Materiality" domain={[0, 6]} tickCount={6}>
                                    <Label value="Financial Materiality (Risk to Enterprise)" offset={-10} position="insideBottom" />
                                </XAxis>
                                <YAxis type="number" dataKey="y" name="Impact Materiality" domain={[0, 6]} tickCount={6}>
                                    <Label value="Impact Materiality (Impact on People/Planet)" angle={-90} position="insideLeft" />
                                </YAxis>
                                <RechartsTooltip cursor={{ strokeDasharray: '3 3' }} />
                                {/* Quadrant Lines */}
                                <ReferenceLine x={3} stroke="gray" strokeDasharray="3 3" />
                                <ReferenceLine y={3} stroke="gray" strokeDasharray="3 3" />
                                
                                <Scatter name="Topics" data={chartData} fill="#8884d8">
                                    {chartData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={
                                            entry.dimension === 'Environmental' ? '#10b981' : 
                                            entry.dimension === 'Social' ? '#f43f5e' : '#3b82f6'
                                        } />
                                    ))}
                                </Scatter>
                            </ScatterChart>
                        </ResponsiveContainer>
                    </div>

                    {/* TOPIC LIST */}
                    <div className="lg:col-span-1 space-y-6 overflow-y-auto max-h-[500px] pr-2">
                        {['Environmental', 'Social', 'Governance'].map(dim => (
                            <div key={dim} className="space-y-2">
                                <h3 className={`text-sm font-bold uppercase border-b pb-1 
                                    ${dim === 'Environmental' ? 'text-emerald-600 border-emerald-200' : 
                                      dim === 'Social' ? 'text-rose-600 border-rose-200' : 'text-blue-600 border-blue-200'}`}>
                                    {dim}
                                </h3>
                                {groupedMateriality[dim]?.map(m => (
                                    <div key={m.topicId} className="p-3 bg-white rounded border border-slate-100 shadow-sm flex justify-between items-center">
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <span className="font-mono text-xs font-bold bg-slate-100 px-1 rounded">{MATERIAL_TOPICS[m.topicId].esrsCode}</span>
                                                <span className="text-sm font-medium text-slate-800">{MATERIAL_TOPICS[m.topicId].name}</span>
                                            </div>
                                            <div className="text-xs text-slate-500 mt-1">Imp: {m.impactScore} | Fin: {m.financialScore}</div>
                                        </div>
                                        <span className={`text-[10px] font-bold uppercase px-2 py-1 rounded 
                                            ${m.level === 'Critical' ? 'bg-red-100 text-red-700' : m.level === 'High' ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-600'}`}>
                                            {m.level}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    // --- STEP 2: DYNAMIC QUESTIONNAIRE ---
    if (step === 'questionnaire') {
        const progress = Object.keys(answers).length / questions.length * 100;
        const groupedQuestions = groupByDimension(questions);
        
        return (
            <div className="max-w-5xl mx-auto p-6">
                <div className="flex justify-between items-center mb-6">
                    <div>
                        <h2 className="text-2xl font-bold text-slate-800">2. Maturity Diagnostic (ESRS Aligned)</h2>
                        <p className="text-slate-500 text-sm">Answer the following disclosure requirements based on the client's current status.</p>
                    </div>
                    <span className="text-sm font-medium text-blue-600">{Math.round(progress)}% Complete</span>
                </div>
                <div className="w-full bg-slate-200 h-2 rounded-full mb-8">
                    <div className="bg-blue-600 h-2 rounded-full transition-all duration-300" style={{ width: `${progress}%` }}></div>
                </div>

                <div className="space-y-10">
                    {['Environmental', 'Social', 'Governance'].map(dim => (
                        groupedQuestions[dim] && (
                            <div key={dim}>
                                <h3 className={`text-lg font-bold mb-4 flex items-center gap-2 
                                    ${dim === 'Environmental' ? 'text-emerald-700' : 
                                      dim === 'Social' ? 'text-rose-700' : 'text-blue-700'}`}>
                                    <Layers size={20} /> {dim} Disclosure Requirements
                                </h3>
                                <div className="space-y-6">
                                    {groupedQuestions[dim].map((q, idx) => (
                                        <div key={q.id} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                                            <div className="flex items-center gap-3 mb-4">
                                                <span className={`px-2 py-1 rounded text-xs font-bold font-mono
                                                    ${dim === 'Environmental' ? 'bg-emerald-100 text-emerald-800' : 
                                                      dim === 'Social' ? 'bg-rose-100 text-rose-800' : 'bg-blue-100 text-blue-800'}`}>
                                                    {MATERIAL_TOPICS[q.topicId].esrsCode}
                                                </span>
                                                <span className="text-xs font-bold uppercase text-slate-400 tracking-wider">{MATERIAL_TOPICS[q.topicId].name}</span>
                                            </div>
                                            <h3 className="text-md font-medium text-slate-800 mb-6">{q.text}</h3>
                                            
                                            <div className="grid grid-cols-1 gap-3">
                                                {q.options.map((opt, oIdx) => (
                                                    <button
                                                        key={oIdx}
                                                        onClick={() => handleAnswer(q.id, opt.score)}
                                                        className={`p-3 rounded-lg text-left border transition-all flex justify-between items-center
                                                            ${answers[q.id] === opt.score 
                                                                ? 'border-blue-600 bg-blue-50 text-blue-800 ring-1 ring-blue-600' 
                                                                : 'border-slate-200 hover:border-blue-300 hover:bg-slate-50'}`}
                                                    >
                                                        <span className="font-medium text-sm">{opt.label}</span>
                                                        {answers[q.id] === opt.score && <CheckCircle2 size={16} />}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )
                    ))}
                </div>

                <div className="mt-12 flex justify-end">
                    <button 
                        disabled={Object.keys(answers).length !== questions.length}
                        onClick={handleFinish}
                        className="bg-slate-800 disabled:opacity-50 text-white px-8 py-4 rounded-lg font-bold flex items-center gap-3 hover:bg-slate-900 transition-all"
                    >
                        Generate Roadmap <Layers size={18} />
                    </button>
                </div>
            </div>
        );
    }

    // --- STEP 3: RESULTS (UNCHANGED VISUALLY, BUT USING NEW DATA) ---
    if (step === 'results' && results) {
        return (
            <div className="max-w-7xl mx-auto p-6">
                <div className="flex justify-between items-start mb-8">
                    <div>
                        <h2 className="text-3xl font-bold text-slate-800">3. Strategic Roadmap</h2>
                        <p className="text-slate-500 mt-1">Based on maturity gaps, we recommend the following structure.</p>
                    </div>
                    <button onClick={handleSave} className="bg-emerald-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-emerald-700 flex items-center gap-2 shadow-lg">
                        <Save size={18} /> Save & Apply to Case
                    </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left: Score & Product */}
                    <div className="lg:col-span-1 space-y-6">
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 text-center">
                            <h3 className="text-xs font-bold uppercase text-slate-400 mb-4">Maturity Score</h3>
                            <div className="text-6xl font-bold text-slate-800 mb-2">{results.score}<span className="text-2xl text-slate-400">/100</span></div>
                            <div className="inline-block px-3 py-1 rounded-full bg-slate-100 text-slate-600 text-sm font-medium">
                                {results.score > 70 ? 'Advanced' : results.score > 40 ? 'Transitioning' : 'Starter'}
                            </div>
                        </div>

                        <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-6 rounded-xl shadow-lg text-white">
                            <h3 className="text-xs font-bold uppercase opacity-80 mb-4 flex items-center gap-2">
                                <Zap size={14} /> Recommended Channeling
                            </h3>
                            <p className="text-2xl font-bold leading-tight">{results.channeling}</p>
                            <div className="mt-6 pt-6 border-t border-white/20">
                                <p className="text-sm opacity-90">Best fit for client size (€{activeCase.inputs.amount}M) and maturity level.</p>
                            </div>
                        </div>
                    </div>

                    {/* Right: Gaps & Purposes */}
                    <div className="lg:col-span-2 space-y-6">
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                            <h3 className="text-lg font-bold text-slate-800 mb-6">Identified Gaps & Solutions</h3>
                            
                            {results.gaps.length === 0 ? (
                                <div className="p-4 bg-emerald-50 text-emerald-700 rounded-lg flex items-center gap-3">
                                    <CheckCircle2 /> No critical gaps found. Proceed with standard Green Financing.
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {results.gaps.map((gap: MaturityGap, idx: number) => (
                                        <div key={idx} className="border border-slate-100 rounded-lg p-4 hover:shadow-md transition-shadow">
                                            <div className="flex justify-between items-start mb-2">
                                                <div className="flex items-center gap-2">
                                                    <AlertCircle size={16} className={gap.severity === 'Critical' ? 'text-red-500' : 'text-amber-500'} />
                                                    <span className="font-semibold text-slate-700">{MATERIAL_TOPICS[gap.topicId]?.name}</span>
                                                    <span className="text-xs text-slate-400 font-mono">({MATERIAL_TOPICS[gap.topicId]?.esrsCode})</span>
                                                </div>
                                                <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded ${gap.suggestedProductType === 'SLL' ? 'bg-indigo-100 text-indigo-700' : 'bg-emerald-100 text-emerald-700'}`}>
                                                    {gap.suggestedProductType} Opportunity
                                                </span>
                                            </div>
                                            <p className="text-sm text-slate-600 mb-3">{gap.gapDescription}</p>
                                            
                                            {gap.suggestedPurposeCode && (
                                                <div className="bg-slate-50 p-2 rounded text-xs flex items-center gap-2 text-slate-600 font-mono">
                                                    <span className="font-bold">BBVA Standard:</span> {gap.suggestedPurposeCode}
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                             <h3 className="text-lg font-bold text-slate-800 mb-4">Eligible Use of Proceeds</h3>
                             <div className="flex flex-wrap gap-2">
                                 {results.purposes.map((p: string, i: number) => (
                                     <span key={i} className="px-3 py-1 bg-emerald-50 border border-emerald-100 text-emerald-700 rounded-full text-sm">
                                         {p}
                                     </span>
                                 ))}
                                 {results.purposes.length === 0 && <span className="text-slate-400 italic">No specific UoP identified yet.</span>}
                             </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return null;
};
