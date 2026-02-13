import React, { useState, useMemo } from 'react';
import { Case, RecommendationType } from '../types';
import { Plus, FolderOpen, AlertCircle, CheckCircle, FileText, Filter, X, ArrowUpDown, ArrowUp, ArrowDown, Download, TrendingUp, DollarSign, BarChart3 } from 'lucide-react';
import { getCompanySize, getUniqueCountries, getUniqueSectors } from '../data/sampleClients';
import { DashboardStats } from './DashboardStats';

interface DashboardProps {
  cases: Case[];
  onCreateNew: () => void;
  onSelectCase: (id: string) => void;
}

interface FilterState {
  sector: string;
  country: string;
  size: string;
  status: string;
  recommendation: string;
  search: string;
}

export const Dashboard: React.FC<DashboardProps> = ({ cases, onCreateNew, onSelectCase }) => {
  // Validación inicial
  if (!cases) {
    return (
      <div className="p-8 max-w-7xl mx-auto">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800">Error: No se recibieron casos para mostrar</p>
        </div>
      </div>
    );
  }

  const [filters, setFilters] = useState<FilterState>({
    sector: 'ALL',
    country: 'ALL',
    size: 'ALL',
    status: 'ALL',
    recommendation: 'ALL',
    search: ''
  });
  const [showFilters, setShowFilters] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [sortField, setSortField] = useState<keyof Case['inputs'] | 'status' | 'amount'>('status');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  const uniqueCountries = useMemo(() => getUniqueCountries(), []);
  const uniqueSectors = useMemo(() => getUniqueSectors(), []);

  // Filtrar y ordenar casos
  const filteredAndSortedCases = useMemo(() => {
    let filtered = cases.filter(c => {
      if (filters.sector !== 'ALL' && c.inputs.sector !== filters.sector) return false;
      if (filters.country !== 'ALL' && c.inputs.country !== filters.country) return false;
      if (filters.status !== 'ALL' && c.status !== filters.status) return false;
      if (filters.recommendation !== 'ALL' && c.recommendation?.primary !== filters.recommendation) return false;
      
      // Filtro por tamaño
      if (filters.size !== 'ALL') {
        const size = getCompanySize(c.inputs.revenue);
        if (size !== filters.size) return false;
      }
      
      // Búsqueda por texto
      if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        const matchesName = c.inputs.clientName.toLowerCase().includes(searchLower);
        const matchesDescription = c.inputs.projectDescription.toLowerCase().includes(searchLower);
        const matchesSector = c.inputs.sector.toLowerCase().includes(searchLower);
        if (!matchesName && !matchesDescription && !matchesSector) return false;
      }
      
      return true;
    });

    // Ordenar
    filtered = [...filtered].sort((a, b) => {
      let aValue: any;
      let bValue: any;

      if (sortField === 'amount') {
        aValue = a.inputs.amount;
        bValue = b.inputs.amount;
      } else if (sortField === 'status') {
        aValue = a.status;
        bValue = b.status;
      } else if (sortField === 'clientName') {
        aValue = a.inputs.clientName;
        bValue = b.inputs.clientName;
      } else if (sortField === 'sector') {
        aValue = a.inputs.sector;
        bValue = b.inputs.sector;
      } else if (sortField === 'country') {
        aValue = a.inputs.country;
        bValue = b.inputs.country;
      } else {
        aValue = a.inputs[sortField];
        bValue = b.inputs[sortField];
      }

      if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });

    return filtered;
  }, [cases, filters, sortField, sortDirection]);

  const filteredCases = filteredAndSortedCases;

  const activeFiltersCount = Object.values(filters).filter(v => v !== 'ALL' && v !== '').length;

  const clearFilters = () => {
    setFilters({
      sector: 'ALL',
      country: 'ALL',
      size: 'ALL',
      status: 'ALL',
      recommendation: 'ALL',
      search: ''
    });
  };

  const handleSort = (field: keyof Case['inputs'] | 'status' | 'amount') => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  const SortIcon = ({ field }: { field: keyof Case['inputs'] | 'status' | 'amount' }) => {
    if (sortField !== field) {
      return <ArrowUpDown size={14} className="text-slate-400" />;
    }
    return sortDirection === 'asc' 
      ? <ArrowUp size={14} className="text-blue-600" />
      : <ArrowDown size={14} className="text-blue-600" />;
  };

  // Estadísticas mejoradas
  const stats = useMemo(() => {
    const totalAmount = filteredCases.reduce((sum, c) => sum + c.inputs.amount, 0);
    const avgAmount = filteredCases.length > 0 ? totalAmount / filteredCases.length : 0;
    const greenLoans = filteredCases.filter(c => c.recommendation?.primary === RecommendationType.GREEN_LOAN).length;
    const sllLoans = filteredCases.filter(c => c.recommendation?.primary === RecommendationType.SLL).length;
    const totalRevenue = filteredCases.reduce((sum, c) => sum + c.inputs.revenue, 0);

    return {
      totalAmount,
      avgAmount,
      greenLoans,
      sllLoans,
      totalRevenue,
      greenLoanPercentage: filteredCases.length > 0 ? Math.round((greenLoans / filteredCases.length) * 100) : 0
    };
  }, [filteredCases]);

  const exportToCSV = () => {
    const headers = ['ID', 'Client', 'Sector', 'Country', 'Size', 'Amount (€M)', 'Status', 'Recommendation', 'Created'];
    const rows = filteredCases.map(c => [
      c.id,
      c.inputs.clientName,
      c.inputs.sector,
      c.inputs.country,
      getCompanySize(c.inputs.revenue),
      c.inputs.amount.toString(),
      c.status,
      c.recommendation?.primary || 'N/A',
      new Date(c.createdAt).toLocaleDateString()
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `deal-flow-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Deal Flow</h1>
          <p className="text-slate-500">Manage sustainability structuring requests</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => setShowStats(!showStats)}
            className={`flex items-center gap-2 px-4 py-2 rounded-md transition-colors shadow-sm border ${
              showStats
                ? 'bg-purple-100 text-purple-700 border-purple-300'
                : 'bg-slate-100 text-slate-700 border-slate-300'
            }`}
          >
            <BarChart3 size={18} />
            Estadísticas
          </button>
          <button 
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-4 py-2 rounded-md transition-colors shadow-sm border ${
              showFilters || activeFiltersCount > 0
                ? 'bg-blue-100 text-blue-700 border-blue-300'
                : 'bg-slate-100 text-slate-700 border-slate-300'
            }`}
          >
            <Filter size={18} />
            Filters
            {activeFiltersCount > 0 && (
              <span className="bg-blue-600 text-white text-xs rounded-full px-2 py-0.5 ml-1">
                {activeFiltersCount}
              </span>
            )}
          </button>
          <button 
            onClick={onCreateNew}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors shadow-sm"
          >
            <Plus size={18} />
            New Case
          </button>
        </div>
      </div>

      {/* Panel de Estadísticas */}
      {showStats && (
        <div className="mb-6">
          <DashboardStats cases={filteredCases} />
        </div>
      )}

      {/* Panel de Filtros */}
      {showFilters && (
        <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6 mb-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-bold text-slate-800">Filtros</h3>
            {activeFiltersCount > 0 && (
              <button
                onClick={clearFilters}
                className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1"
              >
                <X size={14} />
                Limpiar filtros
              </button>
            )}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
            {/* Búsqueda */}
            <div className="lg:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Búsqueda</label>
              <input
                type="text"
                placeholder="Buscar por nombre, descripción..."
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
              />
            </div>

            {/* Sector */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Sector</label>
              <select
                value={filters.sector}
                onChange={(e) => setFilters({ ...filters, sector: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
              >
                <option value="ALL">Todos</option>
                {uniqueSectors.map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            {/* País */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">País</label>
              <select
                value={filters.country}
                onChange={(e) => setFilters({ ...filters, country: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
              >
                <option value="ALL">Todos</option>
                {uniqueCountries.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            {/* Tamaño */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Tamaño</label>
              <select
                value={filters.size}
                onChange={(e) => setFilters({ ...filters, size: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
              >
                <option value="ALL">Todos</option>
                <option value="Small">&lt; €50M</option>
                <option value="Medium">€50M - €200M</option>
                <option value="Large">€200M - €500M</option>
                <option value="Enterprise">&gt; €500M</option>
              </select>
            </div>

            {/* Estado */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Estado</label>
              <select
                value={filters.status}
                onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
              >
                <option value="ALL">Todos</option>
                <option value="Draft">Draft</option>
                <option value="Evaluated">Evaluated</option>
                <option value="Approved">Approved</option>
              </select>
            </div>

            {/* Recomendación */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Recomendación</label>
              <select
                value={filters.recommendation}
                onChange={(e) => setFilters({ ...filters, recommendation: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
              >
                <option value="ALL">Todas</option>
                <option value={RecommendationType.GREEN_LOAN}>Green Loan</option>
                <option value={RecommendationType.SLL}>SLL</option>
                <option value={RecommendationType.NOT_ELIGIBLE}>No Elegible</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Estadísticas Mejoradas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <SummaryCard 
          title="Total Cases" 
          value={filteredCases.length} 
          subtitle={`de ${cases.length} total`}
          icon={<FolderOpen className="text-blue-500" />} 
        />
        <SummaryCard 
          title="Total Volume" 
          value={`€${Math.round(stats.totalAmount)}M`}
          subtitle={`Avg: €${Math.round(stats.avgAmount)}M`}
          icon={<DollarSign className="text-emerald-500" />} 
        />
        <SummaryCard 
          title="Green Loans" 
          value={stats.greenLoans}
          subtitle={`${stats.greenLoanPercentage}% of total`}
          icon={<CheckCircle className="text-green-500" />} 
        />
        <SummaryCard 
          title="SLL Loans" 
          value={stats.sllLoans}
          subtitle={`${filteredCases.length > 0 ? Math.round((stats.sllLoans / filteredCases.length) * 100) : 0}% of total`}
          icon={<TrendingUp className="text-indigo-500" />} 
        />
      </div>

      {/* Estadísticas Secundarias */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white p-4 rounded-lg shadow-sm border border-slate-200">
          <div className="flex justify-between items-center">
            <span className="text-sm text-slate-600">Evaluated</span>
            <span className="text-lg font-bold text-blue-600">
              {filteredCases.filter(c => c.status === 'Evaluated').length}
            </span>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-slate-200">
          <div className="flex justify-between items-center">
            <span className="text-sm text-slate-600">Pending</span>
            <span className="text-lg font-bold text-amber-600">
              {filteredCases.filter(c => c.status === 'Draft').length}
            </span>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-slate-200">
          <div className="flex justify-between items-center">
            <span className="text-sm text-slate-600">Active Filters</span>
            <span className="text-lg font-bold text-purple-600">
              {activeFiltersCount}
            </span>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex justify-between items-center">
          <h3 className="font-semibold text-slate-800">Cases List</h3>
          <button
            onClick={exportToCSV}
            className="flex items-center gap-2 px-3 py-1.5 text-sm text-slate-600 hover:text-slate-800 border border-slate-300 rounded hover:bg-slate-50 transition-colors"
          >
            <Download size={16} />
            Export CSV
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-slate-600 text-sm uppercase tracking-wider">
              <tr>
                <th 
                  className="p-4 font-semibold cursor-pointer hover:bg-slate-100 transition-colors"
                  onClick={() => handleSort('clientName')}
                >
                  <div className="flex items-center gap-2">
                    Client
                    <SortIcon field="clientName" />
                  </div>
                </th>
                <th 
                  className="p-4 font-semibold cursor-pointer hover:bg-slate-100 transition-colors"
                  onClick={() => handleSort('sector')}
                >
                  <div className="flex items-center gap-2">
                    Sector
                    <SortIcon field="sector" />
                  </div>
                </th>
                <th 
                  className="p-4 font-semibold cursor-pointer hover:bg-slate-100 transition-colors"
                  onClick={() => handleSort('country')}
                >
                  <div className="flex items-center gap-2">
                    Country
                    <SortIcon field="country" />
                  </div>
                </th>
                <th className="p-4 font-semibold">Size</th>
                <th 
                  className="p-4 font-semibold cursor-pointer hover:bg-slate-100 transition-colors"
                  onClick={() => handleSort('amount')}
                >
                  <div className="flex items-center gap-2">
                    Amount
                    <SortIcon field="amount" />
                  </div>
                </th>
                <th 
                  className="p-4 font-semibold cursor-pointer hover:bg-slate-100 transition-colors"
                  onClick={() => handleSort('status')}
                >
                  <div className="flex items-center gap-2">
                    Status
                    <SortIcon field="status" />
                  </div>
                </th>
                <th className="p-4 font-semibold">Rec.</th>
                <th className="p-4 font-semibold">Actions</th>
              </tr>
            </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredCases.length === 0 ? (
                <tr><td colSpan={8} className="p-8 text-center text-slate-400">
                  {cases.length === 0 
                    ? 'No cases yet. Create one to start.'
                    : 'No cases match the selected filters. Try adjusting your filters.'}
                </td></tr>
            ) : filteredCases.map((c) => {
              const size = getCompanySize(c.inputs.revenue);
              const sizeLabels = {
                'Small': '< €50M',
                'Medium': '€50-200M',
                'Large': '€200-500M',
                'Enterprise': '> €500M'
              };
              
              const hasMaturityData = c.inputs.esgProfile.materialityMatrix && c.inputs.esgProfile.materialityMatrix.length > 0;
              const maturityScore = c.inputs.esgProfile.maturityScore || c.inputs.esgProfile.overallMaturityScore;
              
              return (
              <tr 
                key={c.id} 
                className="hover:bg-slate-50 transition-colors group cursor-pointer" 
                onClick={() => onSelectCase(c.id)}
              >
                <td className="p-4">
                  <div className="font-medium text-slate-900">{c.inputs.clientName}</div>
                  {maturityScore !== undefined && (
                    <div className="text-xs text-slate-400 mt-1">
                      Maturity: {maturityScore}/100
                    </div>
                  )}
                </td>
                <td className="p-4 text-slate-600">{c.inputs.sector}</td>
                <td className="p-4 text-slate-600">{c.inputs.country}</td>
                <td className="p-4">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    size === 'Small' ? 'bg-blue-100 text-blue-700' :
                    size === 'Medium' ? 'bg-green-100 text-green-700' :
                    size === 'Large' ? 'bg-amber-100 text-amber-700' :
                    'bg-purple-100 text-purple-700'
                  }`}>
                    {sizeLabels[size]}
                  </span>
                </td>
                <td className="p-4">
                  <div className="text-slate-600 font-medium">€{c.inputs.amount}M</div>
                  <div className="text-xs text-slate-400">Rev: €{c.inputs.revenue}M</div>
                </td>
                <td className="p-4">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium 
                    ${c.status === 'Approved' ? 'bg-green-100 text-green-700' : 
                      c.status === 'Evaluated' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-600'}`}>
                    {c.status}
                  </span>
                  {!hasMaturityData && c.status === 'Evaluated' && (
                    <div className="text-xs text-amber-600 mt-1">⚠ Sin análisis</div>
                  )}
                </td>
                <td className="p-4">
                    {c.recommendation ? (
                         <span className={`text-sm font-medium ${
                            c.recommendation.primary === RecommendationType.NOT_ELIGIBLE ? 'text-red-500' :
                            c.recommendation.primary === RecommendationType.GREEN_LOAN ? 'text-emerald-600' :
                            'text-indigo-600'
                         }`}>
                             {c.recommendation.primary === RecommendationType.GREEN_LOAN ? 'GL' : 
                              c.recommendation.primary === RecommendationType.SLL ? 'SLL' : 'N/A'}
                         </span>
                    ) : <span className="text-slate-400">-</span>}
                    {c.recommendation?.confidence && (
                      <div className="text-xs text-slate-400 mt-1">
                        {c.recommendation.confidence === 'High' ? '✓' : '~'} {c.recommendation.confidence}
                      </div>
                    )}
                </td>
                <td className="p-4">
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectCase(c.id);
                    }}
                    className="text-blue-600 hover:text-blue-800 opacity-0 group-hover:opacity-100 transition-opacity"
                    title="Ver detalles"
                  >
                    <FileText size={18} />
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

const SummaryCard = ({ 
  title, 
  value, 
  subtitle,
  icon 
}: { 
  title: string; 
  value: string | number; 
  subtitle?: string;
  icon: React.ReactNode;
}) => (
  <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200 flex items-center justify-between hover:shadow-md transition-shadow">
    <div className="flex-1">
      <p className="text-slate-500 text-sm font-medium">{title}</p>
      <p className="text-3xl font-bold text-slate-800 mt-1">{value}</p>
      {subtitle && (
        <p className="text-xs text-slate-400 mt-1">{subtitle}</p>
      )}
    </div>
    <div className="p-3 bg-slate-50 rounded-full">
      {icon}
    </div>
  </div>
);