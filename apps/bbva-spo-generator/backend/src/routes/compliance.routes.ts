import express from 'express';
import { getComplianceQueue, areQueuesAvailable } from '../config/queue.js';
import { v4 as uuidv4 } from 'uuid';
import { ComplianceAnalysisJobData } from '../workers/compliance.worker.js';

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
const complianceStore = new Map<string, any>();

/**
 * POST /api/compliance/analyze
 * Inicia un análisis de cumplimiento contra principios LMA, SLLP, Green/Social Loan
 */
router.post('/analyze', async (req, res) => {
  try {
    if (!checkRedisAvailable(res)) return;

    const {
      company,
      deal,
      kpis,
      documents
    } = req.body;

    // Validación básica
    if (!company || !deal || !kpis) {
      return res.status(400).json({
        error: 'Datos incompletos. Se requieren company, deal y kpis.'
      });
    }

    const analysisId = uuidv4();

    // Crear job en la cola
    const jobData: ComplianceAnalysisJobData = {
      analysisId,
      company,
      deal,
      kpis,
      documents: documents || [],
      userId: req.headers['x-user-id'] as string || undefined
    };

    const complianceQueue = getComplianceQueue();
    const job = await complianceQueue.add('analyze-compliance', jobData, {
      jobId: analysisId,
      priority: 1,
    });

    // Guardar estado inicial
    complianceStore.set(analysisId, {
      id: analysisId,
      status: 'queued',
      jobId: job.id,
      createdAt: new Date().toISOString(),
      ...jobData
    });

    res.status(202).json({
      analysisId,
      jobId: job.id,
      status: 'queued',
      message: 'Análisis de cumplimiento iniciado. Usa WebSocket o polling para obtener el estado.'
    });

  } catch (error) {
    console.error('Error iniciando análisis de cumplimiento:', error);
    res.status(500).json({
      error: 'Error interno del servidor',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

/**
 * GET /api/compliance/:id
 * Obtiene el resultado del análisis de cumplimiento
 */
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const analysis = complianceStore.get(id);

    if (!analysis) {
      return res.status(404).json({ error: 'Análisis no encontrado' });
    }

    // Obtener estado del job desde la cola
    const complianceQueue = getComplianceQueue();
    const job = await complianceQueue.getJob(id);
    
    if (job) {
      const state = await job.getState();
      const progress = job.progress;
      
      return res.json({
        ...analysis,
        status: state,
        progress: typeof progress === 'number' ? progress : 0,
        result: job.returnvalue || null,
        failedReason: job.failedReason || null
      });
    }

    res.json(analysis);

  } catch (error) {
    console.error('Error obteniendo análisis:', error);
    res.status(500).json({
      error: 'Error interno del servidor',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

export default router;
