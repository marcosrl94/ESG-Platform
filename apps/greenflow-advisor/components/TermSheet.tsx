import React from 'react';
import { Case, RecommendationType } from '../types';
import { ArrowLeft, Download } from 'lucide-react';

export const TermSheet: React.FC<{ caseData: Case; onBack: () => void }> = ({ caseData, onBack }) => {
  const rec = caseData.recommendation!;
  
  return (
    <div className="bg-slate-100 min-h-screen p-8">
        {/* Actions Bar - Hidden on Print */}
        <div className="max-w-4xl mx-auto mb-6 flex justify-between no-print">
            <button onClick={onBack} className="flex items-center text-slate-500 hover:text-slate-800">
                <ArrowLeft size={18} className="mr-1" /> Return
            </button>
            <button onClick={() => window.print()} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded shadow hover:bg-blue-700">
                <Download size={18} /> Print / Save as PDF
            </button>
        </div>

        {/* Paper Document */}
        <div className="max-w-4xl mx-auto bg-white shadow-lg p-12 min-h-[1100px] text-slate-800 relative">
            
            {/* Header */}
            <div className="flex justify-between items-end border-b-2 border-blue-900 pb-4 mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-blue-900 uppercase">Sustainable Finance</h1>
                    <h2 className="text-xl text-slate-500">Indicative Term Sheet</h2>
                </div>
                <div className="text-right text-sm text-slate-400">
                    <p>Generated: {new Date().toLocaleDateString()}</p>
                    <p>Ref: {caseData.id}</p>
                </div>
            </div>

            {/* Disclaimer */}
            <div className="bg-yellow-50 border border-yellow-200 p-3 text-xs text-yellow-800 mb-8 text-justify">
                <strong>INTERNAL USE ONLY / DRAFT.</strong> This document is a generated proposal based on preliminary inputs. 
                It does not constitute a credit offer. All structures are subject to Credit, Legal, and ESG validation.
            </div>

            {/* Core Table */}
            <div className="mb-8">
                <h3 className="text-sm font-bold bg-slate-100 p-2 border-l-4 border-blue-600 mb-4 uppercase">1. General Terms</h3>
                <div className="grid grid-cols-2 gap-y-4 gap-x-8 text-sm">
                    <div className="border-b border-slate-100 pb-1"><span className="font-semibold block text-slate-500">Borrower</span> {caseData.inputs.clientName}</div>
                    <div className="border-b border-slate-100 pb-1"><span className="font-semibold block text-slate-500">Sector</span> {caseData.inputs.sector}</div>
                    <div className="border-b border-slate-100 pb-1"><span className="font-semibold block text-slate-500">Amount</span> €{caseData.inputs.amount}M</div>
                    <div className="border-b border-slate-100 pb-1"><span className="font-semibold block text-slate-500">Product Type</span> <span className="font-bold text-blue-900">{rec.primary}</span></div>
                    <div className="col-span-2 border-b border-slate-100 pb-1"><span className="font-semibold block text-slate-500">Purpose</span> {caseData.inputs.projectDescription}</div>
                </div>
            </div>

            {/* Structuring Section */}
            <div className="mb-8">
                <h3 className="text-sm font-bold bg-slate-100 p-2 border-l-4 border-blue-600 mb-4 uppercase">2. Sustainability Structure</h3>
                
                <div className="text-sm space-y-4">
                    <p className="italic text-slate-600">{rec.rationale}</p>

                    {rec.primary === RecommendationType.GREEN_LOAN && (
                        <div className="border rounded p-4">
                            <p className="font-semibold mb-2">Eligible Green Categories:</p>
                            <ul className="list-disc list-inside text-slate-700">
                                {rec.suggestedUoPCategories?.map(c => <li key={c}>{c}</li>)}
                            </ul>
                            <p className="mt-2 text-xs text-slate-500">Requires Second Party Opinion (SPO) or internal validation depending on size.</p>
                        </div>
                    )}

                    {rec.primary === RecommendationType.SLL && (
                        <div className="border rounded p-0 overflow-hidden">
                            <table className="w-full text-left">
                                <thead className="bg-slate-50">
                                    <tr>
                                        <th className="p-2 border-b">KPI</th>
                                        <th className="p-2 border-b">Target Y1</th>
                                        <th className="p-2 border-b">Target Y2</th>
                                        <th className="p-2 border-b">Target Y3</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {rec.suggestedKPIs?.map((k, i) => (
                                        <tr key={i} className="border-b last:border-0">
                                            <td className="p-2 font-medium">{k.name}</td>
                                            <td className="p-2 text-slate-600">{k.sptYear1}</td>
                                            <td className="p-2 text-slate-600">{k.sptYear2}</td>
                                            <td className="p-2 text-slate-600">{k.sptYear3}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            {/* Pricing Mechanics */}
            <div className="mb-8">
                <h3 className="text-sm font-bold bg-slate-100 p-2 border-l-4 border-blue-600 mb-4 uppercase">3. Pricing Mechanism</h3>
                <div className="text-sm text-slate-700">
                    {rec.pricingMechanism ? (
                        <>
                            <p className="mb-2">El margen se ajustará según el cumplimiento de los criterios de sostenibilidad definidos anteriormente.</p>
                            <ul className="list-disc list-inside ml-2 space-y-1">
                                <li><strong>Tipo de Ajuste:</strong> {rec.pricingMechanism.adjustmentType === 'Symmetric' ? 'Simétrico' : rec.pricingMechanism.adjustmentType === 'Asymmetric' ? 'Asimétrico' : 'Neutro'}</li>
                                <li><strong>Ajuste:</strong> ±{rec.pricingMechanism.adjustmentPercentage}% (si se cumplen/no se cumplen objetivos)</li>
                                {rec.pricingMechanism.floor !== undefined && (
                                    <li><strong>Suelo:</strong> Tipo de interés mínimo {rec.pricingMechanism.floor}%</li>
                                )}
                                <li><strong>Observación:</strong> {rec.pricingMechanism.observationFrequency === 'Annual' ? 'Anualmente' : rec.pricingMechanism.observationFrequency === 'Semi-annual' ? 'Semestralmente' : 'Trimestralmente'}, post-verificación.</li>
                                {rec.pricingMechanism.triggerConditions && rec.pricingMechanism.triggerConditions.length > 0 && (
                                    <li className="mt-2"><strong>Condiciones:</strong> {rec.pricingMechanism.triggerConditions.join(', ')}</li>
                                )}
                            </ul>
                        </>
                    ) : (
                        <>
                            <p className="mb-2">El margen se ajustará basado en el cumplimiento de los criterios de sostenibilidad definidos anteriormente.</p>
                            <ul className="list-disc list-inside ml-2 space-y-1">
                                <li><strong>Premium:</strong> +2.5 bps (si falta reporte anual o objetivo no cumplido)</li>
                                <li><strong>Discount:</strong> -2.5 bps (si se cumplen todos los objetivos)</li>
                                <li><strong>Observación:</strong> Anualmente, post-auditoría.</li>
                            </ul>
                        </>
                    )}
                </div>
            </div>
            
            {/* Verification Requirements */}
            {rec.verificationRequirements && rec.verificationRequirements.length > 0 && (
                <div className="mb-8">
                    <h3 className="text-sm font-bold bg-slate-100 p-2 border-l-4 border-blue-600 mb-4 uppercase">4. Requisitos de Verificación</h3>
                    <div className="text-sm text-slate-700 space-y-3">
                        {rec.verificationRequirements.map((req, idx) => (
                            <div key={idx} className="border-l-2 border-blue-300 pl-4">
                                <p className="font-semibold">{req.type === 'SPO' ? 'Second Party Opinion (SPO)' : req.type === 'Internal' ? 'Validación Interna' : 'Verificación Terceros'}</p>
                                {req.tier && <p className="text-xs text-slate-500">Tier: {req.tier}</p>}
                                {req.provider && <p className="text-xs text-slate-500">Proveedor: {req.provider}</p>}
                                <p className="text-xs text-slate-600 mt-1">{req.scope}</p>
                                <p className="text-xs text-slate-500 mt-1">
                                    Timing: {req.timing === 'Pre-issuance' ? 'Pre-emisión' : req.timing === 'Annual' ? 'Anual' : 'Continuo'}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            )}
            
            {/* Documentation Requirements */}
            {rec.documentationRequirements && rec.documentationRequirements.length > 0 && (
                <div className="mb-8">
                    <h3 className="text-sm font-bold bg-slate-100 p-2 border-l-4 border-blue-600 mb-4 uppercase">5. Documentación Requerida</h3>
                    <ul className="list-disc list-inside ml-2 space-y-1 text-sm text-slate-700">
                        {rec.documentationRequirements.map((doc, idx) => (
                            <li key={idx}>{doc}</li>
                        ))}
                    </ul>
                </div>
            )}

            {/* Footer */}
            <div className="absolute bottom-12 left-12 right-12 text-center text-xs text-slate-400 border-t pt-4">
                Powered by GreenFlow Advisor • Confidential • Page 1 of 1
            </div>

        </div>
    </div>
  );
};