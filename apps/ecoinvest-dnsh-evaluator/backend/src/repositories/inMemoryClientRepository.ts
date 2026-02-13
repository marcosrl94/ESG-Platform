/**
 * In-memory implementation of Client repository
 * Usado cuando la base de datos no está disponible
 */
import type { IClientRepository, Client, ClientCreateInput } from './clientRepository.interface';
import { v4 as uuidv4 } from 'uuid';

export class InMemoryClientRepository implements IClientRepository {
  private store = new Map<string, Client>();

  async create(data: ClientCreateInput): Promise<Client> {
    const id = uuidv4();
    const now = new Date().toISOString();
    const client: Client = {
      id,
      name: data.name,
      sector: data.sector,
      country: data.country,
      description: data.description,
      createdAt: now,
      updatedAt: now,
    };
    this.store.set(id, client);
    return client;
  }

  async findById(id: string): Promise<Client | null> {
    return this.store.get(id) ?? null;
  }

  async findAll(): Promise<Client[]> {
    return Array.from(this.store.values());
  }
}
