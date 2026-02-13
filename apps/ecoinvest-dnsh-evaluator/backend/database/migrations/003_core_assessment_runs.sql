-- ============================================
-- Migration 003: Core Assessment Runs & Client Assets
-- For ESG Platform Core API (onboarding, physical-risk, dnsh, advisory)
-- ============================================

-- Assessment runs: generic record for any assessment type
CREATE TABLE IF NOT EXISTS assessment_runs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL,  -- 'onboarding' | 'physicalRisk' | 'dnsh' | 'advisory'
    status VARCHAR(50) DEFAULT 'pending',  -- pending, running, completed, failed, cancelled
    version VARCHAR(50),
    inputs JSONB DEFAULT '{}',
    outputs JSONB DEFAULT '{}',
    error_message TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_assessment_runs_client ON assessment_runs(client_id);
CREATE INDEX IF NOT EXISTS idx_assessment_runs_type ON assessment_runs(type);
CREATE INDEX IF NOT EXISTS idx_assessment_runs_status ON assessment_runs(status);
CREATE INDEX IF NOT EXISTS idx_assessment_runs_created ON assessment_runs(created_at DESC);

-- Client-level assets/locations (Core model - separate from operation-level assets)
CREATE TABLE IF NOT EXISTS client_assets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
    name VARCHAR(255),
    address TEXT,
    lat DECIMAL(10, 8),
    lng DECIMAL(11, 8),
    asset_type VARCHAR(100) NOT NULL,
    value DECIMAL(15, 2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_client_assets_client ON client_assets(client_id);
