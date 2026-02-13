import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { NewSPOForm } from './components/NewSPOForm';
import { SPOList } from './components/SPOList';
import { SPODetailView } from './components/SPODetailView';
import { SPORequest, ProductType, BankSegment, SustainabilityLabel, DocumentType } from './types';
import { listSPOs, getSPO } from './services/api';

const MOCK_REQUESTS: SPORequest[] = [
  {
    id: '101',
    company: {
        name: 'Iberia Renewables',
        sector: 'Energy',
        description: 'Leading renewable energy developer in Spain with a focus on wind and solar PV. Operates 2GW of installed capacity.',
        industryContext: 'The EU Green Deal creates strong tailwinds for renewable deployment, but grid interconnection remains a bottleneck.',
        sustainabilityStrategy: 'Achieve Net Zero by 2040. Invest 100% of Capex in Taxonomy-aligned activities.'
    },
    deal: {
        segment: BankSegment.CIB,
        bankingProduct: 'Project Finance Syndication',
        productType: ProductType.GREEN_LOAN,
        sustainabilityLabel: SustainabilityLabel.GREEN,
        taxonomyAlignment: 95,
        greenium: -5,
        principles: ['Green Loan Principles', 'Equator Principles'],
        financialCharacteristics: 'Interest rate reduction of 5bps if Commercial Operation Date is met on schedule with full environmental compliance.',
        sdgs: [7, 13]
    },
    kpis: [
        {
            id: 'k1', name: 'Renewable Capacity Installed', unit: 'MW', rationale: 'Core business metric aligned with strategy.', baselineYear: 2023, baselineValue: 2000,
            spts: [{ year: 2025, value: 3500, ambition: 'Ambitious' }]
        }
    ],
    materiality: [],
    documents: [],
    generatedOpinion: 'Based on the review of the Project Finance framework for Iberia Renewables, BBVA considers the Green Loan to be fully aligned with the LMA Green Loan Principles 2023. The use of proceeds is strictly dedicated to renewable energy generation, which contributes significantly to climate change mitigation (EU Taxonomy Objective 1).',
    status: 'Completed'
  },
  {
    id: '102',
    company: {
        name: 'Grupo Fernando Corral',
        sector: 'Meat Industry',
        description: 'Specialized in meat byproduct valorization since 1986. Transforms animal byproducts into value-added proteins and biofuels.',
        industryContext: 'The meat industry faces pressure to reduce waste and carbon footprint. Rendering is essential for circular economy in this sector.',
        sustainabilityStrategy: 'Focus on energy efficiency in industrial processes and increasing the circularity rate of biological waste.'
    },
    deal: {
        segment: BankSegment.ENTERPRISE,
        bankingProduct: 'Sustainability Linked Loan',
        productType: ProductType.KPI_LINKED,
        sustainabilityLabel: SustainabilityLabel.GREEN,
        taxonomyAlignment: 0,
        greenium: -2.5,
        principles: ['SLLP 2023'],
        financialCharacteristics: 'Margin ratchet: +/- 2.5bps adjustment based on annual KPI targets.',
        sdgs: [9, 12]
    },
    kpis: [
        {
            id: 'k1', name: 'GHG Intensity', unit: 'tCO2e/ton product', rationale: 'Material environmental impact.', baselineYear: 2019, baselineValue: 150,
            spts: [{ year: 2025, value: 120, ambition: 'Ambitious' }]
        }
    ],
    materiality: [],
    documents: [
        { id: 'd1', name: 'Corporate Sustainability Plan 2025', type: DocumentType.STRATEGY, content: '...', uploadDate: '2023-10-15' }
    ],
    generatedOpinion: 'Opinion regarding Grupo Fernando Corral: The SLL Framework is aligned with SLLP 2023. The selected KPIs are material to the issuer\'s core business of circular economy. The targets demonstrate ambition exceeding business-as-usual trajectories.',
    status: 'Completed'
  },
  {
    id: '103',
    company: {
        name: 'Cementos del Norte',
        sector: 'Heavy Industry',
        description: 'Regional cement producer.',
        industryContext: 'Hard-to-abate sector decarbonization requires significant Capex.',
        sustainabilityStrategy: 'Implementation of Carbon Capture, Utilization and Storage (CCUS) technologies.'
    },
    deal: {
        segment: BankSegment.CIB,
        bankingProduct: 'Transition Loan (Capex)',
        productType: ProductType.TRANSITION_LOAN,
        sustainabilityLabel: SustainabilityLabel.AMBER,
        taxonomyAlignment: 40,
        greenium: -2,
        principles: ['Climate Transition Finance Handbook'],
        financialCharacteristics: 'Standard amortization.',
        sdgs: [9]
    },
    kpis: [],
    materiality: [],
    documents: [],
    generatedOpinion: '',
    status: 'Completed'
  }
];

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [requests, setRequests] = useState<SPORequest[]>(MOCK_REQUESTS);
  const [selectedSPOId, setSelectedSPOId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  // Cargar SPOs del backend al iniciar
  useEffect(() => {
    loadSPOsFromBackend();
  }, []);
  
  const loadSPOsFromBackend = async () => {
    try {
      setIsLoading(true);
      const response = await listSPOs();
      
      // Convertir los SPOs del backend al formato esperado
      const convertedSPOs: SPORequest[] = response.items
        .filter(item => item.status === 'completed' && item.result)
        .map((item) => {
          // Obtener datos del resultado del job
          const result = item.result!;
          
          return {
            id: item.spoId || item.id,
            company: (item as any).company || MOCK_REQUESTS[0].company,
            deal: (item as any).deal || MOCK_REQUESTS[0].deal,
            kpis: (item as any).kpis || [],
            materiality: [],
            documents: (item as any).documents || [],
            generatedOpinion: result.generatedOpinion || '',
            analysis: result.deepAnalysis,
            status: 'Completed' as const
          } as SPORequest;
        });
      
      // Combinar con datos mock si hay datos del backend
      if (convertedSPOs.length > 0) {
        setRequests([...convertedSPOs, ...MOCK_REQUESTS]);
      }
    } catch (error) {
      console.error('Error cargando SPOs del backend:', error);
      // Mantener datos mock en caso de error - esto es normal si el backend no está corriendo
      console.log('Usando datos mock (backend no disponible o no hay SPOs)');
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleCreateNew = () => {
    setActiveTab('new-spo');
    setSelectedSPOId(null);
  };

  const handleSPOComplete = (newRequest: SPORequest) => {
    setRequests([newRequest, ...requests]);
    setActiveTab('portfolio');
    setSelectedSPOId(null);
    // Recargar desde el backend para asegurar sincronización
    loadSPOsFromBackend();
  };

  const handleViewDetail = (id: string) => {
      setSelectedSPOId(id);
      setActiveTab('detail');
  };

  const selectedRequest = requests.find(r => r.id === selectedSPOId);

  if (isLoading) {
    return (
      <Layout activeTab={activeTab} onTabChange={(tab) => { setActiveTab(tab); setSelectedSPOId(null); }}>
        <div className="flex items-center justify-center h-full">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-bbva-blue mx-auto mb-4"></div>
            <p className="text-gray-500">Cargando...</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout activeTab={activeTab} onTabChange={(tab) => { setActiveTab(tab); setSelectedSPOId(null); }}>
      {activeTab === 'dashboard' && (
        <Dashboard 
            requests={requests} 
            onCreateNew={handleCreateNew} 
            onViewDetail={handleViewDetail}
        />
      )}
      {activeTab === 'portfolio' && (
        <SPOList 
            requests={requests} 
            onViewDetail={handleViewDetail}
        />
      )}
      {activeTab === 'new-spo' && (
        <div className="h-[calc(100vh-6rem)]">
          <NewSPOForm 
            onCancel={() => setActiveTab('dashboard')} 
            onComplete={handleSPOComplete}
          />
        </div>
      )}
      {activeTab === 'detail' && selectedRequest && (
          <SPODetailView 
            request={selectedRequest} 
            onBack={() => setActiveTab('portfolio')} 
          />
      )}
    </Layout>
  );
}