import React from 'react';
import { Recommendation, RecommendationType, Case } from '../types';
import { CheckCircle, AlertTriangle, TrendingUp, Leaf, Quote, Globe, Wallet } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis } from 'recharts';

// Need to pass full case sometimes to access ESG profile if not in recommendation, 
// but recommendation usually computed from input. 
// We will update the logic to assume `RecommendationCard` receives the Rec.
// To visualize ESG overlay, we might need the input data too. 
// Let's assume for now we only have Rec, but Rec logic didn't return ESG values in `score`.
// For the MVP, we will pass the "input" implicitly or assume Rec carries derived data.
// A cleaner way is to pass `caseInput` to this component as well. 

export const RecommendationCard: React.FC<{ recommendation: Recommendation, esgProfile?: any }> = ({ recommendation, esgProfile }) => {
  const isEligible = recommendation.primary !== RecommendationType.NOT_ELIGIBLE;
  const isUoP = recommendation.primary === RecommendationType.GREEN_LOAN;

  const chartData = [
    { name: 'Green Loan', score: recommendation.score.uopScore },
    { name: 'SLL', score: recommendation.score.sllScore },
  ];

  // Mocking profile if not passed (though App should pass it)
  const safeProfile = esgProfile || { transitionRisk: 3, physicalRisk: 2, natureRisk: 2, socialRisk: 2, governanceScore: 3 };

  const radarData = [
      { subject: 'Transition', A: safeProfile.transitionRisk, fullMark: 5 },
      { subject: 'Adaptation', A: safeProfile.physicalRisk, fullMark: 5 },
      { subject: 'Nature', A: safeProfile.natureRisk, fullMark: 5 },
      { subject: 'Social', A: safeProfile.socialRisk, fullMark: 5 },
      { subject: 'Governance', A: 6 - safeProfile.governanceScore, fullMark: 5 }, // Invert Gov (1 is bad in chart?) No, let's keep risk logic.
  ];

  return (
    <div className="space-y-6">
      
      {/* 1. Header & Channeling */}
      <div className={`p-6 rounded-lg border-l-8 shadow-sm flex flex-col md:flex-row justify-between items-start gap-4
        ${isEligible 
            ? (isUoP ? 'bg-emerald-50 border-emerald-500' : 'bg-indigo-50 border-indigo-500') 
            : 'bg-red-50 border-red-500'}`}>
        <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
                <h2 className={`text-2xl font-bold ${isEligible ? (isUoP ? 'text-emerald-800' : 'text-indigo-800') : 'text-red-800'}`}>
                    {recommendation.primary}
                </h2>
                {isEligible && (
                    <span className="bg-white/60 px-2 py-1 rounded text-xs font-semibold border border-black/10 text-slate-600 flex items-center gap-1">
                        <Wallet size={12} />
                        {recommendation.channelingProduct}
                    </span>
                )}
            </div>
            <p className="text-slate-700 mb-3 text-sm">{recommendation.rationale}</p>
        </div>
        <div className="hidden md:block">
            {isEligible ? (isUoP ? <Leaf size={40} className="text-emerald-400" /> : <TrendingUp size={40} className="text-indigo-400" />) : <AlertTriangle size={40} className="text-red-400" />}
        </div>
      </div>

      {/* 2. Automated Pitch */}
      {isEligible && (
          <div className="bg-gradient-to-r from-blue-50 to-slate-50 border border-blue-100 p-6 rounded-lg shadow-sm relative">
              <Quote className="absolute top-4 left-4 text-blue-200" size={40} />
              <div className="relative z-10 pl-8">
                  <h3 className="text-xs font-bold text-blue-600 uppercase mb-2 tracking-wider">Automated Commercial Pitch</h3>
                  <p className="text-slate-800 italic text-lg leading-relaxed font-serif">
                      "{recommendation.generatedPitch}"
                  </p>
                  <div className="mt-4 flex gap-2">
                      <span className="text-xs font-semibold text-slate-500 bg-white px-2 py-1 rounded border">Target: {recommendation.financeablePurposes.join(', ')}</span>
                  </div>
              </div>
          </div>
      )}

      {/* 3. Analysis: Radar (ESG) vs Score (Fit) */}
      {isEligible && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* ESG Overlay Radar */}
            <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200 flex flex-col items-center">
                <h3 className="text-sm font-bold text-slate-500 uppercase mb-2 w-full text-left">ESG Risk Characterization</h3>
                <div className="h-56 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                            <PolarGrid />
                            <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10 }} />
                            <PolarRadiusAxis angle={30} domain={[0, 5]} />
                            <Radar name="Client Risk" dataKey="A" stroke="#2563eb" fill="#3b82f6" fillOpacity={0.4} />
                        </RadarChart>
                    </ResponsiveContainer>
                </div>
                <p className="text-xs text-center text-slate-400 mt-[-10px]">Scale: 1 (Low Risk) - 5 (Critical)</p>
            </div>
            
            {/* Fit Score Bar */}
            <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
                <h3 className="text-sm font-bold text-slate-500 uppercase mb-4">Product Fit Score</h3>
                <div className="h-48 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData} layout="vertical">
                            <XAxis type="number" domain={[0, 100]} hide />
                            <YAxis dataKey="name" type="category" width={80} tick={{fontSize: 12}} />
                            <Tooltip />
                            <Bar dataKey="score" radius={[0, 4, 4, 0]} barSize={30}>
                                {chartData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.name === 'Green Loan' ? '#10b981' : '#6366f1'} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>
          </div>
      )}

      {/* 4. Structuring Details */}
      {isEligible && (
          <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
              <h3 className="text-lg font-bold text-slate-800 mb-4 border-b pb-2">Technical Structuring</h3>
              
              {isUoP && recommendation.suggestedUoPCategories && (
                  <div>
                      <h4 className="font-semibold text-emerald-700 mb-2">Eligible Use of Proceeds Categories</h4>
                      <div className="flex flex-wrap gap-2">
                          {recommendation.suggestedUoPCategories.map((cat) => (
                              <span key={cat} className="px-3 py-1 bg-emerald-100 text-emerald-800 rounded-full text-sm">
                                  {cat}
                              </span>
                          ))}
                      </div>
                  </div>
              )}

              {!isUoP && recommendation.suggestedKPIs && (
                  <div>
                      <h4 className="font-semibold text-indigo-700 mb-4">Recommended KPIs & Targets</h4>
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-slate-50 text-slate-600">
                                <tr>
                                    <th className="p-2">KPI</th>
                                    <th className="p-2">Baseline</th>
                                    <th className="p-2">Year 1 SPT</th>
                                    <th className="p-2">Year 2 SPT</th>
                                </tr>
                            </thead>
                            <tbody>
                                {recommendation.suggestedKPIs.map((kpi) => (
                                    <tr key={kpi.id} className="border-b border-slate-100">
                                        <td className="p-2 font-medium">{kpi.name}</td>
                                        <td className="p-2 text-slate-500">{kpi.baseline}</td>
                                        <td className="p-2">{kpi.sptYear1}</td>
                                        <td className="p-2">{kpi.sptYear2}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                      </div>
                  </div>
              )}
          </div>
      )}
    </div>
  );
};