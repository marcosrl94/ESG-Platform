import express from 'express';
import { getDocumentQueue, areQueuesAvailable } from '../config/queue.js';
import { v4 as uuidv4 } from 'uuid';
import { DocumentAnalysisJobData } from '../workers/document.worker.js';

const router = express.Router();

// Helper para verificar Redis
function checkRedisAvailable(res: express.Response): boolean {
  if (!areQueuesAvailable()) {
    res.status(503).json({
      error: 'Servicio no disponible',
      message: 'Redis no está disponible. Las colas requieren Redis para funcionar.',
      instructions: 'Instala Redis: brew install redis && brew services start redis'
    });
    return false;
  }
  return true;
}

// Almacenamiento en memoria (temporal)
const documentStore = new Map<string, any>();

/**
 * POST /api/documents/analyze
 * Inicia el análisis de un documento
 */
router.post('/analyze', async (req, res) => {
  try {
    if (!checkRedisAvailable(res)) return;

    const { documentText, productType, documentName, documentType } = req.body;

    // Validación
    if (!documentText || !productType) {
      return res.status(400).json({
        error: 'Se requieren documentText y productType'
      });
    }

    const documentId = uuidv4();

    // Crear job en la cola
    const jobData: DocumentAnalysisJobData = {
      documentId,
      documentText,
      productType,
      userId: req.headers['x-user-id'] as string || undefined
    };

    const documentQueue = getDocumentQueue();
    const job = await documentQueue.add('analyze-document', jobData, {
      jobId: documentId,
      priority: 1,
    });

    // Guardar estado inicial
    documentStore.set(documentId, {
      id: documentId,
      name: documentName || 'Documento sin nombre',
      type: documentType || 'Other',
      status: 'queued',
      jobId: job.id,
      createdAt: new Date().toISOString(),
      productType
    });

    res.status(202).json({
      documentId,
      jobId: job.id,
      status: 'queued',
      message: 'Análisis de documento iniciado. Usa WebSocket o polling para obtener el estado.'
    });

  } catch (error) {
    console.error('Error iniciando análisis de documento:', error);
    res.status(500).json({
      error: 'Error interno del servidor',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

/**
 * GET /api/documents/:id
 * Obtiene el estado y resultado del análisis de un documento
 */
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const document = documentStore.get(id);

    if (!document) {
      return res.status(404).json({ error: 'Documento no encontrado' });
    }

    // Obtener estado del job desde la cola
    const documentQueue = getDocumentQueue();
    const job = await documentQueue.getJob(id);
    
    if (job) {
      const state = await job.getState();
      const progress = job.progress;
      
      return res.json({
        ...document,
        status: state,
        progress: typeof progress === 'number' ? progress : 0,
        result: job.returnvalue || null,
        failedReason: job.failedReason || null
      });
    }

    res.json(document);

  } catch (error) {
    console.error('Error obteniendo documento:', error);
    res.status(500).json({
      error: 'Error interno del servidor',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

/**
 * GET /api/documents
 * Lista todos los documentos analizados
 */
router.get('/', async (req, res) => {
  try {
    const documents = Array.from(documentStore.values());
    
    // Obtener estados actualizados de los jobs
    const documentQueue = getDocumentQueue();
    const documentsWithStatus = await Promise.all(
      documents.map(async (doc) => {
        const job = await documentQueue.getJob(doc.id);
        if (job) {
          const state = await job.getState();
          const progress = job.progress;
          return {
            ...doc,
            status: state,
            progress: typeof progress === 'number' ? progress : 0
          };
        }
        return doc;
      })
    );

    res.json({
      count: documentsWithStatus.length,
      items: documentsWithStatus
    });

  } catch (error) {
    console.error('Error listando documentos:', error);
    res.status(500).json({
      error: 'Error interno del servidor',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

export default router;
