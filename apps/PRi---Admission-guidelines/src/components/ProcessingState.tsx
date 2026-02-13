import React, { useEffect, useState } from 'react';
import { Database, ShieldAlert, Activity, FileText, CheckCircle2 } from 'lucide-react';

export const ProcessingState: React.FC = () => {
  const [activeStep, setActiveStep] = useState(0);

  const steps = [
    { icon: Database, label: "Fetching ADAPTA Climate Data...", sub: "Simulating API connection" },
    { icon: ShieldAlert, label: "Screening & Segmentation", sub: "Applying Vulnerability Matrix" },
    { icon: Activity, label: "Running Financial Overlay", sub: "Calculating Stressed EBITDA & Leverage" },
    { icon: FileText, label: "Generating Narrative", sub: "Creating Commercial & Risk Reports" }
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveStep((prev) => (prev < steps.length ? prev + 1 : prev));
    }, 1500);
    return () => clearInterval(interval);
  }, [steps.length]);

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700 p-12 flex flex-col items-center justify-center min-h-[400px]">
      <div className="w-full max-w-lg space-y-8">
        <h3 className="text-center text-xl font-bold text-slate-800 dark:text-slate-200 mb-8">AI Risk Engine Processing</h3>
        
        {steps.map((step, index) => {
          const Icon = step.icon;
          const isActive = index === activeStep;
          const isCompleted = index < activeStep;
          const isPending = index > activeStep;

          return (
            <div key={index} className={`flex items-center gap-4 transition-all duration-500 ${isPending ? 'opacity-40' : 'opacity-100'}`}>
              <div className={`
                w-10 h-10 rounded-full flex items-center justify-center shrink-0 border-2
                ${isCompleted ? 'bg-green-100 dark:bg-green-900/50 border-green-500 dark:border-green-600 text-green-600 dark:text-green-400' : ''}
                ${isActive ? 'bg-blue-50 dark:bg-blue-900/30 border-blue-600 dark:border-cyan-500 text-blue-600 dark:text-cyan-400 animate-pulse' : ''}
                ${isPending ? 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-600 text-slate-300 dark:text-slate-500' : ''}
              `}>
                {isCompleted ? <CheckCircle2 className="w-6 h-6" /> : <Icon className="w-5 h-5" />}
              </div>
              <div className="flex-1">
                <p className={`font-semibold ${isActive ? 'text-blue-700 dark:text-blue-400' : 'text-slate-800 dark:text-slate-200'}`}>{step.label}</p>
                <p className="text-sm text-slate-500 dark:text-slate-400">{step.sub}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
