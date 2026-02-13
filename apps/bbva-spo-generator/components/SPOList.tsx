import React, { useState } from 'react';
import { SPORequest, BankSegment, ProductType, SustainabilityLabel } from '../types';
import { Search, Filter, TrendingDown, TrendingUp, Tag, Leaf, AlertTriangle, Activity, Eye } from 'lucide-react';

interface SPOListProps {
  requests: SPORequest[];
  onViewDetail?: (id: string) => void;
}

export const SPOList: React.FC<SPOListProps> = ({ requests, onViewDetail }) => {
  const [filterSegment, setFilterSegment] = useState<string>('All');
  const [filterProduct, setFilterProduct] = useState<string>('All');
  const [searchTerm, setSearchTerm] = useState('');

  // Derived filters
  const segments = ['All', ...Object.values(BankSegment)];
  const products = ['All', ...Array.from(new Set(requests.map(r => r.deal.productType)))];

  const filteredRequests = requests.filter(req => {
    const matchesSegment = filterSegment === 'All' || req.deal.segment === filterSegment;
    const matchesProduct = filterProduct === 'All' || req.deal.productType === filterProduct;
    const matchesSearch = req.company.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          req.deal.bankingProduct?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSegment && matchesProduct && matchesSearch;
  });

  const getSegmentColor = (segment: BankSegment) => {
    switch (segment) {
      case BankSegment.CIB: return 'bg-bbva-navy text-white';
      case BankSegment.ENTERPRISE: return 'bg-bbva-blue text-white';
      case BankSegment.RETAIL: return 'bg-bbva-lightblue text-bbva-navy';
      default: return 'bg-gray-200 text-gray-800';
    }
  };

  const getLabelBadge = (label: SustainabilityLabel) => {
    switch(label) {
      case SustainabilityLabel.AMBER:
        return <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-bold bg-orange-100 text-orange-800 border border-orange-200">
           <AlertTriangle size={10} className="mr-1"/> Amber (Transition)
        </span>;
      case SustainabilityLabel.SOCIAL:
        return <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-bold bg-purple-100 text-purple-800 border border-purple-200">
           <Activity size={10} className="mr-1"/> Social
        </span>;
      default:
        return <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-bold bg-green-100 text-green-800 border border-green-200">
           <Leaf size={10} className="mr-1"/> Green
        </span>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-bbva-navy">SPO Portfolio Archive</h1>
          <p className="text-gray-500 mt-1">Complete historical view of all validated financing frameworks.</p>
        </div>
        
        <div className="flex gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-3 text-gray-400 h-4 w-4" />
              <input 
                type="text" 
                placeholder="Search Client..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-bbva-blue outline-none text-sm w-64"
              />
            </div>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100 flex flex-wrap gap-4 items-center">
        <Filter className="text-gray-400 h-5 w-5" />
        <span className="text-sm font-semibold text-gray-600">Filters:</span>
        
        <select 
          value={filterSegment} 
          onChange={(e) => setFilterSegment(e.target.value)}
          className="bg-gray-50 border border-gray-300 text-gray-700 text-sm rounded-md focus:ring-bbva-blue focus:border-bbva-blue block p-2"
        >
          {segments.map(s => <option key={s} value={s}>{s}</option>)}
        </select>

        <select 
          value={filterProduct} 
          onChange={(e) => setFilterProduct(e.target.value)}
          className="bg-gray-50 border border-gray-300 text-gray-700 text-sm rounded-md focus:ring-bbva-blue focus:border-bbva-blue block p-2"
        >
          {products.map(p => <option key={p} value={p}>{p}</option>)}
        </select>
        
        <div className="ml-auto text-sm text-gray-500">
          Showing {filteredRequests.length} records
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-500 uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4 font-semibold">Client & Segment</th>
                <th className="px-6 py-4 font-semibold">Instrument</th>
                <th className="px-6 py-4 font-semibold">Label & Taxonomy</th>
                <th className="px-6 py-4 font-semibold">Greenium</th>
                <th className="px-6 py-4 font-semibold">Benchmarks</th>
                <th className="px-6 py-4 font-semibold w-10"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredRequests.map((req) => (
                <tr 
                    key={req.id} 
                    className="hover:bg-gray-50 transition-colors group cursor-pointer"
                    onClick={() => onViewDetail && onViewDetail(req.id)}
                >
                  <td className="px-6 py-4">
                    <div className="font-bold text-bbva-navy text-base group-hover:text-bbva-blue transition-colors">{req.company.name}</div>
                    <div className="mt-1">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${getSegmentColor(req.deal.segment)}`}>
                        {req.deal.segment}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-gray-900 font-medium">{req.deal.bankingProduct || 'General Facility'}</div>
                     <span className={`mt-1 inline-block px-2 py-0.5 rounded text-[10px] font-semibold tracking-wide uppercase border
                        ${req.deal.productType === ProductType.GREEN_LOAN ? 'bg-green-50 text-green-700 border-green-200' : 
                          req.deal.productType === ProductType.SOCIAL_LOAN ? 'bg-purple-50 text-purple-700 border-purple-200' : 
                          'bg-sky-50 text-bbva-blue border-sky-200'}`}>
                        {req.deal.productType}
                    </span>
                    <div className="text-gray-500 text-xs mt-0.5">{req.company.sector}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="mb-1">{getLabelBadge(req.deal.sustainabilityLabel)}</div>
                    {req.deal.taxonomyAlignment > 0 && (
                      <div className="text-xs text-gray-500 font-mono mt-1">
                        EU Tax. Aligned: <span className="text-gray-800 font-semibold">{req.deal.taxonomyAlignment}%</span>
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    {req.deal.greenium !== undefined && req.deal.greenium !== 0 ? (
                      <div className={`flex items-center font-mono font-bold ${req.deal.greenium < 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {req.deal.greenium < 0 ? <TrendingDown size={14} className="mr-1"/> : <TrendingUp size={14} className="mr-1"/>}
                        {req.deal.greenium > 0 ? '+' : ''}{req.deal.greenium} bps
                      </div>
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-wrap gap-1">
                      {req.deal.principles && req.deal.principles.length > 0 ? (
                        req.deal.principles.slice(0, 2).map((bench, i) => (
                          <span key={i} className="inline-flex items-center px-2 py-1 rounded bg-gray-100 text-gray-600 text-xs border border-gray-200">
                             <Tag size={10} className="mr-1 opacity-50"/> {bench}
                          </span>
                        ))
                      ) : (
                        <span className="text-gray-400 italic text-xs">None specified</span>
                      )}
                      {req.deal.principles && req.deal.principles.length > 2 && <span className="text-xs text-gray-400">+{req.deal.principles.length - 2}</span>}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                      <div className="p-2 rounded-full hover:bg-gray-100 text-gray-400 hover:text-bbva-blue">
                          <Eye size={18} />
                      </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};