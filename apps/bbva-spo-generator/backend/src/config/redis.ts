import Redis from 'ioredis';
import { initializeQueue, areQueuesAvailable } from './queue.js';

let redisClient: Redis | null = null;
let onReadyCallback: (() => void) | null = null;

export function setRedisReadyCallback(callback: () => void) {
  onReadyCallback = callback;
}

export async function initializeRedis(): Promise<void> {
  const redisHost = process.env.REDIS_HOST || 'localhost';
  const redisPort = parseInt(process.env.REDIS_PORT || '6379');
  const redisPassword = process.env.REDIS_PASSWORD || undefined;

  redisClient = new Redis({
    host: redisHost,
    port: redisPort,
    password: redisPassword,
    retryStrategy: (times) => {
      const delay = Math.min(times * 50, 2000);
      return delay;
    },
    // BullMQ requiere que maxRetriesPerRequest sea null
    maxRetriesPerRequest: null,
  });

  redisClient.on('connect', () => {
    console.log('🔌 Conectando a Redis...');
  });

  redisClient.on('ready', async () => {
    console.log('✅ Redis listo');
    // Inicializar colas automáticamente cuando Redis esté listo
    if (!areQueuesAvailable()) {
      try {
        console.log('🔄 Inicializando sistema de colas después de conexión Redis...');
        await initializeQueue();
        console.log('✅ Sistema de colas inicializado correctamente');
      } catch (error) {
        console.error('❌ Error al inicializar colas después de conexión Redis:', error);
        if (error instanceof Error) {
          console.error('   Detalles:', error.message);
        }
      }
    } else {
      console.log('ℹ️  Las colas ya están inicializadas');
    }
    // Ejecutar callback si existe
    if (onReadyCallback) {
      onReadyCallback();
    }
  });

  redisClient.on('error', (err) => {
    console.error('❌ Error de Redis:', err);
  });

  // Test connection con timeout más largo y reintentos
  let connected = false;
  for (let attempt = 0; attempt < 10; attempt++) {
    try {
      await Promise.race([
        redisClient.ping(),
        new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Redis connection timeout')), 2000)
        )
      ]);
      connected = true;
      break;
    } catch (error) {
      if (attempt < 9) {
        // Esperar un poco antes de reintentar
        await new Promise(resolve => setTimeout(resolve, 1000));
        continue;
      }
      // En el último intento, no lanzar error - dejar que se conecte en background
      console.warn(`⚠️  Redis no disponible aún (intento ${attempt + 1}/10). El servidor continuará y se conectará cuando Redis esté disponible.`);
      // No lanzar error, permitir que el servidor inicie y Redis se conecte después
      return;
    }
  }
  
  if (!connected) {
    console.warn('⚠️  Redis no disponible al inicio. El servidor continuará y se conectará cuando Redis esté disponible.');
  }
}

export function getRedisClient(): Redis {
  if (!redisClient) {
    throw new Error('Redis no está inicializado. Llama a initializeRedis() primero.');
  }
  return redisClient;
}

export async function closeRedis(): Promise<void> {
  if (redisClient) {
    await redisClient.quit();
    redisClient = null;
  }
}
