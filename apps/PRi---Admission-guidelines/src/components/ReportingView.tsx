import React from 'react';
import { BarChart3, FileText, Download } from 'lucide-react';

export const ReportingView: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto fade-in">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
          <BarChart3 className="w-6 h-6 text-slate-400" />
          Reporting
        </h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
          Informes y exportaciones de análisis de riesgo climático.
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm p-6 hover:shadow-md transition-shadow">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 rounded-lg bg-blue-100 dark:bg-blue-900/50">
              <FileText className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <h3 className="font-bold text-slate-800 dark:text-slate-200">Informes de evaluación</h3>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
            Genera informes consolidados por operación, portfolio o periodo.
          </p>
          <span className="text-xs text-slate-400 dark:text-slate-500">Próximamente</span>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm p-6 hover:shadow-md transition-shadow">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 rounded-lg bg-emerald-100 dark:bg-emerald-900/50">
              <Download className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            </div>
            <h3 className="font-bold text-slate-800 dark:text-slate-200">Exportación PDF</h3>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
            El PDF del análisis activo se exporta desde Evaluación → Business Conclusion.
          </p>
          <span className="text-xs text-slate-400 dark:text-slate-500">Disponible en Análisis</span>
        </div>
      </div>
    </div>
  );
};
