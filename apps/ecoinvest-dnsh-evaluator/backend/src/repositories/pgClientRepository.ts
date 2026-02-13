/**
 * PostgreSQL implementation of Client repository
 */
import { query } from '../config/database';
import type { IClientRepository, Client, ClientCreateInput } from './clientRepository.interface';
import { v4 as uuidv4 } from 'uuid';

function mapRow(row: Record<string, unknown>): Client {
  return {
    id: String(row.id),
    name: String(row.name),
    sector: row.sector != null ? String(row.sector) : undefined,
    country: row.country != null ? String(row.country) : undefined,
    description: row.description != null ? String(row.description) : undefined,
    createdAt: row.created_at != null ? String(row.created_at) : undefined,
    updatedAt: row.updated_at != null ? String(row.updated_at) : undefined,
  };
}

export class PgClientRepository implements IClientRepository {
  async create(data: ClientCreateInput, createdBy?: string): Promise<Client> {
    const id = uuidv4();
    const rows = await query(
      `INSERT INTO clients (id, name, country, sector, description, created_by)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, name, sector, country, description, created_at, updated_at`,
      [
        id,
        data.name,
        data.country ?? null,
        data.sector ?? null,
        data.description ?? null,
        createdBy ?? null,
      ]
    );
    if (rows.length === 0) throw new Error('Failed to create client');
    const row = rows[0] as Record<string, unknown>;
    return mapRow(row);
  }

  async findById(id: string): Promise<Client | null> {
    const rows = await query(
      `SELECT id, name, sector, country, description, created_at, updated_at
       FROM clients WHERE id = $1`,
      [id]
    );
    if (rows.length === 0) return null;
    return mapRow(rows[0] as Record<string, unknown>);
  }

  async findAll(): Promise<Client[]> {
    const rows = await query(
      `SELECT id, name, sector, country, description, created_at, updated_at
       FROM clients ORDER BY created_at DESC`
    );
    return rows.map((r) => mapRow(r as Record<string, unknown>));
  }
}
