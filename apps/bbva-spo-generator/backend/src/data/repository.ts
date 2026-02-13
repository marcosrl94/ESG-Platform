import { readFileSync } from 'fs';
import { join } from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

interface CompanyProfile {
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

interface DealStructure {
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

// Load JSON data
const companiesPath = join(__dirname, '../../../data/companies.json');
const dealsPath = join(__dirname, '../../../data/deals.json');

let companiesData: CompanyProfile[] = [];
let dealsData: DealStructure[] = [];

try {
  companiesData = JSON.parse(readFileSync(companiesPath, 'utf-8'));
  dealsData = JSON.parse(readFileSync(dealsPath, 'utf-8'));
} catch (error) {
  console.warn('No se pudieron cargar los archivos de datos JSON:', error);
}

class DataRepository {
  private companies: Map<string, CompanyProfile>;
  private deals: Map<string, DealStructure>;

  constructor() {
    this.companies = new Map();
    this.deals = new Map();

    companiesData.forEach(company => {
      if (company.id) {
        this.companies.set(company.id, company);
      }
    });

    dealsData.forEach(deal => {
      if (deal.id) {
        this.deals.set(deal.id, deal);
      }
    });
  }

  // Company methods
  getAllCompanies(): CompanyProfile[] {
    return Array.from(this.companies.values());
  }

  getCompanyById(id: string): CompanyProfile | undefined {
    return this.companies.get(id);
  }

  getCompaniesBySector(sector: string): CompanyProfile[] {
    return Array.from(this.companies.values()).filter(
      c => c.sector.toLowerCase() === sector.toLowerCase()
    );
  }

  searchCompanies(query: string): CompanyProfile[] {
    const lowerQuery = query.toLowerCase();
    return Array.from(this.companies.values()).filter(
      company =>
        company.name.toLowerCase().includes(lowerQuery) ||
        company.sector.toLowerCase().includes(lowerQuery) ||
        company.description.toLowerCase().includes(lowerQuery) ||
        company.tags?.some(tag => tag.toLowerCase().includes(lowerQuery))
    );
  }

  filterCompanies(filters: {
    sector?: string;
    riskLevel?: string;
    esgRating?: string;
    tags?: string[];
  }): CompanyProfile[] {
    return Array.from(this.companies.values()).filter(company => {
      if (filters.sector && company.sector !== filters.sector) return false;
      if (filters.riskLevel && company.riskLevel !== filters.riskLevel) return false;
      if (filters.esgRating && company.esgRating !== filters.esgRating) return false;
      if (filters.tags && filters.tags.length > 0) {
        const hasTag = filters.tags.some(tag =>
          company.tags?.some(ct => ct.toLowerCase() === tag.toLowerCase())
        );
        if (!hasTag) return false;
      }
      return true;
    });
  }

  addCompany(company: CompanyProfile): CompanyProfile {
    const id = company.id || `comp-${Date.now()}`;
    const newCompany = {
      ...company,
      id,
      createdAt: company.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    this.companies.set(id, newCompany);
    return newCompany;
  }

  updateCompany(id: string, updates: Partial<CompanyProfile>): CompanyProfile | null {
    const company = this.companies.get(id);
    if (!company) return null;

    const updated = {
      ...company,
      ...updates,
      id,
      updatedAt: new Date().toISOString()
    };
    this.companies.set(id, updated);
    return updated;
  }

  // Deal methods
  getAllDeals(): DealStructure[] {
    return Array.from(this.deals.values());
  }

  getDealById(id: string): DealStructure | undefined {
    return this.deals.get(id);
  }

  getDealsByCompany(companyId: string): DealStructure[] {
    return Array.from(this.deals.values()).filter(
      d => d.companyId === companyId
    );
  }

  getDealsByStatus(status: string): DealStructure[] {
    return Array.from(this.deals.values()).filter(
      d => d.dealStatus === status
    );
  }

  searchDeals(query: string): DealStructure[] {
    const lowerQuery = query.toLowerCase();
    return Array.from(this.deals.values()).filter(
      deal =>
        deal.bankingProduct.toLowerCase().includes(lowerQuery) ||
        deal.dealCode?.toLowerCase().includes(lowerQuery) ||
        deal.tags?.some(tag => tag.toLowerCase().includes(lowerQuery))
    );
  }

  filterDeals(filters: {
    segment?: string;
    productType?: string;
    dealStatus?: string;
    minAmount?: number;
    maxAmount?: number;
  }): DealStructure[] {
    return Array.from(this.deals.values()).filter(deal => {
      if (filters.segment && deal.segment !== filters.segment) return false;
      if (filters.productType && deal.productType !== filters.productType) return false;
      if (filters.dealStatus && deal.dealStatus !== filters.dealStatus) return false;
      if (filters.minAmount && (deal.amount || 0) < filters.minAmount) return false;
      if (filters.maxAmount && (deal.amount || 0) > filters.maxAmount) return false;
      return true;
    });
  }

  addDeal(deal: DealStructure): DealStructure {
    const id = deal.id || `deal-${Date.now()}`;
    const newDeal = {
      ...deal,
      id,
      createdAt: deal.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    this.deals.set(id, newDeal);
    return newDeal;
  }

  updateDeal(id: string, updates: Partial<DealStructure>): DealStructure | null {
    const deal = this.deals.get(id);
    if (!deal) return null;

    const updated = {
      ...deal,
      ...updates,
      id,
      updatedAt: new Date().toISOString()
    };
    this.deals.set(id, updated);
    return updated;
  }

  getStatistics() {
    return {
      totalCompanies: this.companies.size,
      totalDeals: this.deals.size,
      dealsByStatus: this.getDealStatusCounts(),
      companiesBySector: this.getCompanySectorCounts(),
      totalDealAmount: Array.from(this.deals.values()).reduce(
        (sum, deal) => sum + (deal.amount || 0),
        0
      )
    };
  }

  private getDealStatusCounts(): Record<string, number> {
    const counts: Record<string, number> = {};
    Array.from(this.deals.values()).forEach(deal => {
      const status = deal.dealStatus || 'Unknown';
      counts[status] = (counts[status] || 0) + 1;
    });
    return counts;
  }

  private getCompanySectorCounts(): Record<string, number> {
    const counts: Record<string, number> = {};
    Array.from(this.companies.values()).forEach(company => {
      const sector = company.sector || 'Unknown';
      counts[sector] = (counts[sector] || 0) + 1;
    });
    return counts;
  }
}

export const dataRepository = new DataRepository();
