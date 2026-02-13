/**
 * Hub - Selector de módulos estilo Salesforce 360
 * App Launcher con grid de tiles y header unificado
 */
import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  ShieldCheck,
  Map,
  Leaf,
  FileText,
  Target,
  LogOut,
  ChevronRight,
  User,
  Grid3X3,
  Search,
} from 'lucide-react';
import { MODULES } from '../config/modules';
import { JourneyStepper } from '../components/JourneyStepper';

const iconMap: Record<string, React.ReactNode> = {
  ShieldCheck: <ShieldCheck size={32} strokeWidth={2} />,
  Map: <Map size={32} strokeWidth={2} />,
  Leaf: <Leaf size={32} strokeWidth={2} />,
  FileText: <FileText size={32} strokeWidth={2} />,
  Target: <Target size={32} strokeWidth={2} />,
};

const HubPage: React.FC = () => {
  const { user, logout } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const filteredModules = MODULES.filter(
    (m) =>
      m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (m.description ?? '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleModuleClick = (module: { url: string; external?: boolean }) => {
    if (module.external) {
      window.open(module.url, '_blank', 'noopener,noreferrer');
    } else {
      const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;
      const url = token ? `${module.url}#esg_token=${encodeURIComponent(token)}` : module.url;
      window.location.href = url;
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white flex flex-col">
      {/* Grid sutil */}
      <div
        className="fixed inset-0 pointer-events-none opacity-[0.03]"
        style={{
          backgroundImage: `
            linear-gradient(rgba(0,255,136,0.5) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0,255,136,0.5) 1px, transparent 1px)
          `,
          backgroundSize: '64px 64px',
        }}
      />

      {/* Header - estilo Salesforce */}
      <header className="relative z-10 border-b border-[#1a1a1a] bg-[#0a0a0a]/90 backdrop-blur-xl sticky top-0">
        <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between gap-6">
          <div className="flex items-center gap-4 min-w-0">
            <div className="flex items-center gap-3 shrink-0">
              <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-[#00ff88] to-[#00a8ff] flex items-center justify-center font-bold text-black text-sm">
                360
              </div>
              <div>
                <h1 className="text-base font-bold tracking-tight">ESG Platform</h1>
                <p className="text-[10px] text-[#666] -mt-0.5">Apoyo integral sostenibilidad</p>
              </div>
            </div>

            {/* Search bar - placeholder estilo Salesforce */}
            <div className="hidden md:flex flex-1 max-w-md">
              <div className="relative w-full">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#555]" />
                <input
                  type="text"
                  placeholder="Buscar módulos..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 bg-[#111] border border-[#1a1a1a] rounded-lg text-sm text-white placeholder-[#555] focus:outline-none focus:ring-2 focus:ring-[#00ff88]/40 focus:border-[#00ff88]/50"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {user && (
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#111] border border-[#1a1a1a]">
                {user.avatarUrl ? (
                  <img src={user.avatarUrl} alt="" className="w-7 h-7 rounded-full border border-[#2a2a2a]" />
                ) : (
                  <div className="w-7 h-7 rounded-full bg-[#1a1a1a] flex items-center justify-center">
                    <User size={14} className="text-[#666]" />
                  </div>
                )}
                <span className="text-sm font-medium text-white truncate max-w-[120px]">{user.name}</span>
              </div>
            )}
            <button
              onClick={logout}
              className="flex items-center gap-2 px-3 py-2 rounded-lg border border-[#1a1a1a] text-[#888] hover:text-white hover:bg-[#111] hover:border-[#2a2a2a] transition-colors text-sm"
            >
              <LogOut size={14} />
              Cerrar sesión
            </button>
          </div>
        </div>
      </header>

      {/* Main - App Launcher */}
      <main className="relative z-10 flex-1 max-w-7xl mx-auto w-full px-6 py-10">
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-2">
            <Grid3X3 className="w-5 h-5 text-[#00ff88]" />
            <h2 className="text-xl font-bold">App Launcher</h2>
          </div>
          <p className="text-[#888] text-sm max-w-xl">
            Selecciona el módulo que necesites. Tu sesión es compartida entre todos los módulos ESG Platform.
          </p>
        </div>

        {/* Grid de módulos - estilo Salesforce 360 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filteredModules.map((module) => {
            const isHovered = hoveredId === module.id;
            return (
              <button
                key={module.id}
                type="button"
                onMouseEnter={() => setHoveredId(module.id)}
                onMouseLeave={() => setHoveredId(null)}
                onClick={() => handleModuleClick(module)}
                className="group relative flex flex-col p-6 rounded-xl bg-[#0f0f0f] border border-[#1a1a1a] hover:border-[#2a2a2a] hover:bg-[#111] transition-all text-left overflow-hidden min-h-[160px]"
              >
                {/* Barra de acento superior al hover */}
                <div
                  className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${module.color} transition-opacity ${
                    isHovered ? 'opacity-100' : 'opacity-0'
                  }`}
                />

                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 mb-4 text-white bg-gradient-to-br ${module.color} group-hover:scale-105 transition-transform`}
                >
                  {iconMap[module.icon] || <ShieldCheck size={28} />}
                </div>

                <h3 className="text-base font-semibold text-white mb-1 group-hover:text-[#00ff88] transition-colors">
                  {module.name}
                </h3>
                <p className="text-sm text-[#666] leading-relaxed flex-1 line-clamp-2">
                  {module.description}
                </p>

                <div className="mt-4 flex items-center gap-1 text-[#00ff88] text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                  Acceder
                  <ChevronRight size={16} className="group-hover:translate-x-0.5 transition-transform" />
                </div>
              </button>
            );
          })}
        </div>

        {filteredModules.length === 0 && (
          <div className="text-center py-16 text-[#666]">
            <Grid3X3 className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>No hay módulos que coincidan con tu búsqueda.</p>
          </div>
        )}

        <JourneyStepper />

        <p className="mt-10 text-[11px] text-[#555]">
          En desarrollo: cada módulo puede ejecutarse en un puerto diferente. Asegúrate de tener los módulos en marcha (
          <code className="text-[#666]">npm run dev:dnsh</code>, <code className="text-[#666]">npm run dev:advisory</code>, etc.).
        </p>
      </main>
    </div>
  );
};

export default HubPage;
