/**
 * Lista de Compañías/Filiales
 * Vista maestra para acceder a los perfiles de clientes
 */

import React, { useState, useMemo } from 'react';
import { Company } from '../types/circular';
import { Case } from '../types';
import { Building2, Search, Filter, Plus, TrendingUp, AlertCircle, CheckCircle } from 'lucide-react';
import { getCompanySize } from '../data/sampleClients';

interface CompanyListProps {
    companies: Company[];
    cases: Case[];
    onSelectCompany: (companyId: string) => void;
    onCreateCompany: () => void;
}

export const CompanyList: React.FC<CompanyListProps> = ({
    companies,
    cases,
    onSelectCompany,
    onCreateCompany
}) => {
    const [search, setSearch] = useState('');
    const [filterCountry, setFilterCountry] = useState('ALL');
    const [filterSector, setFilterSector] = useState('ALL');

    // Estadísticas por compañía
    const companyStats = useMemo(() => {
        const statsMap = new Map<string, {
            cases: number;
            activeCases: number;
            totalVolume: number;
            sectors: Set<string>;
        }>();

        cases.forEach(c => {
            const companyId = c.companyId || c.inputs.clientName;
            if (!statsMap.has(companyId)) {
                statsMap.set(companyId, {
                    cases: 0,
                    activeCases: 0,
                    totalVolume: 0,
                    sectors: new Set()
                });
            }

            const stats = statsMap.get(companyId)!;
            stats.cases++;
            if (c.status === 'Evaluated' || c.status === 'Approved') {
                stats.activeCases++;
            }
            stats.totalVolume += c.inputs.amount;
            stats.sectors.add(c.inputs.sector);
        });

        return statsMap;
    }, [cases]);

    // Filtrar compañías
    const filteredCompanies = useMemo(() => {
        return companies.filter(company => {
            if (search && !company.legalName.toLowerCase().includes(search.toLowerCase()) &&
                !company.tradingName?.toLowerCase().includes(search.toLowerCase())) {
                return false;
            }
            if (filterCountry !== 'ALL' && company.country !== filterCountry) {
                return false;
            }
            if (filterSector !== 'ALL' && company.sector !== filterSector) {
                return false;
            }
            return true;
        });
    }, [companies, search, filterCountry, filterSector]);

    const uniqueCountries = useMemo(() => 
        Array.from(new Set(companies.map(c => c.country))).sort(),
        [companies]
    );

    const uniqueSectors = useMemo(() => 
        Array.from(new Set(companies.map(c => c.sector))).sort(),
        [companies]
    );

    return (
        <div className="p-8 max-w-7xl mx-auto">
            {/* Header */}
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-slate-800">Clientes y Filiales</h1>
                    <p className="text-slate-500">Gestiona los perfiles maestros de tus clientes</p>
                </div>
                <button
                    onClick={onCreateCompany}
                    className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
                >
                    <Plus size={18} />
                    Nueva Compañía
                </button>
            </div>

            {/* Filtros */}
            <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6 mb-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Búsqueda</label>
                        <div className="relative">
                            <Search size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
                            <input
                                type="text"
                                placeholder="Buscar por nombre..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="w-full pl-10 pr-3 py-2 border border-slate-300 rounded-md text-sm"
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">País</label>
                        <select
                            value={filterCountry}
                            onChange={(e) => setFilterCountry(e.target.value)}
                            className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
                        >
                            <option value="ALL">Todos</option>
                            {uniqueCountries.map(c => (
                                <option key={c} value={c}>{c}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Sector</label>
                        <select
                            value={filterSector}
                            onChange={(e) => setFilterSector(e.target.value)}
                            className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
                        >
                            <option value="ALL">Todos</option>
                            {uniqueSectors.map(s => (
                                <option key={s} value={s}>{s}</option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>

            {/* Estadísticas */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
                <StatCard 
                    title="Total Compañías"
                    value={companies.length}
                    icon={<Building2 className="text-blue-500" />}
                />
                <StatCard 
                    title="Con Oportunidades"
                    value={Array.from(companyStats.values()).filter(s => s.cases > 0).length}
                    icon={<CheckCircle className="text-green-500" />}
                />
                <StatCard 
                    title="Oportunidades Activas"
                    value={Array.from(companyStats.values()).reduce((sum, s) => sum + s.activeCases, 0)}
                    icon={<TrendingUp className="text-emerald-500" />}
                />
                <StatCard 
                    title="Volumen Total"
                    value={`€${Math.round(Array.from(companyStats.values()).reduce((sum, s) => sum + s.totalVolume, 0))}M`}
                    icon={<TrendingUp className="text-purple-500" />}
                />
            </div>

            {/* Lista de compañías */}
            <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
                <table className="w-full">
                    <thead className="bg-slate-50">
                        <tr>
                            <th className="p-4 text-left text-sm font-semibold text-slate-700">Compañía</th>
                            <th className="p-4 text-left text-sm font-semibold text-slate-700">País</th>
                            <th className="p-4 text-left text-sm font-semibold text-slate-700">Sector</th>
                            <th className="p-4 text-left text-sm font-semibold text-slate-700">Tamaño</th>
                            <th className="p-4 text-left text-sm font-semibold text-slate-700">Oportunidades</th>
                            <th className="p-4 text-left text-sm font-semibold text-slate-700">Volumen</th>
                            <th className="p-4 text-left text-sm font-semibold text-slate-700">Sectores</th>
                            <th className="p-4 text-left text-sm font-semibold text-slate-700">Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {filteredCompanies.length === 0 ? (
                            <tr>
                                <td colSpan={8} className="p-8 text-center text-slate-400">
                                    No hay compañías. Crea una nueva para comenzar.
                                </td>
                            </tr>
                        ) : filteredCompanies.map(company => {
                            const stats = companyStats.get(company.id) || {
                                cases: 0,
                                activeCases: 0,
                                totalVolume: 0,
                                sectors: new Set<string>()
                            };
                            const revenue = company.onboardingData?.annualRevenue || 0;
                            const size = getCompanySize(revenue);

                            return (
                                <tr 
                                    key={company.id}
                                    className="hover:bg-slate-50 cursor-pointer"
                                    onClick={() => onSelectCompany(company.id)}
                                >
                                    <td className="p-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                                                <Building2 size={20} className="text-blue-600" />
                                            </div>
                                            <div>
                                                <div className="font-medium text-slate-900">{company.legalName}</div>
                                                {company.tradingName && (
                                                    <div className="text-sm text-slate-500">{company.tradingName}</div>
                                                )}
                                            </div>
                                        </div>
                                    </td>
                                    <td className="p-4 text-slate-600">{company.country}</td>
                                    <td className="p-4 text-slate-600">{company.sector}</td>
                                    <td className="p-4">
                                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                            size === 'Small' ? 'bg-blue-100 text-blue-700' :
                                            size === 'Medium' ? 'bg-green-100 text-green-700' :
                                            size === 'Large' ? 'bg-amber-100 text-amber-700' :
                                            'bg-purple-100 text-purple-700'
                                        }`}>
                                            {size}
                                        </span>
                                    </td>
                                    <td className="p-4">
                                        <div className="flex items-center gap-2">
                                            <span className="font-medium text-slate-900">{stats.cases}</span>
                                            {stats.activeCases > 0 && (
                                                <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded">
                                                    {stats.activeCases} activas
                                                </span>
                                            )}
                                        </div>
                                    </td>
                                    <td className="p-4 text-slate-600 font-medium">
                                        €{Math.round(stats.totalVolume)}M
                                    </td>
                                    <td className="p-4">
                                        <div className="flex flex-wrap gap-1">
                                            {Array.from(stats.sectors).slice(0, 2).map(sector => (
                                                <span key={sector} className="text-xs bg-slate-100 text-slate-700 px-2 py-0.5 rounded">
                                                    {sector}
                                                </span>
                                            ))}
                                            {stats.sectors.size > 2 && (
                                                <span className="text-xs text-slate-500">
                                                    +{stats.sectors.size - 2}
                                                </span>
                                            )}
                                        </div>
                                    </td>
                                    <td className="p-4">
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                onSelectCompany(company.id);
                                            }}
                                            className="text-blue-600 hover:text-blue-800 font-medium text-sm"
                                        >
                                            Ver Perfil
                                        </button>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

const StatCard: React.FC<{ title: string; value: string | number; icon: React.ReactNode }> = ({ title, value, icon }) => (
    <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200 flex items-center justify-between">
        <div>
            <p className="text-slate-500 text-sm font-medium">{title}</p>
            <p className="text-3xl font-bold text-slate-800 mt-1">{value}</p>
        </div>
        <div className="p-3 bg-slate-50 rounded-full">
            {icon}
        </div>
    </div>
);
