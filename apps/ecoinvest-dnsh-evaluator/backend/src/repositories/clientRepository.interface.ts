/**
 * Client repository interface
 * SSOT: @esg-platform/shared-types
 */
export interface Client {
  id: string;
  name: string;
  sector?: string;
  country?: string;
  description?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ClientCreateInput {
  name: string;
  sector?: string;
  country?: string;
  description?: string;
}

/** TODO: Migrate to import from @esg-platform/shared-types when backend has workspace link */

export interface IClientRepository {
  create(data: ClientCreateInput, createdBy?: string): Promise<Client>;
  findById(id: string): Promise<Client | null>;
  findAll(): Promise<Client[]>;
}
