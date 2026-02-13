import React, { useState, useEffect, useMemo } from 'react';
import { Case, RecommendationType, ClientType } from '../types';
import { BBVA_STANDARDS } from '../data/bbva_standards';
import { eligibilityAnalyzer, EligibilityAnalysis, SegmentedUseOfProceeds } from '../services/EligibilityAnalyzer';
import { BookOpen, Copy, Wallet, ArrowRight, Zap, Building, Heart, Leaf, Globe, TrendingUp, CheckSquare, X, CheckCircle2, AlertCircle, Filter, ChevronDown, ChevronUp } from 'lucide-react';

interface PitchGeneratorProps {
    activeCase?: Case;
    onFinish?: () => void;
}

export const PitchGenerator: React.FC<PitchGeneratorProps> = ({ activeCase, onFinish }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [activeTab, setActiveTab] = useState<'pitch' | 'standards' | 'channeling' | 'eligibility'>('eligibility');
    const [expandedSegments, setExpandedSegments] = useState<Set<string>>(new Set());
    const [filterStatus, setFilterStatus] = useState<'ALL' | 'IN' | 'OUT' | 'POTENTIAL'>('ALL');

    // Análisis exhaustivo de elegibilidad
    const eligibilityAnalyses = useMemo(() => {
        if (!activeCase) return [];
        return eligibilityAnalyzer.analyzeAllStandards(activeCase.inputs);
    }, [activeCase]);

    // Segmentación por actividad
    const segmentedAnalysis = useMemo(() => {
        if (!eligibilityAnalyses.length) return [];
        return eligibilityAnalyzer.segmentByActivity(eligibilityAnalyses);
    }, [eligibilityAnalyses]);

    // Generar pitch exhaustivo mejorado
    const exhaustivePitch = useMemo(() => {
        if (!activeCase?.recommendation) return '';
        return generateExhaustivePitch(activeCase, segmentedAnalysis, eligibilityAnalyses);
    }, [activeCase, segmentedAnalysis, eligibilityAnalyses]);

    const filteredStandards = BBVA_STANDARDS.filter(s => 
        s.category.toLowerCase().includes(searchTerm.toLowerCase()) || 
        s.activity.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (!activeCase && (activeTab === 'pitch' || activeTab === 'eligibility')) {
        return (
            <div className="flex flex-col items-center justify-center h-96 bg-white rounded-lg border border-dashed border-slate-300 p-8 text-center">
                <Wallet size={48} className="text-slate-300 mb-4" />
                <h3 className="text-xl font-semibold text-slate-700">No Case Selected</h3>
                <p className="text-slate-500 max-w-md mt-2">Select a case from the dashboard to generate a tailored commercial pitch and eligibility analysis. You can still browse the Standards Library.</p>
                <button 
                    onClick={() => setActiveTab('standards')}
                    className="mt-6 px-6 py-2 bg-slate-100 text-blue-600 rounded-full font-medium hover:bg-blue-50 border border-blue-200"
                >
                    Browse BBVA Standards
                </button>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto p-6">
            
            {/* Navigation Tabs */}
            <div className="flex justify-between items-center border-b border-slate-200 mb-6">
                <div className="flex flex-wrap gap-2">
                    <button 
                        onClick={() => setActiveTab('eligibility')}
                        className={`px-6 py-3 font-medium text-sm transition-colors border-b-2 ${activeTab === 'eligibility' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                    >
                        <Filter size={16} className="inline mr-2" />
                        Elegibility Analysis
                    </button>
                    <button 
                        onClick={() => setActiveTab('pitch')}
                        className={`px-6 py-3 font-medium text-sm transition-colors border-b-2 ${activeTab === 'pitch' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                    >
                        Pitch Generation
                    </button>
                    <button 
                        onClick={() => setActiveTab('standards')}
                        className={`px-6 py-3 font-medium text-sm transition-colors border-b-2 ${activeTab === 'standards' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                    >
                        BBVA Standards Library
                    </button>
                    <button 
                        onClick={() => setActiveTab('channeling')}
                        className={`px-6 py-3 font-medium text-sm transition-colors border-b-2 ${activeTab === 'channeling' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                    >
                        Channeling Framework
                    </button>
                </div>
                {onFinish && (
                    <button 
                        onClick={onFinish} 
                        className="flex items-center gap-2 px-4 py-2 bg-slate-800 text-white rounded text-sm hover:bg-slate-900 transition-colors"
                    >
                        <CheckSquare size={16} /> Finalize & View Term Sheet
                    </button>
                )}
            </div>

            {/* Tab Content */}
            <div className="min-h-[500px]">
                
                {/* 0. ELIGIBILITY ANALYSIS - Nueva pestaña exhaustiva */}
                {activeTab === 'eligibility' && activeCase && (
                    <div className="space-y-6">
                        <div className="flex justify-between items-center mb-4">
                            <div>
                                <h2 className="text-2xl font-bold text-slate-800">Análisis Exhaustivo de Elegibilidad</h2>
                                <p className="text-slate-600 mt-1">Evaluación detallada de todos los estándares BBVA con segmentación por actividad</p>
                            </div>
                            <div className="flex gap-2">
                                <select 
                                    value={filterStatus}
                                    onChange={(e) => setFilterStatus(e.target.value as 'ALL' | 'IN' | 'OUT' | 'POTENTIAL')}
                                    className="px-4 py-2 border border-slate-300 rounded-lg text-sm"
                                >
                                    <option value="ALL">Todos</option>
                                    <option value="IN">Elegibles</option>
                                    <option value="POTENTIAL">Potenciales</option>
                                    <option value="OUT">No Elegibles</option>
                                </select>
                            </div>
                        </div>

                        {/* Resumen General */}
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                            <SummaryCard 
                                title="Elegibles"
                                value={eligibilityAnalyses.filter(a => a.status === 'IN').length}
                                total={eligibilityAnalyses.length}
                                color="emerald"
                                icon={<CheckCircle2 />}
                            />
                            <SummaryCard 
                                title="Potenciales"
                                value={eligibilityAnalyses.filter(a => a.status === 'POTENTIAL').length}
                                total={eligibilityAnalyses.length}
                                color="amber"
                                icon={<AlertCircle />}
                            />
                            <SummaryCard 
                                title="No Elegibles"
                                value={eligibilityAnalyses.filter(a => a.status === 'OUT').length}
                                total={eligibilityAnalyses.length}
                                color="red"
                                icon={<X />}
                            />
                            <SummaryCard 
                                title="Actividades"
                                value={segmentedAnalysis.length}
                                total={segmentedAnalysis.length}
                                color="blue"
                                icon={<Filter />}
                            />
                        </div>

                        {/* Segmentación por Actividad */}
                        <div className="space-y-4">
                            <h3 className="text-lg font-bold text-slate-800">Segmentación por Actividad</h3>
                            {segmentedAnalysis.map((segment, idx) => (
                                <SegmentCard 
                                    key={idx}
                                    segment={segment}
                                    isExpanded={expandedSegments.has(segment.activity)}
                                    onToggle={() => {
                                        const newSet = new Set(expandedSegments);
                                        if (newSet.has(segment.activity)) {
                                            newSet.delete(segment.activity);
                                        } else {
                                            newSet.add(segment.activity);
                                        }
                                        setExpandedSegments(newSet);
                                    }}
                                    filterStatus={filterStatus}
                                />
                            ))}
                        </div>
                    </div>
                )}

                {/* 1. PITCH GENERATION MEJORADO */}
                {activeTab === 'pitch' && activeCase && activeCase.recommendation && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        <div>
                            <div className="bg-gradient-to-br from-blue-900 to-slate-900 text-white p-8 rounded-xl shadow-lg">
                                <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                                    <Zap className="text-yellow-400" />
                                    Commercial Pitch Script
                                </h2>
                                <div className="space-y-6 text-blue-50 leading-relaxed font-serif text-lg">
                                    <p>"{exhaustivePitch || activeCase.recommendation.generatedPitch}"</p>
                                    
                                    {/* Enhanced Gap Integration */}
                                    {hasMaturityGaps && (
                                        <div className="mt-4 pt-4 border-t border-white/20">
                                            <p className="mb-4">
                                                "Moreover, our diagnostic highlights a strategic opportunity to strengthen your ESG profile, specifically regarding <strong>{gaps[0].gapDescription.toLowerCase()}</strong>."
                                            </p>
                                            <p>
                                                "By structuring this transaction as a {activeCase.recommendation.primary}, we can {activeCase.recommendation.primary.includes('KPI') ? 'incorporate performance targets' : 'channel proceeds'} to directly address this gap. This approach not only secures competitive financing but also signals to stakeholders your commitment to best-in-class {gaps[0].topicId.startsWith('E') ? 'environmental stewardship' : gaps[0].topicId.startsWith('S') ? 'social responsibility' : 'corporate governance'}."
                                            </p>
                                        </div>
                                    )}
                                </div>
                                <div className="mt-8 pt-6 border-t border-white/20 flex justify-between items-center">
                                    <span className="text-xs uppercase tracking-widest opacity-60">AI Generated • {new Date().toLocaleDateString()}</span>
                                    <button 
                                        onClick={async () => {
                                            const pitchText = activeCase.recommendation?.generatedPitch || '';
                                            try {
                                                await navigator.clipboard.writeText(pitchText);
                                                alert('Pitch copiado al portapapeles');
                                            } catch (err) {
                                                console.error('Error al copiar:', err);
                                                alert('Error al copiar. Por favor, selecciona y copia manualmente.');
                                            }
                                        }}
                                        className="flex items-center gap-2 px-4 py-2 bg-white/10 rounded hover:bg-white/20 transition-colors text-sm"
                                    >
                                        <Copy size={16} /> Copy to Clipboard
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-6">
                            <h3 className="font-bold text-slate-800">Deal Context & Drivers</h3>
                            
                            {/* Value Drivers */}
                            <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm">
                                <h4 className="text-xs font-bold text-slate-400 uppercase mb-3">Key Value Drivers</h4>
                                <ul className="space-y-3">
                                    <li className="flex gap-3 text-sm text-slate-600">
                                        <ArrowRight size={16} className="text-blue-500 flex-shrink-0 mt-0.5" />
                                        <span>Product: <strong>{activeCase.recommendation.channelingProduct}</strong></span>
                                    </li>
                                    <li className="flex gap-3 text-sm text-slate-600">
                                        <ArrowRight size={16} className="text-blue-500 flex-shrink-0 mt-0.5" />
                                        <span>Alignment: BBVA Sustainability Standard (Verified)</span>
                                    </li>
                                    {activeCase.inputs.esgProfile.transitionRisk >= 4 && (
                                        <li className="flex gap-3 text-sm text-slate-600">
                                            <ArrowRight size={16} className="text-amber-500 flex-shrink-0 mt-0.5" />
                                            <span>Mitigation: Transition Risk coverage</span>
                                        </li>
                                    )}
                                    {activeCase.recommendation.pricingMechanism && (
                                        <li className="flex gap-3 text-sm text-slate-600">
                                            <ArrowRight size={16} className="text-emerald-500 flex-shrink-0 mt-0.5" />
                                            <span>Pricing: Ajuste simétrico ±{activeCase.recommendation.pricingMechanism.adjustmentPercentage}%</span>
                                        </li>
                                    )}
                                    {activeCase.recommendation.verificationRequirements && activeCase.recommendation.verificationRequirements.length > 0 && (
                                        <li className="flex gap-3 text-sm text-slate-600">
                                            <ArrowRight size={16} className="text-indigo-500 flex-shrink-0 mt-0.5" />
                                            <span>Verification: {activeCase.recommendation.verificationRequirements[0].type} ({activeCase.recommendation.verificationRequirements[0].tier || 'N/A'})</span>
                                        </li>
                                    )}
                                </ul>
                            </div>
                            
                            {/* Eligibility Criteria */}
                            {activeCase.recommendation.eligibilityCriteria && (
                                <div className="bg-blue-50 p-6 rounded-lg border border-blue-200">
                                    <h4 className="text-xs font-bold text-blue-700 uppercase mb-3">Criterios de Elegibilidad</h4>
                                    <div className="space-y-2 text-sm">
                                        {activeCase.recommendation.eligibilityCriteria.useOfFunds && (
                                            <div className="flex items-center gap-2 text-blue-800">
                                                <CheckSquare size={14} className="text-blue-600" />
                                                <span>Uso de Fondos (Use of Proceeds)</span>
                                            </div>
                                        )}
                                        {activeCase.recommendation.eligibilityCriteria.kpiLinked && (
                                            <div className="flex items-center gap-2 text-blue-800">
                                                <CheckSquare size={14} className="text-blue-600" />
                                                <span>Vinculado a KPIs (KPI-linked)</span>
                                            </div>
                                        )}
                                        {activeCase.recommendation.eligibilityCriteria.complianceNotes && activeCase.recommendation.eligibilityCriteria.complianceNotes.length > 0 && (
                                            <div className="mt-3 pt-3 border-t border-blue-200">
                                                <p className="text-xs font-semibold text-blue-600 mb-1">Notas de Cumplimiento:</p>
                                                {activeCase.recommendation.eligibilityCriteria.complianceNotes.map((note, i) => (
                                                    <p key={i} className="text-xs text-blue-700">{note}</p>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* Identified Gaps from Maturity Analysis */}
                            {hasMaturityGaps && (
                                <div className="bg-amber-50 p-6 rounded-lg border border-amber-200">
                                    <h4 className="text-xs font-bold text-amber-700 uppercase mb-3 flex items-center gap-2">
                                        <TrendingUp size={14} /> Upsell Opportunities
                                    </h4>
                                    <div className="space-y-3">
                                        {activeCase.inputs.esgProfile.identifiedGaps?.map((gap, i) => (
                                            <div key={i} className="text-sm">
                                                <p className="font-semibold text-amber-900">{gap.gapDescription}</p>
                                                <p className="text-amber-800/80">
                                                    Suggest {gap.suggestedProductType} structure ({gap.suggestedPurposeCode})
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* 2. BBVA STANDARDS LIBRARY */}
                {activeTab === 'standards' && (
                    <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
                        <div className="p-6 border-b border-slate-100 bg-slate-50 flex flex-col md:flex-row justify-between items-center gap-4">
                            <div>
                                <h2 className="text-lg font-bold text-slate-800">Sustainability Standards</h2>
                                <p className="text-sm text-slate-500">BBVA Framework for Sustainable Finance</p>
                            </div>
                            <input 
                                type="text" 
                                placeholder="Search by sector or activity..." 
                                className="px-4 py-2 border border-slate-300 rounded-lg w-full md:w-80"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <div className="divide-y divide-slate-100">
                            {filteredStandards.map((std) => (
                                <div key={std.id} className="p-6 hover:bg-slate-50 transition-colors">
                                    <div className="flex justify-between items-start mb-2">
                                        <div className="flex items-center gap-2">
                                            {std.category.includes('Social') || std.category.includes('Education') ? <Heart size={18} className="text-rose-500" /> : 
                                             std.category.includes('Energy') ? <Zap size={18} className="text-yellow-500" /> :
                                             <Leaf size={18} className="text-emerald-500" />}
                                            <span className="font-semibold text-slate-800">{std.category}</span>
                                        </div>
                                        <span className="text-xs font-mono bg-slate-100 px-2 py-1 rounded text-slate-500">{std.bbvaLabel}</span>
                                    </div>
                                    <h4 className="text-md font-medium text-blue-700 mb-3">{std.activity}</h4>
                                    
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="text-sm">
                                            <p className="text-xs font-semibold text-slate-500 uppercase mb-2">Thresholds</p>
                                            <ul className="list-disc list-inside space-y-1 text-slate-700">
                                                {std.thresholds.map((t, i) => <li key={i}>{t}</li>)}
                                            </ul>
                                        </div>
                                        <div className="text-sm">
                                            <p className="text-xs font-semibold text-slate-500 uppercase mb-2">Required Documentation</p>
                                            <ul className="list-disc list-inside space-y-1 text-slate-600 bg-slate-50 p-3 rounded">
                                                {std.documentation.map((d, i) => <li key={i}>{d}</li>)}
                                            </ul>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* 3. CHANNELING FRAMEWORK */}
                {activeTab === 'channeling' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        <ChannelingCard 
                            title="Bilateral Loans"
                            icon={<Building className="text-blue-500" />}
                            description="Standard lending for Retail and SME clients."
                            criteria={["Amount < €50M", "Standardized documentation", "Fast track approval"]}
                        />
                         <ChannelingCard 
                            title="Syndicated Loans"
                            icon={<Building className="text-indigo-500" />}
                            description="Club deals or syndicates for larger Corporate deals."
                            criteria={["Amount €50M - €500M", "LMA/LSTA documentation", "Multiple banks involved"]}
                        />
                         <ChannelingCard 
                            title="Public Bonds"
                            icon={<Globe className="text-emerald-500" />}
                            description="Capital markets instruments for large cap clients."
                            criteria={["Amount > €500M", "ICMA Principles", "Second Party Opinion (SPO) Required"]}
                        />
                    </div>
                )}

            </div>
        </div>
    );
};

// Componentes auxiliares
const SummaryCard = ({ title, value, total, color, icon }: { 
    title: string; 
    value: number; 
    total: number; 
    color: 'emerald' | 'amber' | 'red' | 'blue';
    icon: React.ReactNode;
}) => {
    const colorClasses = {
        emerald: 'bg-emerald-50 border-emerald-200 text-emerald-700',
        amber: 'bg-amber-50 border-amber-200 text-amber-700',
        red: 'bg-red-50 border-red-200 text-red-700',
        blue: 'bg-blue-50 border-blue-200 text-blue-700'
    };
    
    return (
        <div className={`p-4 rounded-lg border ${colorClasses[color]}`}>
            <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-semibold">{title}</span>
                {icon}
            </div>
            <div className="text-2xl font-bold">{value}</div>
            <div className="text-xs opacity-70">de {total} estándares</div>
        </div>
    );
};

const SegmentCard = ({ 
    segment, 
    isExpanded, 
    onToggle, 
    filterStatus 
}: { 
    segment: SegmentedUseOfProceeds; 
    isExpanded: boolean; 
    onToggle: () => void;
    filterStatus: 'ALL' | 'IN' | 'OUT' | 'POTENTIAL';
}) => {
    const filteredStandards = segment.standards.filter(s => {
        if (filterStatus === 'ALL') return true;
        return s.status === filterStatus;
    });

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'IN': return 'bg-emerald-100 text-emerald-800 border-emerald-300';
            case 'POTENTIAL': return 'bg-amber-100 text-amber-800 border-amber-300';
            case 'OUT': return 'bg-red-100 text-red-800 border-red-300';
            default: return 'bg-slate-100 text-slate-800 border-slate-300';
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'IN': return <CheckCircle2 size={14} />;
            case 'POTENTIAL': return <AlertCircle size={14} />;
            case 'OUT': return <X size={14} />;
            default: return null;
        }
    };

    return (
        <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
            <div 
                className="p-4 cursor-pointer hover:bg-slate-50 transition-colors flex justify-between items-center"
                onClick={onToggle}
            >
                <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                        <h4 className="font-bold text-slate-800">{segment.activity}</h4>
                        <span className={`px-2 py-1 rounded text-xs font-semibold border ${getStatusColor(segment.recommendedStructure === RecommendationType.NOT_ELIGIBLE ? 'OUT' : 'IN')}`}>
                            {segment.recommendedStructure === RecommendationType.GREEN_LOAN ? 'UoP' :
                             segment.recommendedStructure === RecommendationType.SLL ? 'SLL' :
                             segment.recommendedStructure === RecommendationType.SLL_BOND ? 'Bond' : 'N/A'}
                        </span>
                    </div>
                    <p className="text-sm text-slate-600">{segment.rationale}</p>
                    <div className="flex gap-4 mt-2 text-xs">
                        <span className="text-emerald-700 font-semibold">{segment.totalEligible} Elegibles</span>
                        <span className="text-amber-700 font-semibold">{segment.totalPotential} Potenciales</span>
                        <span className="text-red-700 font-semibold">{segment.totalExcluded} Excluidos</span>
                    </div>
                </div>
                <div className="ml-4">
                    {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                </div>
            </div>
            
            {isExpanded && (
                <div className="border-t border-slate-100 p-4 bg-slate-50">
                    <div className="space-y-3">
                        {filteredStandards.map((analysis, idx) => (
                            <div key={idx} className={`p-3 rounded border ${getStatusColor(analysis.status)}`}>
                                <div className="flex justify-between items-start mb-2">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2 mb-1">
                                            {getStatusIcon(analysis.status)}
                                            <span className="font-semibold text-sm">{analysis.standard.activity}</span>
                                            <span className="text-xs font-mono opacity-70">{analysis.standard.bbvaLabel}</span>
                                        </div>
                                        <p className="text-xs mb-2">{analysis.rationale}</p>
                                        <div className="space-y-1">
                                            {analysis.reasons.slice(0, 3).map((reason, i) => (
                                                <p key={i} className="text-xs opacity-80">• {reason}</p>
                                            ))}
                                        </div>
                                        {analysis.conditions.length > 0 && (
                                            <div className="mt-2 pt-2 border-t border-current/20">
                                                <p className="text-xs font-semibold mb-1">Condiciones:</p>
                                                {analysis.conditions.map((cond, i) => (
                                                    <p key={i} className="text-xs opacity-80">• {cond}</p>
                                                ))}
                                            </div>
                                        )}
                                        {analysis.alternativeApproach && (
                                            <div className="mt-2 pt-2 border-t border-current/20">
                                                <p className="text-xs font-semibold mb-1">Enfoque Alternativo:</p>
                                                <p className="text-xs opacity-80">{analysis.alternativeApproach}</p>
                                            </div>
                                        )}
                                    </div>
                                    <div className="ml-4 text-xs">
                                        <span className={`px-2 py-1 rounded font-semibold ${getStatusColor(analysis.status)}`}>
                                            {analysis.recommendedProductType === RecommendationType.GREEN_LOAN ? 'UoP' :
                                             analysis.recommendedProductType === RecommendationType.SLL ? 'SLL' :
                                             analysis.recommendedProductType === RecommendationType.SLL_BOND ? 'Bond' : 'N/A'}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

const ChannelingCard = ({ title, icon, description, criteria }: { title: string, icon: any, description: string, criteria: string[] }) => (
    <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
        <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-slate-50 rounded-lg">{icon}</div>
            <h3 className="font-bold text-slate-800">{title}</h3>
        </div>
        <p className="text-sm text-slate-600 mb-6">{description}</p>
        <div className="border-t border-slate-100 pt-4">
            <p className="text-xs font-semibold text-slate-400 uppercase mb-2">Criteria</p>
            <ul className="space-y-2">
                {criteria.map((c, i) => (
                    <li key={i} className="text-sm text-slate-700 flex items-start gap-2">
                        <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-blue-500 flex-shrink-0"></span>
                        {c}
                    </li>
                ))}
            </ul>
        </div>
    </div>
);

// Función para generar pitch exhaustivo mejorado
function generateExhaustivePitch(
    caseData: Case,
    segmentedAnalysis: SegmentedUseOfProceeds[],
    eligibilityAnalyses: EligibilityAnalysis[]
): string {
    const eligibleSegments = segmentedAnalysis.filter(s => s.totalEligible > 0);
    const potentialSegments = segmentedAnalysis.filter(s => s.totalPotential > 0);
    const totalEligible = eligibilityAnalyses.filter(a => a.status === 'IN').length;
    const totalStandards = eligibilityAnalyses.length;
    const eligibleStandards = eligibilityAnalyses.filter(a => a.status === 'IN');
    
    let pitch = caseData.recommendation?.generatedPitch || '';
    
    // Sección 1: Resumen de elegibilidad
    if (totalEligible > 0) {
        pitch += `\n\nNuestro análisis exhaustivo de elegibilidad ha evaluado ${totalStandards} estándares BBVA, identificando ${totalEligible} como elegibles directamente para este caso. `;
        
        // Detalle por actividad
        if (eligibleSegments.length > 0) {
            pitch += `Las áreas de actividad con mayor alineación son: `;
            const topSegments = eligibleSegments
                .sort((a, b) => b.totalEligible - a.totalEligible)
                .slice(0, 3);
            pitch += topSegments.map(s => `${s.activity} (${s.totalEligible} estándares elegibles)`).join(', ');
            pitch += `. `;
        }
        
        // Mencionar estándares clave elegibles
        const keyStandards = eligibleStandards
            .filter(a => a.confidence === 'High')
            .slice(0, 3);
        if (keyStandards.length > 0) {
            pitch += `Los estándares más relevantes incluyen: `;
            pitch += keyStandards.map(a => `${a.standard.activity} (${a.standard.bbvaLabel})`).join(', ');
            pitch += `. `;
        }
    }
    
    // Sección 2: Potenciales con ajustes
    if (potentialSegments.length > 0) {
        pitch += `\n\nAdicionalmente, identificamos ${potentialSegments.length} área(s) con potencial de elegibilidad mediante ajustes menores: `;
        pitch += potentialSegments.map(s => `${s.activity} (${s.totalPotential} estándares potenciales)`).join(', ');
        pitch += `. Estos pueden ser incorporados mediante modificaciones al alcance del proyecto o considerando estructuras alternativas como Sustainability-Linked Loans. `;
    }
    
    // Sección 3: Formato de producto recomendado por actividad
    if (eligibleSegments.length > 0) {
        pitch += `\n\nEn cuanto al formato de producto, nuestro análisis recomienda: `;
        const productRecommendations = new Map<RecommendationType, string[]>();
        eligibleSegments.forEach(s => {
            if (!productRecommendations.has(s.recommendedStructure)) {
                productRecommendations.set(s.recommendedStructure, []);
            }
            productRecommendations.get(s.recommendedStructure)!.push(s.activity);
        });
        
        const recommendations: string[] = [];
        productRecommendations.forEach((activities, product) => {
            const productName = product === RecommendationType.GREEN_LOAN ? 'Use of Proceeds (UoP)' :
                               product === RecommendationType.SLL ? 'Sustainability-Linked Loan (SLL)' :
                               product === RecommendationType.SLL_BOND ? 'Sustainability-Linked Bond' : 'producto estándar';
            recommendations.push(`${productName} para ${activities.join(', ')}`);
        });
        pitch += recommendations.join('; ');
        pitch += `. `;
    }
    
    // Sección 4: Cierre
    const eligibilityRate = Math.round((totalEligible / totalStandards) * 100);
    if (eligibilityRate >= 50) {
        pitch += `Esta alta tasa de elegibilidad (${eligibilityRate}%) demuestra una sólida alineación con los criterios de sostenibilidad de BBVA y posiciona favorablemente esta transacción para obtener condiciones competitivas.`;
    } else if (eligibilityRate >= 25) {
        pitch += `Con una tasa de elegibilidad del ${eligibilityRate}%, este caso presenta oportunidades claras de estructuración sostenible, especialmente considerando los estándares potenciales identificados.`;
    } else {
        pitch += `Aunque la elegibilidad directa es limitada (${eligibilityRate}%), nuestro análisis identifica vías alternativas mediante estructuras SLL o ajustes al proyecto que pueden mejorar significativamente el perfil de sostenibilidad.`;
    }
    
    return pitch;
}