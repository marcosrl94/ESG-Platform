import { Queue, Worker, QueueEvents } from 'bullmq';
import { getRedisClient } from './redis.js';
import { processDocumentAnalysis } from '../workers/document.worker.js';
import { processSPOGeneration } from '../workers/spo.worker.js';
import { processComplianceAnalysis } from '../workers/compliance.worker.js';

let documentQueue: Queue;
let spoQueue: Queue;
let complianceQueue: Queue;
let documentWorker: Worker;
let spoWorker: Worker;
let complianceWorker: Worker;
let documentQueueEvents: QueueEvents;
let spoQueueEvents: QueueEvents;
let complianceQueueEvents: QueueEvents;

// Función para inicializar colas (llamar después de Redis)
export function createQueues() {
  const redisConnection = getRedisClient();

  // Definir colas
  documentQueue = new Queue('document-analysis', {
    connection: redisConnection,
    defaultJobOptions: {
      attempts: 3,
      backoff: {
        type: 'exponential',
        delay: 2000,
      },
      removeOnComplete: {
        age: 3600, // Mantener jobs completados por 1 hora
        count: 1000, // Mantener últimos 1000 jobs
      },
      removeOnFail: {
        age: 24 * 3600, // Mantener jobs fallidos por 24 horas
      },
    },
  });

  spoQueue = new Queue('spo-generation', {
    connection: redisConnection,
    defaultJobOptions: {
      attempts: 3,
      backoff: {
        type: 'exponential',
        delay: 5000,
      },
      removeOnComplete: {
        age: 3600,
        count: 1000,
      },
      removeOnFail: {
        age: 24 * 3600,
      },
    },
  });

  complianceQueue = new Queue('compliance-analysis', {
    connection: redisConnection,
    defaultJobOptions: {
      attempts: 3,
      backoff: {
        type: 'exponential',
        delay: 3000,
      },
      removeOnComplete: {
        age: 3600,
        count: 1000,
      },
      removeOnFail: {
        age: 24 * 3600,
      },
    },
  });

  // Workers
  documentWorker = new Worker(
    'document-analysis',
    async (job) => {
      console.log(`📄 Procesando análisis de documento: ${job.id}`);
      return await processDocumentAnalysis(job.data);
    },
    {
      connection: redisConnection,
      concurrency: 5, // Procesar hasta 5 documentos simultáneamente
    }
  );

  spoWorker = new Worker(
    'spo-generation',
    async (job) => {
      console.log(`📝 Generando SPO: ${job.id}`);
      return await processSPOGeneration(job.data);
    },
    {
      connection: redisConnection,
      concurrency: 3, // Procesar hasta 3 SPOs simultáneamente
    }
  );

  complianceWorker = new Worker(
    'compliance-analysis',
    async (job) => {
      console.log(`🔍 Procesando análisis de cumplimiento: ${job.id}`);
      return await processComplianceAnalysis(job.data);
    },
    {
      connection: redisConnection,
      concurrency: 5, // Procesar hasta 5 análisis simultáneamente
    }
  );

  // Event listeners para monitoreo
  documentWorker.on('completed', (job) => {
    console.log(`✅ Análisis de documento completado: ${job.id}`);
  });

  documentWorker.on('failed', (job, err) => {
    console.error(`❌ Análisis de documento fallido: ${job?.id}`, err);
  });

  spoWorker.on('completed', (job) => {
    console.log(`✅ Generación de SPO completada: ${job.id}`);
  });

  spoWorker.on('failed', (job, err) => {
    console.error(`❌ Generación de SPO fallida: ${job?.id}`, err);
  });

  complianceWorker.on('completed', (job) => {
    console.log(`✅ Análisis de cumplimiento completado: ${job.id}`);
  });

  complianceWorker.on('failed', (job, err) => {
    console.error(`❌ Análisis de cumplimiento fallido: ${job?.id}`, err);
  });

  // Queue Events para WebSocket updates
  documentQueueEvents = new QueueEvents('document-analysis', {
    connection: redisConnection,
  });

  spoQueueEvents = new QueueEvents('spo-generation', {
    connection: redisConnection,
  });

  complianceQueueEvents = new QueueEvents('compliance-analysis', {
    connection: redisConnection,
  });
}

// Getters para exportar las colas
export function getDocumentQueue(): Queue {
  if (!documentQueue) {
    throw new Error('Colas no inicializadas. Llama a createQueues() primero.');
  }
  return documentQueue;
}

export function getSPOQueue(): Queue {
  if (!spoQueue) {
    throw new Error('Colas no inicializadas. Llama a createQueues() primero.');
  }
  return spoQueue;
}

export function getDocumentQueueEvents(): QueueEvents | null {
  return documentQueueEvents || null;
}

export function getSPOQueueEvents(): QueueEvents | null {
  return spoQueueEvents || null;
}

export function getComplianceQueue(): Queue {
  if (!complianceQueue) {
    throw new Error('Colas no inicializadas. Llama a createQueues() primero.');
  }
  return complianceQueue;
}

export function getComplianceQueueEvents(): QueueEvents | null {
  return complianceQueueEvents || null;
}

let queuesInitialized = false;

export function areQueuesAvailable(): boolean {
  return queuesInitialized && documentQueue !== undefined;
}

export async function initializeQueue(): Promise<void> {
  console.log('🔄 Inicializando sistema de colas...');
  try {
    createQueues();
    queuesInitialized = true;
    console.log('✅ Sistema de colas inicializado');
  } catch (error) {
    queuesInitialized = false;
    throw error;
  }
}

export async function closeQueues(): Promise<void> {
  if (documentWorker) await documentWorker.close();
  if (spoWorker) await spoWorker.close();
  if (complianceWorker) await complianceWorker.close();
  if (documentQueue) await documentQueue.close();
  if (spoQueue) await spoQueue.close();
  if (complianceQueue) await complianceQueue.close();
  if (documentQueueEvents) await documentQueueEvents.close();
  if (spoQueueEvents) await spoQueueEvents.close();
  if (complianceQueueEvents) await complianceQueueEvents.close();
}
