import {
  hasPlatformSession,
  createEsgApiClient,
  fetchPlatformCompanies,
  type PlatformCompanyProfile,
} from '@esg-platform/api-client';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';
const PLATFORM_API_URL = import.meta.env.VITE_PLATFORM_API_URL || 'http://localhost:3001/api/v1';

export interface ApiError {
  error: string;
  message?: string;
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const error: ApiError = await response.json().catch(() => ({
      error: `HTTP ${response.status}: ${response.statusText}`
    }));
    throw new Error(error.message || error.error || 'Error en la solicitud');
  }
  return response.json();
}

// ============ SPO APIs ============

export interface SPOGenerationRequest {
  company: {
    name: string;
    description: string;
    sector: string;
    industryContext: string;
    sustainabilityStrategy: string;
  };
  deal: {
    segment: string;
    bankingProduct: string;
    productType: string;
    sustainabilityLabel: string;
    taxonomyAlignment: number;
    greenium: number;
    principles: string[];
    financialCharacteristics: string;
    sdgs: number[];
  };
  kpis: Array<{
    name: string;
    unit: string;
    rationale: string;
    baselineValue: number;
    baselineYear: number;
    spts: Array<{ year: number; value: number; ambition: string }>;
  }>;
  analysisResults?: any[];
  documents?: Array<{
    name: string;
    type: string;
    content: string;
  }>;
  generateDeepAnalysis?: boolean;
}

export interface SPOStatus {
  id: string;
  spoId: string;
  jobId: string;
  status: 'queued' | 'active' | 'completed' | 'failed' | 'waiting';
  progress: number;
  result?: {
    spoId: string;
    generatedOpinion: string;
    deepAnalysis?: any;
    generatedAt: string;
  };
  failedReason?: string;
  createdAt: string;
}

export async function generateSPO(data: SPOGenerationRequest): Promise<{ spoId: string; jobId: string; status: string }> {
  const response = await fetch(`${API_BASE_URL}/api/spo/generate`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });
  return handleResponse(response);
}

export async function getSPO(spoId: string): Promise<SPOStatus> {
  const response = await fetch(`${API_BASE_URL}/api/spo/${spoId}`);
  return handleResponse(response);
}

export async function listSPOs(): Promise<{ count: number; items: SPOStatus[] }> {
  const response = await fetch(`${API_BASE_URL}/api/spo`);
  return handleResponse(response);
}

export async function deleteSPO(spoId: string): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/api/spo/${spoId}`, {
    method: 'DELETE',
  });
  if (!response.ok) {
    throw new Error('Error al eliminar SPO');
  }
}

// ============ Document APIs ============

export interface DocumentAnalysisRequest {
  documentText: string;
  productType: string;
  documentName?: string;
  documentType?: string;
}

export interface DocumentStatus {
  id: string;
  documentId: string;
  name: string;
  type: string;
  status: 'queued' | 'active' | 'completed' | 'failed' | 'waiting';
  progress: number;
  result?: {
    documentId: string;
    analysis: {
      summary: string;
      detectedRisks: string[];
      complianceScore: number;
      financialMaterialityAssessment: string;
    };
    processedAt: string;
  };
  failedReason?: string;
  createdAt: string;
}

export async function analyzeDocument(data: DocumentAnalysisRequest): Promise<{ documentId: string; jobId: string; status: string }> {
  const response = await fetch(`${API_BASE_URL}/api/documents/analyze`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });
  return handleResponse(response);
}

export async function getDocumentAnalysis(documentId: string): Promise<DocumentStatus> {
  const response = await fetch(`${API_BASE_URL}/api/documents/${documentId}`);
  return handleResponse(response);
}

export async function listDocuments(): Promise<{ count: number; items: DocumentStatus[] }> {
  const response = await fetch(`${API_BASE_URL}/api/documents`);
  return handleResponse(response);
}

// ============ Analysis APIs ============

export interface MaterialityRequest {
  topic: string;
  sector: string;
}

export interface MaterialityResponse {
  topic: string;
  sector: string;
  impact: number;
  financial: number;
  timestamp: string;
}

export async function calculateMateriality(data: MaterialityRequest): Promise<MaterialityResponse> {
  const response = await fetch(`${API_BASE_URL}/api/analysis/materiality`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });
  return handleResponse(response);
}

// ============ Companies APIs ============

export interface CompanyProfile {
  id?: string;
  name: string;
  description: string;
  sector: string;
  subsector?: string;
  industryContext: string;
  sustainabilityStrategy: string;
  revenue?: number;
  employees?: number;
  headquarters?: string;
  establishedYear?: number;
  website?: string;
  esgRating?: string;
  esgProvider?: string;
  certifications?: string[];
  carbonNeutral?: boolean;
  netZeroTarget?: number;
  riskLevel?: 'Low' | 'Medium' | 'High';
  creditRating?: string;
  tags?: string[];
  notes?: string;
  createdAt?: string;
  updatedAt?: string;
}

export async function getCompanies(filters?: {
  search?: string;
  sector?: string;
  riskLevel?: string;
  esgRating?: string;
  tags?: string;
}): Promise<{ count: number; items: CompanyProfile[] }> {
  const params = new URLSearchParams();
  if (filters?.search) params.append('search', filters.search);
  if (filters?.sector) params.append('sector', filters.sector);
  if (filters?.riskLevel) params.append('riskLevel', filters.riskLevel);
  if (filters?.esgRating) params.append('esgRating', filters.esgRating);
  if (filters?.tags) params.append('tags', filters.tags);

  const response = await fetch(`${API_BASE_URL}/api/companies?${params}`);
  return handleResponse(response);
}

export async function getCompany(id: string): Promise<CompanyProfile> {
  const response = await fetch(`${API_BASE_URL}/api/companies/${id}`);
  return handleResponse(response);
}

/** Compañías unificadas: BBVA backend + plataforma (cuando hay sesión) */
export async function getUnifiedCompanies(filters?: {
  search?: string;
  sector?: string;
  riskLevel?: string;
  esgRating?: string;
  tags?: string;
}): Promise<{ count: number; items: CompanyProfile[]; fromPlatform?: number }> {
  const [localRes, platformCompanies] = await Promise.all([
    getCompanies(filters).catch(() => ({ count: 0, items: [] as CompanyProfile[] })),
    hasPlatformSession()
      ? fetchPlatformCompanies(createEsgApiClient(PLATFORM_API_URL))
      : Promise.resolve([] as PlatformCompanyProfile[]),
  ]);

  const local = localRes.items ?? [];
  if (platformCompanies.length === 0) {
    return { count: local.length, items: local };
  }

  const byId = new Map<string, CompanyProfile>();
  platformCompanies.forEach((c) => byId.set(c.id, c as CompanyProfile));
  local.forEach((c) => {
    if (c.id && !byId.has(c.id)) byId.set(c.id, c);
  });
  const merged = Array.from(byId.values());
  return { count: merged.length, items: merged, fromPlatform: platformCompanies.length };
}

export async function getCompanyDeals(companyId: string): Promise<{ count: number; items: any[] }> {
  const response = await fetch(`${API_BASE_URL}/api/companies/${companyId}/deals`);
  return handleResponse(response);
}

// ============ Deals APIs ============

export interface DealStructure {
  id?: string;
  companyId?: string;
  segment: string;
  productType: string;
  bankingProduct: string;
  sustainabilityLabel: string;
  taxonomyAlignment: number;
  greenium: number;
  principles: string[];
  financialCharacteristics: string;
  sdgs: number[];
  amount?: number;
  currency?: string;
  tenor?: number;
  interestRate?: number;
  margin?: number;
  signingDate?: string | null;
  maturityDate?: string | null;
  firstDrawdownDate?: string | null;
  dealStatus?: string;
  dealStage?: string;
  relationshipManager?: string;
  dealTeam?: string[];
  syndicateMembers?: string[];
  dealCode?: string;
  tags?: string[];
  notes?: string;
  createdAt?: string;
  updatedAt?: string;
}

export async function getDeals(filters?: {
  search?: string;
  segment?: string;
  productType?: string;
  dealStatus?: string;
  minAmount?: number;
  maxAmount?: number;
  companyId?: string;
}): Promise<{ count: number; items: DealStructure[] }> {
  const params = new URLSearchParams();
  if (filters?.search) params.append('search', filters.search);
  if (filters?.segment) params.append('segment', filters.segment);
  if (filters?.productType) params.append('productType', filters.productType);
  if (filters?.dealStatus) params.append('dealStatus', filters.dealStatus);
  if (filters?.minAmount) params.append('minAmount', filters.minAmount.toString());
  if (filters?.maxAmount) params.append('maxAmount', filters.maxAmount.toString());
  if (filters?.companyId) params.append('companyId', filters.companyId);

  const response = await fetch(`${API_BASE_URL}/api/deals?${params}`);
  return handleResponse(response);
}

export async function getDeal(id: string): Promise<DealStructure> {
  const response = await fetch(`${API_BASE_URL}/api/deals/${id}`);
  return handleResponse(response);
}

export async function getDealStats(): Promise<any> {
  const response = await fetch(`${API_BASE_URL}/api/deals/stats/summary`);
  return handleResponse(response);
}

// ============ Compliance APIs ============

export interface ComplianceAnalysisRequest {
  company: {
    name: string;
    description: string;
    sector: string;
    industryContext?: string;
    sustainabilityStrategy?: string;
  };
  deal: {
    productType: string;
    bankingProduct: string;
    principles: string[];
    financialCharacteristics?: string;
    sdgs?: number[];
    segment?: string;
  };
  kpis: Array<{
    name: string;
    unit: string;
    rationale: string;
    baselineValue: number;
    baselineYear: number;
    spts: Array<{ year: number; value: number; ambition: string }>;
  }>;
  documents?: Array<{
    name: string;
    type: string;
    content: string;
  }>;
}

export interface ComplianceStatus {
  id: string;
  analysisId: string;
  jobId: string;
  status: 'queued' | 'active' | 'completed' | 'failed' | 'waiting';
  progress: number;
  result?: {
    analysisId: string;
    analysis: {
      lastUpdated: string;
      items: Array<{
        id: string;
        standard: string;
        scope: string;
        status: string;
        assessment: string;
        evidenceRef: string;
      }>;
      executiveSummary: string;
    };
    processedAt: string;
  };
  failedReason?: string;
  createdAt: string;
}

export async function analyzeCompliance(data: ComplianceAnalysisRequest): Promise<{ analysisId: string; jobId: string; status: string }> {
  console.log('📤 Enviando análisis de cumplimiento a:', `${API_BASE_URL}/api/compliance/analyze`);
  console.log('📦 Datos:', data);
  
  const response = await fetch(`${API_BASE_URL}/api/compliance/analyze`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });
  
  console.log('📥 Respuesta status:', response.status);
  
  if (!response.ok) {
    const errorText = await response.text();
    console.error('❌ Error en respuesta:', errorText);
    throw new Error(`HTTP ${response.status}: ${errorText}`);
  }
  
  const result = await response.json();
  console.log('✅ Resultado:', result);
  return result;
}

export async function getComplianceAnalysis(analysisId: string): Promise<ComplianceStatus> {
  const response = await fetch(`${API_BASE_URL}/api/compliance/${analysisId}`);
  return handleResponse(response);
}

// ============ Health Check ============

export async function healthCheck(): Promise<{ status: string; timestamp: string; uptime: number }> {
  const response = await fetch(`${API_BASE_URL}/health`);
  return handleResponse(response);
}
