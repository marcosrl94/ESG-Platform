import React, { useState, useEffect } from 'react';
import { ESGThemeProvider, LayoutShell, ThemeToggle, useESGTheme } from '@esg-platform/ui';
import { Dashboard } from './components/Dashboard';
import { NewCaseForm } from './components/NewCaseForm';
import { CaseDetail } from './components/CaseDetail';
import { MaturityAnalysis } from './components/MaturityAnalysis';
import { PitchGenerator } from './components/PitchGenerator';
import { Case, CaseInput, MaturityGap, MaterialityAssessment } from './types';
import { ruleEngine } from './services/ruleEngine';
import { SAMPLE_CASES } from './data/sampleClients';
import { hasPlatformApi, fetchClients, fetchAdvisoryAssessments, clientToCase, createPlatformClient, createAdvisoryAssessment } from './services/platformApi';

const MOCK_CASES: Case[] = SAMPLE_CASES;

function AppContent() {
  const [cases, setCases] = useState<Case[]>(MOCK_CASES);
  const [platformSynced, setPlatformSynced] = useState(false);

  // Sincronizar con plataforma cuando hay API y token
  useEffect(() => {
    if (!hasPlatformApi() || platformSynced) return;
    let cancelled = false;
    (async () => {
      try {
        const clients = await fetchClients();
        if (cancelled || !clients?.length) return;
        const platformCases: Case[] = [];
        for (const client of clients) {
          const assessments = await fetchAdvisoryAssessments(client.id);
          if (assessments?.assessments?.length) {
            for (const a of assessments.assessments) {
              const inputs = (a.inputs as Record<string, unknown>) || {};
              const outputs = (a.outputs as Record<string, unknown>) || {};
              const caseInput = (inputs.caseInput || inputs) as CaseInput;
              const recommendation = outputs.recommendation;
              platformCases.push({
                id: `CS-API-${a.id}`,
                inputs: caseInput,
                status: 'Evaluated' as const,
                recommendation,
                auditTrail: [],
                createdAt: (a as { createdAt?: string }).createdAt || new Date().toISOString(),
                updatedAt: (a as { updatedAt?: string }).updatedAt || new Date().toISOString(),
                companyId: client.id,
              });
            }
          } else {
            platformCases.push(clientToCase(client));
          }
        }
        if (!cancelled && platformCases.length) {
          setCases(prev => {
            const ids = new Set(prev.map(c => c.id));
            const newOnes = platformCases.filter(c => !ids.has(c.id));
            return [...newOnes, ...prev];
          });
        }
        setPlatformSynced(true);
      } catch {
        setPlatformSynced(true);
      }
    })();
    return () => { cancelled = true; };
  }, [platformSynced]);
  const [currentView, setCurrentView] = useState<'dashboard' | 'new' | 'detail' | 'maturity' | 'pitch'>('dashboard');
  const [selectedCaseId, setSelectedCaseId] = useState<string | null>(null);

  const activeCase = cases.find(c => c.id === selectedCaseId);

  const handleCreateCase = async (input: CaseInput) => {
    const recommendation = ruleEngine.evaluate(input);
    const now = new Date().toISOString();
    let newCase: Case = {
        id: `CS-${new Date().getFullYear()}-${String(cases.length + 1).padStart(3, '0')}`,
        inputs: input,
        status: 'Evaluated',
        recommendation,
        auditTrail: [{ timestamp: now, user: 'Current_User', action: 'CREATED', details: 'Initial evaluation run' }],
        createdAt: now,
        updatedAt: now,
    };

    if (hasPlatformApi()) {
      try {
        const { client } = await createPlatformClient({
          name: input.clientName,
          sector: input.sector,
          country: input.country,
          description: input.projectDescription,
        });
        const { assessment } = await createAdvisoryAssessment(
          client.id,
          input as unknown as Record<string, unknown>,
          recommendation
        );
        newCase = { ...newCase, id: `CS-API-${assessment.id}`, companyId: client.id };
      } catch {
        // Fallback: case ya creado localmente
      }
    }

    setCases([newCase, ...cases]);
    setSelectedCaseId(newCase.id);
    setCurrentView('maturity');
  };

  const handleUpdateCase = (updated: Case) => {
    setCases(cases.map(c => c.id === updated.id ? updated : c));
  };

  const handleMaturitySave = (score: number, gaps: MaturityGap[], matrix: MaterialityAssessment[]) => {
      if (activeCase) {
          const updated = {
              ...activeCase,
              inputs: {
                  ...activeCase.inputs,
                  esgProfile: {
                      ...activeCase.inputs.esgProfile,
                      maturityScore: score,
                      identifiedGaps: gaps,
                      materialityMatrix: matrix
                  }
              }
          };
          handleUpdateCase(updated);
          
          // UX IMPROVEMENT: After Maturity, go straight to Pitch generation
          setCurrentView('pitch');
      }
  };

  const renderContent = () => {
    if (currentView === 'new') {
        return <NewCaseForm onCancel={() => setCurrentView('dashboard')} onSubmit={handleCreateCase} />;
    }
    
    if (currentView === 'detail' && activeCase) {
        return <CaseDetail 
            caseData={activeCase} 
            onBack={() => setCurrentView('dashboard')} 
            onUpdate={handleUpdateCase}
        />;
    }

    if (currentView === 'maturity') {
        return <MaturityAnalysis activeCase={activeCase} onSave={handleMaturitySave} />;
    }

    if (currentView === 'pitch') {
        return <PitchGenerator activeCase={activeCase} onFinish={() => setCurrentView('detail')} />;
    }

    return <Dashboard 
        cases={cases} 
        onCreateNew={() => setCurrentView('new')} 
        onSelectCase={(id) => { 
            setSelectedCaseId(id); 
            const c = cases.find(x => x.id === id);
            // Smart Navigation: If maturity matrix is missing, go there first.
            if (c && (!c.inputs.esgProfile.materialityMatrix || c.inputs.esgProfile.materialityMatrix.length === 0)) {
                setCurrentView('maturity');
            } else {
                setCurrentView('detail');
            }
        }} 
    />;
  };

  const { theme } = useESGTheme();
  const navSections = [
    {
      id: 'main',
      label: 'Principal',
      items: [
        { id: 'dashboard', label: 'Dashboard', action: () => setCurrentView('dashboard'), active: currentView === 'dashboard' },
        { id: 'new', label: 'Nuevo Caso', action: () => setCurrentView('new'), active: currentView === 'new' },
        { id: 'maturity', label: 'Maturity & Materiality', action: () => activeCase && setCurrentView('maturity'), active: currentView === 'maturity' },
        { id: 'pitch', label: 'Pitch & Standards', action: () => activeCase && setCurrentView('pitch'), active: currentView === 'pitch' },
        { id: 'detail', label: 'Case Detail', action: () => activeCase && setCurrentView('detail'), active: currentView === 'detail' },
      ],
    },
  ];

  return (
    <LayoutShell
      title="GreenFlow Advisor"
      subtitle="Recomendación ESG 360"
      theme={theme}
      navSections={navSections}
      headerActions={<ThemeToggle />}
      currentModuleId="greenflow"
    >
      <main className="pt-6">{renderContent()}</main>
    </LayoutShell>
  );
}

export default function App() {
  return (
    <ESGThemeProvider defaultTheme="dark">
      <AppContent />
    </ESGThemeProvider>
  );
}