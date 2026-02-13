import type { Asset } from './asset';

/**
 * Client - Core domain entity for ESG Platform
 * Represents a company/organization being evaluated
 */
export interface Client {
  id: string;
  name: string;
  sector?: string;      // CNAE / NACE code or sector name
  country?: string;
  description?: string;
  /** Locations or assets belonging to the client */
  locations?: Asset[];
  /** Metadata */
  createdAt?: string;  // ISO8601
  updatedAt?: string;
}

export interface ClientCreateInput {
  name: string;
  sector?: string;
  country?: string;
  description?: string;
}

export interface ClientUpdateInput {
  name?: string;
  sector?: string;
  country?: string;
  description?: string;
}
