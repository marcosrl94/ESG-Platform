import type { IOperationRepository } from './operationRepository.interface';
import type { Operation, AssetData, RiskAnalysisResult } from '../../domain/types';

/**
 * Stub for Supabase-backed Operation Repository.
 *
 * Setup steps when connecting to Supabase:
 * 1. npm install @supabase/supabase-js
 * 2. Create tables (see MIGRATION_SQL below)
 * 3. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env
 * 4. Replace this stub with real implementation
 *
 * Suggested tables:
 *
 * CREATE TABLE operations (
 *   id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 *   contract_id TEXT NOT NULL,
 *   client_name TEXT NOT NULL,
 *   asset_name TEXT NOT NULL,
 *   sector TEXT NOT NULL,
 *   location TEXT NOT NULL,
 *   amount DECIMAL NOT NULL,
 *   status TEXT NOT NULL,
 *   last_updated TIMESTAMPTZ NOT NULL,
 *   data JSONB NOT NULL,
 *   analysis JSONB
 * );
 *
 * CREATE INDEX idx_operations_status ON operations(status);
 * CREATE INDEX idx_operations_client_amount ON operations(client_name, amount) WHERE status = 'Pending';
 */
export class SupabaseOperationRepository implements IOperationRepository {
  // TODO: inject Supabase client
  // constructor(private supabase: SupabaseClient) {}

  async getAll(): Promise<Operation[]> {
    throw new Error('SupabaseOperationRepository not implemented. Use MockOperationRepository.');
  }

  async getById(_id: string): Promise<Operation | null> {
    throw new Error('SupabaseOperationRepository not implemented. Use MockOperationRepository.');
  }

  async create(_data: AssetData, _analysis: RiskAnalysisResult): Promise<Operation> {
    throw new Error('SupabaseOperationRepository not implemented. Use MockOperationRepository.');
  }

  async update(_id: string, _data: AssetData, _analysis: RiskAnalysisResult): Promise<Operation> {
    throw new Error('SupabaseOperationRepository not implemented. Use MockOperationRepository.');
  }

  async findMatchingPending(_data: AssetData): Promise<Operation | null> {
    throw new Error('SupabaseOperationRepository not implemented. Use MockOperationRepository.');
  }
}
