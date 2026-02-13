-- Climate Risk AI Engine - Initial Schema for Supabase
-- Run this when connecting to Supabase (Fase 2)

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Operations table (main entity)
CREATE TABLE operations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  contract_id TEXT NOT NULL,
  client_name TEXT NOT NULL,
  asset_name TEXT NOT NULL,
  sector TEXT NOT NULL,
  location TEXT NOT NULL,
  amount DECIMAL(12, 2) NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('Pending', 'In Progress', 'Evaluated', 'Approved', 'Denied')),
  last_updated TIMESTAMPTZ NOT NULL DEFAULT now(),
  data JSONB NOT NULL,
  analysis JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_operations_status ON operations(status);
CREATE INDEX idx_operations_client_amount ON operations(client_name, amount) WHERE status = 'Pending';
CREATE INDEX idx_operations_last_updated ON operations(last_updated DESC);

-- Analysis versions (audit trail)
CREATE TABLE analysis_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  operation_id UUID NOT NULL REFERENCES operations(id) ON DELETE CASCADE,
  version INTEGER NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  asset_data JSONB NOT NULL,
  analysis JSONB NOT NULL,
  change_reason TEXT
);

CREATE INDEX idx_analysis_versions_operation ON analysis_versions(operation_id);
CREATE UNIQUE INDEX idx_analysis_versions_op_version ON analysis_versions(operation_id, version);
