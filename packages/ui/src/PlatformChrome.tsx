/**
 * PlatformChrome - Barra superior unificada para todos los módulos ESG
 * Logo 360 + nombre app + acciones. Para apps con layout propio.
 */
import React from 'react';
import { ExternalLink, Sun, Moon } from 'lucide-react';
import { getThemeClasses } from '@esg-platform/theme';

export interface PlatformChromeProps {
  /** Nombre del módulo (ej. "DNSH Evaluator") */
  appName: string;
  /** Subtítulo opcional */
  subtitle?: string;
  /** Tema actual */
  theme: 'dark' | 'light';
  /** Callback para cambiar tema */
  onToggleTheme: () => void;
  /** URL del Hub (si se provee, muestra enlace "Volver al Hub") */
  hubUrl?: string;
  /** Acciones extra en el header (ej. indicador usuarios) */
  actions?: React.ReactNode;
}

export const PlatformChrome: React.FC<PlatformChromeProps> = ({
  appName,
  subtitle,
  theme,
  onToggleTheme,
  hubUrl = 'http://localhost:4000',
  actions,
}) => {
  const t = getThemeClasses(theme);
  const isDark = theme === 'dark';

  return (
    <header
      className={`flex items-center justify-between px-4 md:px-6 py-3 border-b ${t.border.default} ${t.bg.secondary} flex-shrink-0`}
    >
      <div className="flex items-center gap-4 min-w-0">
        <div className="flex items-center gap-3 shrink-0">
          <div
            className={`w-9 h-9 rounded-lg flex items-center justify-center font-bold text-sm shrink-0 ${
              isDark ? 'bg-[#00ff88] text-black' : 'bg-[#0066cc] text-white'
            }`}
          >
            360
          </div>
          <div className="min-w-0">
            <h1 className={`font-semibold truncate ${t.text.primary}`}>{appName}</h1>
            {subtitle && <p className={`text-xs truncate ${t.text.muted}`}>{subtitle}</p>}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {actions}
        {hubUrl && (
          <a
            href={hubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm ${t.text.secondary} hover:${t.bg.hover} transition-colors`}
          >
            <ExternalLink size={14} />
            <span className="hidden sm:inline">Volver al Hub</span>
          </a>
        )}
        <button
          type="button"
          onClick={onToggleTheme}
          className={`p-2 rounded-lg ${t.text.secondary} hover:${t.bg.hover} transition-colors`}
          aria-label="Cambiar tema"
        >
          {isDark ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </div>
    </header>
  );
};
