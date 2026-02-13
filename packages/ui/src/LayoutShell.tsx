/**
 * LayoutShell - Shell unificado para experiencia 360
 * Sidebar + Header + contenido. Pensado para gestores comerciales y analistas de riesgos.
 */
import React from 'react';
import { ExternalLink } from 'lucide-react';
import { getThemeClasses } from '@esg-platform/theme';
import { ModuleSwitcher } from './ModuleSwitcher';

export interface NavItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  action: () => void;
  active?: boolean;
}

export interface LayoutShellProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  /** Secciones del sidebar - agrupadas por dominio */
  navSections?: { id: string; label: string; icon?: React.ReactNode; items: NavItem[] }[];
  /** Tema: dark | light */
  theme?: 'dark' | 'light';
  /** Header actions (ej. toggle tema) */
  headerActions?: React.ReactNode;
  /** URL del Hub - si se define, añade enlace "Volver al Hub" (legacy) */
  hubUrl?: string;
  /** ID del módulo actual para el ModuleSwitcher (dnsh, greenflow, bbva-spo, physical-risk, hub) */
  currentModuleId?: string;
  /** Mostrar ModuleSwitcher para saltar entre módulos (default: true) */
  showModuleSwitcher?: boolean;
}

export const LayoutShell: React.FC<LayoutShellProps> = ({
  children,
  title = 'ESG Platform 360',
  subtitle = 'Apoyo integral para gestores comerciales y analistas de riesgos',
  navSections = [],
  theme = 'dark',
  headerActions,
  hubUrl,
  currentModuleId,
  showModuleSwitcher = true,
}) => {
  const t = getThemeClasses(theme);
  const isDark = theme === 'dark';

  return (
    <div className={`flex h-screen ${t.bg.primary}`}>
      {/* Sidebar */}
      <aside
        className={`w-64 flex flex-col border-r ${t.border.default}`}
        style={{ minWidth: 256 }}
      >
        <div className={`p-6 border-b ${t.border.default}`}>
          <div className="flex items-center gap-2">
            <div
              className={`w-9 h-9 rounded-lg flex items-center justify-center font-bold text-sm ${
                isDark ? 'bg-[#00ff88] text-black' : 'bg-[#0066cc] text-white'
              }`}
            >
              360
            </div>
            <div>
              <h1 className={`font-semibold ${t.text.primary}`}>ESG Platform</h1>
              <p className={`text-xs ${t.text.muted}`}>Gestión sostenible</p>
            </div>
          </div>
        </div>
        <nav className="flex-1 overflow-y-auto py-4">
          {navSections.map((section) => (
            <div key={section.id} className="mb-6">
              <div className={`px-4 py-2 text-xs font-semibold uppercase tracking-wider ${t.text.muted}`}>
                {section.label}
              </div>
              {section.items.map((item) => (
                <button
                  key={item.id}
                  onClick={item.action}
                  className={`flex items-center gap-3 w-full px-4 py-2.5 text-left text-sm transition-colors ${
                    item.active
                      ? isDark
                        ? 'bg-[#111111] text-[#00ff88] border-l-2 border-[#00ff88]'
                        : 'bg-slate-100 text-[#0066cc] border-l-2 border-[#0066cc]'
                      : `${t.text.secondary} hover:${t.bg.hover}`
                  }`}
                >
                  {item.icon && <span className="w-4 h-4 shrink-0 flex items-center justify-center">{item.icon}</span>}
                  {item.label}
                </button>
              ))}
            </div>
          ))}
        </nav>
      </aside>
      {/* Main */}
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className={`flex items-center justify-between px-6 py-4 border-b ${t.border.default}`}>
          <div>
            <h2 className={`text-lg font-semibold ${t.text.primary}`}>{title}</h2>
            {subtitle && <p className={`text-sm ${t.text.muted}`}>{subtitle}</p>}
          </div>
          <div className="flex items-center gap-3">
            {showModuleSwitcher && (
              <ModuleSwitcher currentModuleId={currentModuleId} theme={theme} />
            )}
            {hubUrl && !showModuleSwitcher && (
              <a
                href={hubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm ${t.text.secondary} ${t.bg.hover} transition-colors`}
              >
                <ExternalLink size={14} />
                Volver al Hub
              </a>
            )}
            {headerActions}
          </div>
        </header>
        <div className="flex-1 overflow-auto p-6">{children}</div>
      </main>
    </div>
  );
};
