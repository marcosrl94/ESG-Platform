import { create } from 'zustand';
import type { Client } from '../domain/types';
import { MOCK_CLIENTS } from '../data/mock/mockClients';

interface ClientsState {
  clients: Client[];
  isLoading: boolean;

  setClients: (clients: Client[] | ((prev: Client[]) => Client[])) => void;
  addClient: (client: Client) => void;
}

export const useClientsStore = create<ClientsState>((set, get) => ({
  clients: MOCK_CLIENTS,
  isLoading: false,

  setClients: (clients) =>
    set({
      clients: typeof clients === 'function' ? clients(get().clients) : clients,
    }),

  addClient: (client) =>
    set({
      clients: [...get().clients, client],
    }),
}));
