/**
 * ModuleSwitcher - Navegación entre módulos ESG Platform 360
 * Dropdown para saltar a Hub, DNSH, Physical Risk, Greenflow, BBVA SPO
 */
import React, { useState, useRef, useEffect } from 'react';
import {
  Grid3X3,
  ShieldCheck,
  Map,
  Leaf,
  FileText,
  ChevronDown,
  ExternalLink,
} from 'lucide-react';
import { getPlatformModules, buildModuleUrl, type ModuleConfig } from './modules';
import { getThemeClasses } from '@esg-platform/theme';

const iconMap: Record<string, React.ReactNode> = {
  Grid3X3: <Grid3X3 size={16} />,
  ShieldCheck: <ShieldCheck size={16} />,
  Map: <Map size={16} />,
  Leaf: <Leaf size={16} />,
  FileText: <FileText size={16} />,
};

export interface ModuleSwitcherProps {
  /** ID del módulo actual (opcional) - se resalta como activo */
  currentModuleId?: string;
  /** Tema para estilos */
  theme?: 'dark' | 'light';
  /** Compacto: solo icono, sin texto */
  compact?: boolean;
}

export const ModuleSwitcher: React.FC<ModuleSwitcherProps> = ({
  currentModuleId,
  theme = 'dark',
  compact = false,
}) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const t = getThemeClasses(theme);
  const modules = getPlatformModules();

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const handleNavigate = (m: ModuleConfig) => {
    const url = buildModuleUrl(m.url);
    if (m.external) {
      window.open(url, '_blank', 'noopener,noreferrer');
    } else {
      window.location.href = url;
    }
    setOpen(false);
  };

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
          compact ? 'p-2' : ''
        } ${t.text.secondary} ${t.bg.hover}`}
        title="Cambiar de módulo"
      >
        <Grid3X3 size={16} className="shrink-0" />
        {!compact && <span>Ir a...</span>}
        <ChevronDown size={14} className={`shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div
          className={`absolute right-0 top-full mt-1 min-w-[220px] py-2 rounded-xl border shadow-xl z-50 ${
            theme === 'dark' ? 'bg-[#0a0a0a] border-[#1a1a1a]' : 'bg-white border-gray-200'
          }`}
        >
          <div className={`px-3 py-1.5 text-xs font-semibold uppercase tracking-wider ${t.text.muted}`}>
            Módulos ESG 360
          </div>
          {modules.map((m) => {
            const isCurrent = m.id === currentModuleId;
            const Icon = iconMap[m.icon as keyof typeof iconMap] ?? <Grid3X3 size={16} />;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => handleNavigate(m)}
                disabled={isCurrent}
                className={`flex items-center gap-3 w-full px-4 py-2.5 text-left text-sm transition-colors ${
                  isCurrent
                    ? theme === 'dark'
                      ? 'bg-[#111111] text-[#00ff88] cursor-default'
                      : 'bg-slate-100 text-[#0066cc] cursor-default'
                    : theme === 'dark'
                      ? 'text-slate-300 hover:bg-[#111111] hover:text-white'
                      : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                }`}
              >
                <span className="w-6 h-6 rounded-lg flex items-center justify-center bg-gradient-to-br shrink-0 opacity-80">
                  {Icon}
                </span>
                <span className="flex-1 truncate">{m.name}</span>
                {isCurrent ? (
                  <span className="text-xs opacity-70">(actual)</span>
                ) : (
                  <ExternalLink size={12} className="shrink-0 opacity-50" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
