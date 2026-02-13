import { io, Socket } from 'socket.io-client';

const WS_URL = import.meta.env.VITE_WS_URL || 'http://localhost:3001';

class WebSocketService {
  private socket: Socket | null = null;
  private listeners: Map<string, Set<Function>> = new Map();

  connect(): void {
    if (this.socket?.connected) {
      return;
    }

    this.socket = io(WS_URL, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5,
    });

    this.socket.on('connect', () => {
      console.log('✅ Conectado al backend vía WebSocket');
      this.emit('connected');
    });

    this.socket.on('disconnect', () => {
      console.log('❌ Desconectado del backend');
      this.emit('disconnected');
    });

    this.socket.on('connect_error', (error) => {
      console.error('Error de conexión WebSocket:', error);
      this.emit('error', error);
    });

    // Escuchar eventos del backend
    this.setupBackendListeners();
  }

  private setupBackendListeners(): void {
    if (!this.socket) return;

    // Document events
    this.socket.on('document:progress', (data: { jobId: string; progress: number }) => {
      this.emit('document:progress', data);
    });

    this.socket.on('document:completed', (data: { jobId: string; result: any }) => {
      this.emit('document:completed', data);
    });

    this.socket.on('document:failed', (data: { jobId: string; error: string }) => {
      this.emit('document:failed', data);
    });

    // SPO events
    this.socket.on('spo:progress', (data: { jobId: string; progress: number }) => {
      this.emit('spo:progress', data);
    });

    this.socket.on('spo:completed', (data: { jobId: string; result: any }) => {
      this.emit('spo:completed', data);
    });

    this.socket.on('spo:failed', (data: { jobId: string; error: string }) => {
      this.emit('spo:failed', data);
    });

    // Compliance events
    this.socket.on('compliance:progress', (data: { jobId: string; progress: number }) => {
      this.emit('compliance:progress', data);
    });

    this.socket.on('compliance:completed', (data: { jobId: string; result: any }) => {
      this.emit('compliance:completed', data);
    });

    this.socket.on('compliance:failed', (data: { jobId: string; error: string }) => {
      this.emit('compliance:failed', data);
    });
  }

  subscribeToJob(jobId: string): void {
    if (this.socket?.connected) {
      this.socket.emit('subscribe:job', jobId);
      console.log(`📡 Suscrito a job: ${jobId}`);
    }
  }

  on(event: string, callback: Function): void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(callback);
  }

  off(event: string, callback: Function): void {
    this.listeners.get(event)?.delete(callback);
  }

  private emit(event: string, data?: any): void {
    const callbacks = this.listeners.get(event);
    if (callbacks) {
      callbacks.forEach(callback => callback(data));
    }
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
    this.listeners.clear();
  }

  isConnected(): boolean {
    return this.socket?.connected || false;
  }
}

// Singleton instance
export const wsService = new WebSocketService();
