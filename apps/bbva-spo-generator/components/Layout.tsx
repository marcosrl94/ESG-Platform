/**
 * Layout unificado ESG Platform 360
 * Usa LayoutShell de @esg-platform/ui para consistencia con el resto de módulos
 */
import React from 'react';
import { LayoutShell, ThemeToggle, useESGTheme } from '@esg-platform/ui';
import { LayoutDashboard, FileText, Settings, Database } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  onTabChange: (tab: string) => void;
}

function LayoutInner({ children, activeTab, onTabChange }: LayoutProps) {
  const { theme } = useESGTheme();
  const navSections = [
    {
      id: 'spo',
      label: 'SPO Generator',
      items: [
        { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={18} />, action: () => onTabChange('dashboard'), active: activeTab === 'dashboard' },
        { id: 'portfolio', label: 'SPO Portfolio', icon: <Database size={18} />, action: () => onTabChange('portfolio'), active: activeTab === 'portfolio' },
        { id: 'new-spo', label: 'New SPO Request', icon: <FileText size={18} />, action: () => onTabChange('new-spo'), active: activeTab === 'new-spo' },
        { id: 'config', label: 'Framework Config', icon: <Settings size={18} />, action: () => {}, active: false },
      ],
    },
  ];

  return (
    <LayoutShell
      title="BBVA SPO Generator"
      subtitle="Second Party Opinion con IA"
      navSections={navSections}
      theme={theme}
      headerActions={<ThemeToggle />}
      currentModuleId="bbva-spo"
    >
      <div className="flex-1 overflow-auto">{children}</div>
    </LayoutShell>
  );
}

export const Layout: React.FC<LayoutProps> = (props) => <LayoutInner {...props} />;