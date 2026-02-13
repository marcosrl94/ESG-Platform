/**
 * Componente de Estadísticas Avanzadas para el Dashboard
 */

import React from 'react';
import { Case, RecommendationType } from '../types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { TrendingUp, DollarSign, Target, AlertTriangle } from 'lucide-react';

interface DashboardStatsProps {
  cases: Case[];
}

export const DashboardStats: React.FC<DashboardStatsProps> = ({ cases }) => {
  // Si no hay casos, no mostrar nada
  if (!cases || cases.length === 0) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
        <p className="text-slate-500 text-center">No hay datos para mostrar estadísticas</p>
      </div>
    );
  }

  // Estadísticas por sector
  const sectorStats = React.useMemo(() => {
    const sectorMap = new Map<string, { count: number; totalAmount: number }>();
    
    cases.forEach(c => {
      const sector = c.inputs.sector;
      const current = sectorMap.get(sector) || { count: 0, totalAmount: 0 };
      sectorMap.set(sector, {
        count: current.count + 1,
        totalAmount: current.totalAmount + c.inputs.amount
      });
    });

    return Array.from(sectorMap.entries())
      .map(([sector, data]) => ({
        sector,
        count: data.count,
        totalAmount: data.totalAmount,
        avgAmount: data.totalAmount / data.count
      }))
      .sort((a, b) => b.totalAmount - a.totalAmount)
      .slice(0, 5);
  }, [cases]);

  // Estadísticas por recomendación
  const recommendationStats = React.useMemo(() => {
    const recMap = new Map<string, number>();
    
    cases.forEach(c => {
      const rec = c.recommendation?.primary || 'No Recommendation';
      recMap.set(rec, (recMap.get(rec) || 0) + 1);
    });

    return Array.from(recMap.entries()).map(([rec, count]) => ({
      name: rec === RecommendationType.GREEN_LOAN ? 'Green Loan' :
            rec === RecommendationType.SLL ? 'SLL' :
            rec === RecommendationType.NOT_ELIGIBLE ? 'Not Eligible' : 'Other',
      value: count
    }));
  }, [cases]);

  // Estadísticas por estado
  const statusStats = React.useMemo(() => {
    const statusMap = new Map<string, number>();
    
    cases.forEach(c => {
      statusMap.set(c.status, (statusMap.get(c.status) || 0) + 1);
    });

    return Array.from(statusMap.entries()).map(([status, count]) => ({
      status,
      count
    }));
  }, [cases]);

  const COLORS = ['#10b981', '#6366f1', '#f59e0b', '#ef4444', '#8b5cf6'];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
      {/* Gráfico de Sectores */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
        <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
          <TrendingUp size={20} className="text-blue-600" />
          Top 5 Sectores por Volumen
        </h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={sectorStats}>
            <XAxis 
              dataKey="sector" 
              angle={-45} 
              textAnchor="end" 
              height={100}
              tick={{ fontSize: 12 }}
            />
            <YAxis />
            <Tooltip 
              formatter={(value: number) => [`€${value}M`, 'Total']}
            />
            <Bar dataKey="totalAmount" fill="#3b82f6" radius={[4, 4, 0, 0]}>
              {sectorStats.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Gráfico de Recomendaciones */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
        <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
          <Target size={20} className="text-emerald-600" />
          Distribución de Recomendaciones
        </h3>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={recommendationStats}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
              outerRadius={100}
              fill="#8884d8"
              dataKey="value"
            >
              {recommendationStats.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Tabla de Estadísticas por Sector */}
      <div className="lg:col-span-2 bg-white p-6 rounded-lg shadow-sm border border-slate-200">
        <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
          <DollarSign size={20} className="text-amber-600" />
          Análisis Detallado por Sector
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50">
              <tr>
                <th className="p-3 text-left font-semibold text-slate-700">Sector</th>
                <th className="p-3 text-right font-semibold text-slate-700">Casos</th>
                <th className="p-3 text-right font-semibold text-slate-700">Volumen Total</th>
                <th className="p-3 text-right font-semibold text-slate-700">Promedio</th>
                <th className="p-3 text-right font-semibold text-slate-700">% del Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sectorStats.map((stat, idx) => {
                const totalVolume = cases.reduce((sum, c) => sum + c.inputs.amount, 0);
                const percentage = totalVolume > 0 ? (stat.totalAmount / totalVolume * 100) : 0;
                
                return (
                  <tr key={idx} className="hover:bg-slate-50">
                    <td className="p-3 font-medium text-slate-900">{stat.sector}</td>
                    <td className="p-3 text-right text-slate-600">{stat.count}</td>
                    <td className="p-3 text-right font-semibold text-slate-800">€{Math.round(stat.totalAmount)}M</td>
                    <td className="p-3 text-right text-slate-600">€{Math.round(stat.avgAmount)}M</td>
                    <td className="p-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <div className="w-24 bg-slate-200 rounded-full h-2">
                          <div 
                            className="bg-blue-600 h-2 rounded-full" 
                            style={{ width: `${percentage}%` }}
                          ></div>
                        </div>
                        <span className="text-slate-600 text-xs w-12 text-right">{percentage.toFixed(1)}%</span>
                      </div>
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
