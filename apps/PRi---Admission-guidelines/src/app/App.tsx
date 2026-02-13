import React, { useEffect } from 'react';
import { Sidebar } from '../components/Sidebar';
import { ToastContainer } from '../components/ToastContainer';
import { AppRoutes } from './AppRoutes';
import { useOperationsStore } from '../store/useOperationsStore';
import { useThemeStore } from '../store/useThemeStore';

const App: React.FC = () => {
  const loadOperations = useOperationsStore((s) => s.loadOperations);
  const mode = useThemeStore((s) => s.mode);

  useEffect(() => {
    loadOperations();
  }, [loadOperations]);

  useEffect(() => {
    document.documentElement.classList.remove('light', 'dark');
    document.documentElement.classList.add(mode);
  }, [mode]);

  return (
    <div className={`flex min-h-screen h-full font-sans transition-colors duration-200 ${mode === 'dark' ? 'bg-black text-slate-100' : 'bg-white text-slate-900'}`}>
      <a
        href="#main-content"
        className="fixed -left-[9999px] focus:left-4 focus:top-4 z-[9999] px-4 py-2 bg-[#00ff88] text-black rounded-lg outline-none focus:ring-2 focus:ring-[#00ff88]/50 font-medium transition-all"
      >
        Saltar al contenido principal
      </a>
      <Sidebar />
      <main id="main-content" className={`flex-1 overflow-y-auto h-screen ${mode === 'dark' ? 'bg-black' : 'bg-white'}`} role="main">
        <div className="p-8 pb-20 max-w-[1600px] mx-auto">
          <AppRoutes />
        </div>
      </main>
      <ToastContainer />
    </div>
  );
};

export default App;
