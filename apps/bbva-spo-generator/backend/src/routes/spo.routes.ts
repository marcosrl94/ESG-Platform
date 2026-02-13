import express from 'express';
import { getSPOQueue, areQueuesAvailable } from '../config/queue.js';
import { v4 as uuidv4 } from 'uuid';
import { SPOGenerationJobData } from '../workers/spo.worker.js';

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

// Almacenamiento en memoria (temporal, será reemplazado por base de datos)
const spoStore = new Map<string, any>();

/**
 * POST /api/spo/generate
 * Inicia la generación de un SPO
 */
router.post('/generate', async (req, res) => {
  try {
    if (!checkRedisAvailable(res)) return;

    const {
      company,
      deal,
      kpis,
      analysisResults,
      documents,
      generateDeepAnalysis = false
    } = req.body;

    // Validación básica
    if (!company || !deal || !kpis) {
      return res.status(400).json({
        error: 'Datos incompletos. Se requieren company, deal y kpis.'
      });
    }

    const spoId = uuidv4();

    // Crear job en la cola
    const jobData: SPOGenerationJobData = {
      spoId,
      company,
      deal,
      kpis,
      analysisResults: analysisResults || [],
      documents: documents || [],
      generateDeepAnalysis,
      userId: req.headers['x-user-id'] as string || undefined
    };

    const spoQueue = getSPOQueue();
    const job = await spoQueue.add('generate-spo', jobData, {
      jobId: spoId,
      priority: 1,
    });

    // Guardar estado inicial
    spoStore.set(spoId, {
      id: spoId,
      status: 'queued',
      jobId: job.id,
      createdAt: new Date().toISOString(),
      ...jobData
    });

    res.status(202).json({
      spoId,
      jobId: job.id,
      status: 'queued',
      message: 'Generación de SPO iniciada. Usa WebSocket o polling para obtener el estado.'
    });

  } catch (error) {
    console.error('Error iniciando generación de SPO:', error);
    res.status(500).json({
      error: 'Error interno del servidor',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

/**
 * GET /api/spo/:id
 * Obtiene el estado y resultado de un SPO
 */
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const spo = spoStore.get(id);

    if (!spo) {
      return res.status(404).json({ error: 'SPO no encontrado' });
    }

    // Obtener estado del job desde la cola (si Redis está disponible)
    if (!areQueuesAvailable()) {
      return res.json(spo);
    }

    const spoQueue = getSPOQueue();
    const job = await spoQueue.getJob(id);
    
    if (job) {
      const state = await job.getState();
      const progress = job.progress;
      
      return res.json({
        ...spo,
        status: state,
        progress: typeof progress === 'number' ? progress : 0,
        result: job.returnvalue || null,
        failedReason: job.failedReason || null
      });
    }

    res.json(spo);

  } catch (error) {
    console.error('Error obteniendo SPO:', error);
    res.status(500).json({
      error: 'Error interno del servidor',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

/**
 * GET /api/spo
 * Lista todos los SPOs
 */
router.get('/', async (req, res) => {
  try {
    const spos = Array.from(spoStore.values());
    
    // Obtener estados actualizados de los jobs (si Redis está disponible)
    if (!areQueuesAvailable()) {
      return res.json({
        count: spos.length,
        items: spos,
        warning: 'Redis no disponible. Estados pueden estar desactualizados.'
      });
    }

    const spoQueue = getSPOQueue();
    const sposWithStatus = await Promise.all(
      spos.map(async (spo) => {
        const job = await spoQueue.getJob(spo.id);
        if (job) {
          const state = await job.getState();
          const progress = job.progress;
          return {
            ...spo,
            status: state,
            progress: typeof progress === 'number' ? progress : 0
          };
        }
        return spo;
      })
    );

    res.json({
      count: sposWithStatus.length,
      items: sposWithStatus
    });

  } catch (error) {
    console.error('Error listando SPOs:', error);
    res.status(500).json({
      error: 'Error interno del servidor',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

/**
 * DELETE /api/spo/:id
 * Elimina un SPO
 */
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Eliminar job de la cola si existe
    const spoQueue = getSPOQueue();
    const job = await spoQueue.getJob(id);
    if (job) {
      await job.remove();
    }

    // Eliminar del almacenamiento
    const deleted = spoStore.delete(id);

    if (!deleted) {
      return res.status(404).json({ error: 'SPO no encontrado' });
    }

    res.json({ message: 'SPO eliminado correctamente' });

  } catch (error) {
    console.error('Error eliminando SPO:', error);
    res.status(500).json({
      error: 'Error interno del servidor',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

export default router;
