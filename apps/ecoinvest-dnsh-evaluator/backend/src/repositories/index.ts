/**
 * Repository factory - usa persistencia real o mock según disponibilidad de DB
 */
import { isDatabaseAvailable } from '../config/database';
import { PgClientRepository } from './pgClientRepository';
import { InMemoryClientRepository } from './inMemoryClientRepository';
import type { IClientRepository } from './clientRepository.interface';

let pgInstance: PgClientRepository | null = null;
let memoryInstance: InMemoryClientRepository | null = null;

export function getClientRepository(): IClientRepository {
  if (isDatabaseAvailable()) {
    if (!pgInstance) pgInstance = new PgClientRepository();
    return pgInstance;
  }
  if (!memoryInstance) memoryInstance = new InMemoryClientRepository();
  return memoryInstance;
}

export * from './clientRepository.interface';
