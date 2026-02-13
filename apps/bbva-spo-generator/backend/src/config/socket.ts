import { Server } from 'socket.io';
import { getDocumentQueueEvents, getSPOQueueEvents, getComplianceQueueEvents, areQueuesAvailable } from './queue.js';

export function setupSocketIO(io: Server) {
  io.on('connection', (socket) => {
    console.log(`🔌 Cliente conectado: ${socket.id}`);

    // Solo configurar eventos de cola si están disponibles
    try {
      const documentQueueEvents = getDocumentQueueEvents();
      const spoQueueEvents = getSPOQueueEvents();
      const complianceQueueEvents = getComplianceQueueEvents();
      
      if (!documentQueueEvents || !spoQueueEvents || !complianceQueueEvents) {
        console.log('⚠️  Colas no disponibles aún. Los eventos WebSocket de progreso se habilitarán cuando Redis esté conectado.');
        // Continuar sin los listeners de eventos de cola
      } else {

      // Escuchar eventos de progreso de análisis de documentos
      documentQueueEvents.on('progress', ({ jobId, data }) => {
        socket.emit('document:progress', { jobId, progress: data });
      });

      documentQueueEvents.on('completed', ({ jobId, returnvalue }) => {
        socket.emit('document:completed', { jobId, result: returnvalue });
      });

      documentQueueEvents.on('failed', ({ jobId, failedReason }) => {
        socket.emit('document:failed', { jobId, error: failedReason });
      });

      // Escuchar eventos de progreso de generación de SPO
      spoQueueEvents.on('progress', ({ jobId, data }) => {
        socket.emit('spo:progress', { jobId, progress: data });
      });

      spoQueueEvents.on('completed', ({ jobId, returnvalue }) => {
        socket.emit('spo:completed', { jobId, result: returnvalue });
      });

      spoQueueEvents.on('failed', ({ jobId, failedReason }) => {
        socket.emit('spo:failed', { jobId, error: failedReason });
      });

      // Escuchar eventos de análisis de cumplimiento
      complianceQueueEvents.on('progress', ({ jobId, data }) => {
        socket.emit('compliance:progress', { jobId, progress: data });
      });

      complianceQueueEvents.on('completed', ({ jobId, returnvalue }) => {
        socket.emit('compliance:completed', { jobId, result: returnvalue });
      });

        complianceQueueEvents.on('failed', ({ jobId, failedReason }) => {
          socket.emit('compliance:failed', { jobId, error: failedReason });
        });
      }
    } catch (error) {
      console.error('Error configurando eventos de cola:', error);
    }

    // Suscripción a updates de un job específico
    socket.on('subscribe:job', (jobId: string) => {
      socket.join(`job:${jobId}`);
      console.log(`📡 Cliente ${socket.id} suscrito a job: ${jobId}`);
    });

    socket.on('disconnect', () => {
      console.log(`🔌 Cliente desconectado: ${socket.id}`);
    });
  });

  console.log('✅ Socket.IO configurado');
}
