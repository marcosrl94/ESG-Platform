/**
 * Vista Maestra de Cliente/Filial
 * Muestra toda la información de sostenibilidad y exposición por sectores
 * Permite ver todas las oportunidades vinculadas
 */

import React, { useState } from 'react';
import { CompanyMasterProfile, SectorExposure, OpportunitySummary } from '../types/company';
import { Company } from '../types/circular';
import { Case } from '../types';
import { 
    Building2, MapPin, Users, TrendingUp, AlertTriangle, CheckCircle, 
    FileText, BarChart3, Target, ArrowLeft, Plus, ExternalLink, 
    Globe, Briefcase, Calendar, Award, Activity
} from 'lucide-react';

interface CompanyMasterViewProps {
    company: Company;
    opportunities: OpportunitySummary[];
    cases: Case[];
    onBack: () => void;
    onSelectOpportunity: (id: string) => void;
    onCreateOpportunity: (companyId: string, sector?: string) => void;
}

export const CompanyMasterView: React.FC<CompanyMasterViewProps> = ({
    company,
    opportunities,
    cases,
    onBack,
    onSelectOpportunity,
    onCreateOpportunity
}) => {
    const [activeTab, setActiveTab] = useState<'overview' | 'sustainability' | 'sectors' | 'opportunities' | 'history'>('overview');

    // Construir perfil maestro (simplificado - en producción usar CompanyService)
    const profile: Partial<CompanyMasterProfile> = {
        ...company,
        financials: {
            annualRevenue: company.onboardingData?.annualRevenue || 0,
            employees: company.onboardingData?.employees || 0,
            fiscalYearEnd: company.onboardingData?.fiscalYearEnd || '12-31',
            currency: 'EUR',
            lastUpdated: company.updatedAt
        }
    };

    const esgProfile = cases.length > 0 
        ? cases[0].inputs.esgProfile 
        : {
            transitionRisk: 3,
            physicalRisk: 3,
            natureRisk: 3,
            socialRisk: 3,
            governanceScore: 3
        };

    // Construir exposición por sectores
    const sectorExposure: SectorExposure[] = [];
    const sectorMap = new Map<string, SectorExposure>();
    
    cases.forEach(c => {
        const sector = c.inputs.sector;
        if (!sectorMap.has(sector)) {
            sectorMap.set(sector, {
                id: `sector-${sector}`,
                sector: sector,
                revenuePercentage: 0,
                geographies: [c.inputs.country],
                opportunities: cases.filter(c2 => c2.inputs.sector === sector).map(c2 => c2.id),
                status: 'Active',
                lastUpdated: c.updatedAt
            });
        } else {
            const exp = sectorMap.get(sector)!;
            if (!exp.geographies.includes(c.inputs.country)) {
                exp.geographies.push(c.inputs.country);
            }
            if (!exp.opportunities.includes(c.id)) {
                exp.opportunities.push(c.id);
            }
        }
    });

    sectorExposure.push(...Array.from(sectorMap.values()));

    // Estadísticas
    const stats = {
        totalOpportunities: opportunities.length,
        activeOpportunities: opportunities.filter(o => o.status === 'Active' || o.status === 'In Negotiation').length,
        totalVolume: cases.reduce((sum, c) => sum + c.inputs.amount, 0),
        activeContracts: opportunities.filter(o => o.stage === 'Contract').length,
        sectors: sectorExposure.length
    };

    return (
        <div className="min-h-screen bg-slate-50">
            {/* Header */}
            <div className="bg-white border-b border-slate-200 sticky top-0 z-40">
                <div className="max-w-7xl mx-auto px-8 py-6">
                    <div className="flex items-center justify-between mb-4">
                        <button 
                            onClick={onBack}
                            className="flex items-center text-slate-600 hover:text-slate-900 mb-4"
                        >
                            <ArrowLeft size={18} className="mr-2" />
                            Volver al Dashboard
                        </button>
                        <button
                            onClick={() => onCreateOpportunity(company.id)}
                            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
                        >
                            <Plus size={18} />
                            Nueva Oportunidad
                        </button>
                    </div>

                    {/* Información principal */}
                    <div className="flex items-start justify-between">
                        <div>
                            <div className="flex items-center gap-3 mb-2">
                                <Building2 size={32} className="text-blue-600" />
                                <div>
                                    <h1 className="text-3xl font-bold text-slate-900">{company.legalName}</h1>
                                    {company.tradingName && (
                                        <p className="text-slate-500">{company.tradingName}</p>
                                    )}
                                </div>
                            </div>
                            <div className="flex items-center gap-4 text-sm text-slate-600 mt-2">
                                {company.headquarters && (
                                    <div className="flex items-center gap-1">
                                        <MapPin size={14} />
                                        {company.headquarters.city}, {company.headquarters.country}
                                    </div>
                                )}
                                {company.sector && (
                                    <div className="flex items-center gap-1">
                                        <Briefcase size={14} />
                                        {company.sector}
                                    </div>
                                )}
                                {profile.financials && (
                                    <div className="flex items-center gap-1">
                                        <TrendingUp size={14} />
                                        €{profile.financials.annualRevenue}M Revenue
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Badges de estado */}
                        <div className="flex flex-col gap-2 items-end">
                            {esgProfile.maturityScore !== undefined && (
                                <div className="flex items-center gap-2 bg-blue-50 px-3 py-1 rounded-full">
                                    <Award size={16} className="text-blue-600" />
                                    <span className="text-sm font-medium text-blue-900">
                                        Maturity: {esgProfile.maturityScore}/100
                                    </span>
                                </div>
                            )}
                            <div className="flex items-center gap-2 bg-slate-100 px-3 py-1 rounded-full">
                                <Activity size={16} className="text-slate-600" />
                                <span className="text-sm font-medium text-slate-700">
                                    {stats.activeOpportunities} Oportunidades Activas
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className="bg-white border-b border-slate-200">
                <div className="max-w-7xl mx-auto px-8">
                    <div className="flex gap-1">
                        {[
                            { id: 'overview', label: 'Resumen', icon: BarChart3 },
                            { id: 'sustainability', label: 'Sostenibilidad', icon: Target },
                            { id: 'sectors', label: 'Exposición por Sectores', icon: Globe },
                            { id: 'opportunities', label: 'Oportunidades', icon: Briefcase },
                            { id: 'history', label: 'Historial', icon: Calendar }
                        ].map(tab => {
                            const Icon = tab.icon;
                            return (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id as any)}
                                    className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors ${
                                        activeTab === tab.id
                                            ? 'border-blue-600 text-blue-600 font-medium'
                                            : 'border-transparent text-slate-600 hover:text-slate-900'
                                    }`}
                                >
                                    <Icon size={18} />
                                    {tab.label}
                                </button>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* Contenido */}
            <div className="max-w-7xl mx-auto px-8 py-8">
                {activeTab === 'overview' && (
                    <OverviewTab 
                        company={company}
                        profile={profile}
                        stats={stats}
                        esgProfile={esgProfile}
                        sectorExposure={sectorExposure}
                    />
                )}

                {activeTab === 'sustainability' && (
                    <SustainabilityTab 
                        esgProfile={esgProfile}
                        cases={cases}
                    />
                )}

                {activeTab === 'sectors' && (
                    <SectorsTab 
                        sectorExposure={sectorExposure}
                        cases={cases}
                        onCreateOpportunity={onCreateOpportunity}
                        companyId={company.id}
                    />
                )}

                {activeTab === 'opportunities' && (
                    <OpportunitiesTab 
                        opportunities={opportunities}
                        cases={cases}
                        onSelectOpportunity={onSelectOpportunity}
                        onCreateOpportunity={onCreateOpportunity}
                        companyId={company.id}
                    />
                )}

                {activeTab === 'history' && (
                    <HistoryTab cases={cases} opportunities={opportunities} />
                )}
            </div>
        </div>
    );
};

// Tab de Resumen
const OverviewTab: React.FC<any> = ({ company, profile, stats, esgProfile, sectorExposure }) => {
    return (
        <div className="space-y-6">
            {/* Estadísticas principales */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <StatCard 
                    title="Oportunidades Totales"
                    value={stats.totalOpportunities}
                    subtitle={`${stats.activeOpportunities} activas`}
                    icon={<Briefcase className="text-blue-500" />}
                />
                <StatCard 
                    title="Volumen Total"
                    value={`€${Math.round(stats.totalVolume)}M`}
                    subtitle="Acumulado"
                    icon={<TrendingUp className="text-emerald-500" />}
                />
                <StatCard 
                    title="Contratos Activos"
                    value={stats.activeContracts}
                    subtitle="En curso"
                    icon={<CheckCircle className="text-green-500" />}
                />
                <StatCard 
                    title="Sectores"
                    value={stats.sectors}
                    subtitle="Líneas de negocio"
                    icon={<Globe className="text-purple-500" />}
                />
            </div>

            {/* Perfil de riesgo */}
            <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
                <h3 className="text-lg font-bold text-slate-800 mb-4">Perfil de Riesgo ESG</h3>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                    <RiskIndicator label="Transition Risk" value={esgProfile.transitionRisk || 3} />
                    <RiskIndicator label="Physical Risk" value={esgProfile.physicalRisk || 3} />
                    <RiskIndicator label="Nature Risk" value={esgProfile.natureRisk || 3} />
                    <RiskIndicator label="Social Risk" value={esgProfile.socialRisk || 3} />
                    <RiskIndicator label="Governance" value={esgProfile.governanceScore || 3} invert />
                </div>
            </div>

            {/* Exposición por sectores (resumen) */}
            {sectorExposure.length > 0 && (
                <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
                    <h3 className="text-lg font-bold text-slate-800 mb-4">Exposición por Sectores</h3>
                    <div className="space-y-3">
                        {sectorExposure.map(sector => (
                            <div key={sector.id} className="flex items-center justify-between p-3 bg-slate-50 rounded">
                                <div>
                                    <div className="font-medium text-slate-900">{sector.sector}</div>
                                    <div className="text-sm text-slate-600">
                                        {sector.geographies.join(', ')} • {sector.opportunities.length} oportunidades
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div className="text-sm font-medium text-slate-700">{sector.revenuePercentage}%</div>
                                    <div className="text-xs text-slate-500">Revenue</div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

// Tab de Sostenibilidad
const SustainabilityTab: React.FC<any> = ({ esgProfile, cases }) => {
    const maturityScore = esgProfile.maturityScore || esgProfile.overallMaturityScore;
    const materialityMatrix = esgProfile.materialityMatrix || [];

    return (
        <div className="space-y-6">
            {/* Maturity Score */}
            {maturityScore !== undefined && (
                <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
                    <h3 className="text-lg font-bold text-slate-800 mb-4">Maturity Score</h3>
                    <div className="flex items-center gap-6">
                        <div className="text-5xl font-bold text-blue-600">{maturityScore}</div>
                        <div className="flex-1">
                            <div className="w-full bg-slate-200 rounded-full h-4 mb-2">
                                <div 
                                    className="bg-blue-600 h-4 rounded-full transition-all"
                                    style={{ width: `${maturityScore}%` }}
                                />
                            </div>
                            <p className="text-sm text-slate-600">
                                {maturityScore < 40 ? 'Beginner' : 
                                 maturityScore < 60 ? 'Developing' : 
                                 maturityScore < 80 ? 'Advanced' : 'Leading'}
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* Materialidad */}
            {materialityMatrix.length > 0 && (
                <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
                    <h3 className="text-lg font-bold text-slate-800 mb-4">Materialidad</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {materialityMatrix.slice(0, 10).map((m: any, idx: number) => (
                            <div key={idx} className="p-3 bg-slate-50 rounded">
                                <div className="flex justify-between items-start mb-1">
                                    <span className="font-medium text-slate-900 text-sm">{m.topicId}</span>
                                    <span className={`text-xs px-2 py-0.5 rounded ${
                                        m.level === 'Critical' ? 'bg-red-100 text-red-700' :
                                        m.level === 'High' ? 'bg-orange-100 text-orange-700' :
                                        'bg-blue-100 text-blue-700'
                                    }`}>
                                        {m.level}
                                    </span>
                                </div>
                                <div className="text-xs text-slate-600">
                                    Impact: {m.impactScore}/5 • Financial: {m.financialScore}/5
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Gaps */}
            {esgProfile.identifiedGaps && esgProfile.identifiedGaps.length > 0 && (
                <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
                    <h3 className="text-lg font-bold text-slate-800 mb-4">Gaps Identificados</h3>
                    <div className="space-y-3">
                        {esgProfile.identifiedGaps.map((gap: any, idx: number) => (
                            <div key={idx} className="p-3 border-l-4 border-amber-400 bg-amber-50 rounded">
                                <div className="flex justify-between items-start mb-1">
                                    <span className="font-medium text-slate-900">{gap.category}</span>
                                    <span className={`text-xs px-2 py-0.5 rounded ${
                                        gap.severity === 'Critical' ? 'bg-red-100 text-red-700' :
                                        gap.severity === 'High' ? 'bg-orange-100 text-orange-700' :
                                        'bg-blue-100 text-blue-700'
                                    }`}>
                                        {gap.severity}
                                    </span>
                                </div>
                                <p className="text-sm text-slate-700">{gap.description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

// Tab de Sectores
const SectorsTab: React.FC<any> = ({ sectorExposure, cases, onCreateOpportunity, companyId }) => {
    return (
        <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-bold text-slate-800">Exposición por Sectores</h3>
                    <button
                        onClick={() => onCreateOpportunity(companyId)}
                        className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-800"
                    >
                        <Plus size={16} />
                        Nueva Oportunidad
                    </button>
                </div>
                <div className="space-y-4">
                    {sectorExposure.map(sector => {
                        const sectorCases = cases.filter(c => c.inputs.sector === sector.sector);
                        return (
                            <div key={sector.id} className="border border-slate-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                                <div className="flex justify-between items-start mb-3">
                                    <div>
                                        <h4 className="font-bold text-slate-900 text-lg">{sector.sector}</h4>
                                        {sector.industry && (
                                            <p className="text-sm text-slate-600">{sector.industry}</p>
                                        )}
                                    </div>
                                    <div className="text-right">
                                        <div className="text-2xl font-bold text-blue-600">{sector.revenuePercentage}%</div>
                                        <div className="text-xs text-slate-500">Revenue</div>
                                    </div>
                                </div>
                                
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-3">
                                    <div>
                                        <div className="text-xs text-slate-500 mb-1">Geografías</div>
                                        <div className="text-sm font-medium text-slate-700">{sector.geographies.length}</div>
                                    </div>
                                    <div>
                                        <div className="text-xs text-slate-500 mb-1">Oportunidades</div>
                                        <div className="text-sm font-medium text-slate-700">{sector.opportunities.length}</div>
                                    </div>
                                    <div>
                                        <div className="text-xs text-slate-500 mb-1">Volumen</div>
                                        <div className="text-sm font-medium text-slate-700">
                                            €{Math.round(sectorCases.reduce((sum, c) => sum + c.inputs.amount, 0))}M
                                        </div>
                                    </div>
                                    <div>
                                        <div className="text-xs text-slate-500 mb-1">Estado</div>
                                        <span className={`text-xs px-2 py-0.5 rounded ${
                                            sector.status === 'Active' ? 'bg-green-100 text-green-700' :
                                            sector.status === 'Dormant' ? 'bg-slate-100 text-slate-700' :
                                            'bg-red-100 text-red-700'
                                        }`}>
                                            {sector.status}
                                        </span>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2 text-sm text-slate-600">
                                    <MapPin size={14} />
                                    {sector.geographies.join(', ')}
                                </div>

                                {sector.opportunities.length > 0 && (
                                    <div className="mt-3 pt-3 border-t border-slate-200">
                                        <div className="text-xs text-slate-500 mb-2">Oportunidades recientes:</div>
                                        <div className="flex flex-wrap gap-2">
                                            {sectorCases.slice(0, 3).map(c => (
                                                <span key={c.id} className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded">
                                                    {c.inputs.clientName} - €{c.inputs.amount}M
                                                </span>
                                            ))}
                                            {sectorCases.length > 3 && (
                                                <span className="text-xs text-slate-500">
                                                    +{sectorCases.length - 3} más
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

// Tab de Oportunidades
const OpportunitiesTab: React.FC<any> = ({ opportunities, cases, onSelectOpportunity, onCreateOpportunity, companyId }) => {
    return (
        <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
                <div className="p-4 border-b border-slate-200 flex justify-between items-center">
                    <h3 className="font-bold text-slate-800">Oportunidades</h3>
                    <button
                        onClick={() => onCreateOpportunity(companyId)}
                        className="flex items-center gap-2 text-sm bg-blue-600 text-white px-3 py-1.5 rounded hover:bg-blue-700"
                    >
                        <Plus size={16} />
                        Nueva Oportunidad
                    </button>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-slate-50">
                            <tr>
                                <th className="p-4 text-left text-sm font-semibold text-slate-700">Título</th>
                                <th className="p-4 text-left text-sm font-semibold text-slate-700">Sector</th>
                                <th className="p-4 text-left text-sm font-semibold text-slate-700">Stage</th>
                                <th className="p-4 text-left text-sm font-semibold text-slate-700">Estado</th>
                                <th className="p-4 text-left text-sm font-semibold text-slate-700">Monto</th>
                                <th className="p-4 text-left text-sm font-semibold text-slate-700">Recomendación</th>
                                <th className="p-4 text-left text-sm font-semibold text-slate-700">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {opportunities.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="p-8 text-center text-slate-400">
                                        No hay oportunidades. Crea una nueva para comenzar.
                                    </td>
                                </tr>
                            ) : opportunities.map(opp => {
                                const relatedCase = cases.find(c => c.id === opp.id);
                                return (
                                    <tr key={opp.id} className="hover:bg-slate-50">
                                        <td className="p-4 font-medium text-slate-900">{opp.title}</td>
                                        <td className="p-4 text-slate-600">{opp.sector}</td>
                                        <td className="p-4">
                                            <span className="text-xs px-2 py-1 rounded bg-blue-100 text-blue-700">
                                                {opp.stage}
                                            </span>
                                        </td>
                                        <td className="p-4">
                                            <span className={`text-xs px-2 py-1 rounded ${
                                                opp.status === 'Active' ? 'bg-green-100 text-green-700' :
                                                opp.status === 'Closed' ? 'bg-slate-100 text-slate-700' :
                                                'bg-amber-100 text-amber-700'
                                            }`}>
                                                {opp.status}
                                            </span>
                                        </td>
                                        <td className="p-4 text-slate-600">
                                            {opp.amount ? `€${opp.amount}${opp.currency}` : '-'}
                                        </td>
                                        <td className="p-4">
                                            {opp.recommendation ? (
                                                <span className="text-sm text-emerald-600 font-medium">
                                                    {opp.recommendation.primary}
                                                </span>
                                            ) : (
                                                <span className="text-slate-400">-</span>
                                            )}
                                        </td>
                                        <td className="p-4">
                                            <button
                                                onClick={() => onSelectOpportunity(opp.id)}
                                                className="text-blue-600 hover:text-blue-800"
                                            >
                                                <ExternalLink size={16} />
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

// Tab de Historial
const HistoryTab: React.FC<any> = ({ cases, opportunities }) => {
    const history = [
        ...cases.map(c => ({
            date: c.createdAt,
            type: 'Case Created',
            title: c.inputs.clientName,
            description: `Caso creado: ${c.inputs.projectDescription.substring(0, 50)}...`
        })),
        ...opportunities.map(o => ({
            date: o.createdAt,
            type: 'Opportunity Created',
            title: o.title,
            description: o.stage
        }))
    ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    return (
        <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
            <h3 className="text-lg font-bold text-slate-800 mb-4">Historial</h3>
            <div className="space-y-4">
                {history.map((entry, idx) => (
                    <div key={idx} className="flex gap-4 pb-4 border-b border-slate-100 last:border-0">
                        <div className="flex-shrink-0">
                            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                                <Calendar size={18} className="text-blue-600" />
                            </div>
                        </div>
                        <div className="flex-1">
                            <div className="flex justify-between items-start mb-1">
                                <span className="font-medium text-slate-900">{entry.title}</span>
                                <span className="text-xs text-slate-500">
                                    {new Date(entry.date).toLocaleDateString()}
                                </span>
                            </div>
                            <div className="text-sm text-slate-600 mb-1">{entry.type}</div>
                            <div className="text-sm text-slate-500">{entry.description}</div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

// Componentes auxiliares
const StatCard: React.FC<any> = ({ title, value, subtitle, icon }) => (
    <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
        <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-slate-600">{title}</p>
            {icon}
        </div>
        <p className="text-3xl font-bold text-slate-900">{value}</p>
        {subtitle && <p className="text-xs text-slate-400 mt-1">{subtitle}</p>}
    </div>
);

const RiskIndicator: React.FC<{ label: string; value: number; invert?: boolean }> = ({ label, value, invert }) => {
    const normalizedValue = invert ? 6 - value : value;
    const color = normalizedValue <= 2 ? 'green' : normalizedValue <= 3 ? 'yellow' : normalizedValue <= 4 ? 'orange' : 'red';
    
    return (
        <div className="text-center">
            <div className="text-sm text-slate-600 mb-2">{label}</div>
            <div className={`text-2xl font-bold text-${color}-600 mb-1`}>{value}/5</div>
            <div className={`w-full bg-slate-200 rounded-full h-2`}>
                <div 
                    className={`bg-${color}-600 h-2 rounded-full`}
                    style={{ width: `${(normalizedValue / 5) * 100}%` }}
                />
            </div>
        </div>
    );
};
