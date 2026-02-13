/**
 * Asset / Location - Physical location or asset being assessed
 */
export interface Asset {
  id: string;
  /** Human-readable address */
  address?: string;
  lat?: number;
  lon?: number;
  /** Type of asset: building, facility, infrastructure, etc. */
  type?: string;
  /** Optional monetary value (e.g. exposure) */
  value?: number;
  name?: string;
  /** Reference to parent client (when asset is client-level) */
  clientId?: string;
  /** Reference to operation (when asset is operation-level, DNSH model) */
  operationId?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface AssetCreateInput {
  address?: string;
  lat?: number;
  lon?: number;
  type: string;
  value?: number;
  name?: string;
}
