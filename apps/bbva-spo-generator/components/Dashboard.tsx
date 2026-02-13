import React from 'react';
import { SPORequest, ProductType } from '../types';
import { ArrowRight, CheckCircle, Clock, FileWarning, ExternalLink } from 'lucide-react';

interface DashboardProps {
  requests: SPORequest[];
  onCreateNew: () => void;
  onViewDetail?: (id: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ requests, onCreateNew, onViewDetail }) => {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-bbva-navy">Dashboard</h1>
          <p className="text-gray-500 mt-1">Overview of active financing frameworks and SPO validations.</p>
        </div>
        <button 
          onClick={onCreateNew}
          className="bg-bbva-blue hover:bg-bbva-navy text-white px-6 py-3 rounded-md font-medium shadow-md transition-all flex items-center space-x-2"
        >
          <span>Create New SPO</span>
          <ArrowRight size={18} />
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <h3 className="text-gray-500 font-medium">In Progress</h3>
            <Clock className="text-bbva-lightblue" />
          </div>
          <p className="text-3xl font-bold text-bbva-navy mt-2">{requests.filter(r => r.status === 'Analyzing').length}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <h3 className="text-gray-500 font-medium">Completed (Q3)</h3>
            <CheckCircle className="text-green-500" />
          </div>
          <p className="text-3xl font-bold text-bbva-navy mt-2">{requests.filter(r => r.status === 'Completed').length}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <h3 className="text-gray-500 font-medium">High Risk Detects</h3>
            <FileWarning className="text-red-500" />
          </div>
          <p className="text-3xl font-bold text-bbva-navy mt-2">2</p>
        </div>
      </div>

      {/* Recent Requests Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-bbva-navy">Recent Requests</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-500">
              <tr>
                <th className="px-6 py-3 font-medium">Company</th>
                <th className="px-6 py-3 font-medium">Product Type</th>
                <th className="px-6 py-3 font-medium">Sector</th>
                <th className="px-6 py-3 font-medium">Status</th>
                <th className="px-6 py-3 font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {requests.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-gray-400">
                    No active requests found. Start a new one!
                  </td>
                </tr>
              ) : (
                requests.slice(0, 5).map((req) => (
                  <tr key={req.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 font-medium text-bbva-navy">{req.company.name}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium 
                        ${req.deal.productType === ProductType.GREEN_LOAN ? 'bg-green-100 text-green-700' : 
                          req.deal.productType === ProductType.SOCIAL_LOAN ? 'bg-purple-100 text-purple-700' : 
                          'bg-bbva-sky/20 text-bbva-blue'}`}>
                        {req.deal.productType}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-600">{req.company.sector}</td>
                    <td className="px-6 py-4">
                      <span className={`flex items-center space-x-1.5 
                        ${req.status === 'Completed' ? 'text-green-600' : 
                          req.status === 'Analyzing' ? 'text-bbva-lightblue' : 'text-gray-400'}`}>
                        <span className={`w-2 h-2 rounded-full 
                          ${req.status === 'Completed' ? 'bg-green-500' : 
                            req.status === 'Analyzing' ? 'bg-bbva-lightblue animate-pulse' : 'bg-gray-400'}`}></span>
                        <span>{req.status}</span>
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-400">
                      <button 
                        onClick={() => onViewDetail && onViewDetail(req.id)}
                        className="text-bbva-blue hover:text-bbva-navy font-medium text-xs flex items-center gap-1"
                      >
                         Open <ExternalLink size={12} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};