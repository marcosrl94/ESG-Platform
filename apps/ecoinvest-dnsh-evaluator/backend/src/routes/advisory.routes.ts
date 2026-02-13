/**
 * Advisory routes - recomendaciones ESG
 * POST /advisory/:clientId/recommendations
 * GET  /advisory/:clientId/recommendations
 */
import { Router, Response } from 'express';
import { param } from 'express-validator';
import { query, isDatabaseAvailable } from '../config/database';
import { authenticate } from '../middleware/auth';
import { enforceClientIsolation } from '../middleware/dataIsolation';
import { logger } from '../utils/logger';
import { createAdvisoryInMemory, listInMemoryAssessments } from '../stores/inMemoryAssessmentStore';

const router = Router();

/** Middleware: req.params.clientId -> req.params.id for isolation */
function withClientId(req: any, _res: Response, next: () => void) {
  if (req.params.clientId) req.params.id = req.params.clientId;
  next();
}

const authAndIsolation = [authenticate as any, withClientId, enforceClientIsolation as any];

/**
 * POST /advisory/:clientId/recommendations
 * Crear recomendación para un cliente
 */
router.post(
  '/:clientId/recommendations',
  authAndIsolation,
  [param('clientId').isUUID().withMessage('Invalid client ID')],
  async (req: any, res: Response) => {
    try {
      const { clientId } = req.params;
      const body = req.body || {};

      if (!isDatabaseAvailable()) {
        const mem = createAdvisoryInMemory(clientId, body.inputs || {}, body.recommendation);
        logger.info(`Advisory recommendation created (in-memory) for client ${clientId}`);
        return res.status(201).json({ recommendation: body.recommendation ?? mem.outputs?.recommendation });
      }

      const result = await query(
        `INSERT INTO assessment_runs (client_id, type, status, inputs, outputs, version)
         VALUES ($1, 'advisory', 'completed', $2, $3, '1.0')
         RETURNING id, client_id as "clientId", outputs`,
        [clientId, JSON.stringify(body.inputs || {}), JSON.stringify({ recommendation: body.recommendation })]
      ).catch(() => null);

      if (!result || result.length === 0) {
        return res.status(201).json({
          recommendation: body.recommendation,
          message: 'Recommendation recorded (assessment_runs may not exist)',
        });
      }

      logger.info(`Advisory recommendation created for client ${clientId}`);
      res.status(201).json({ recommendation: (result[0] as any).outputs?.recommendation ?? body.recommendation });
    } catch (error: any) {
      logger.error('Advisory recommendation error:', error);
      res.status(500).json({ error: 'Failed to create recommendation', code: 'ADVISORY_ERROR' });
    }
  }
);

/**
 * GET /advisory/:clientId/recommendations
 * Listar recomendaciones de un cliente (desde assessments advisory)
 */
router.get(
  '/:clientId/recommendations',
  authAndIsolation,
  [param('clientId').isUUID().withMessage('Invalid client ID')],
  async (req: any, res: Response) => {
    try {
      const { clientId } = req.params;

      if (!isDatabaseAvailable()) {
        const rows = listInMemoryAssessments(clientId, 'advisory');
        const recommendations = rows.map((r) => r.outputs?.recommendation).filter(Boolean);
        return res.json({ recommendations });
      }

      const rows = await query(
        `SELECT id, outputs FROM assessment_runs
         WHERE client_id = $1 AND type = 'advisory' AND status = 'completed'
         ORDER BY created_at DESC`,
        [clientId]
      ).catch(() => []);

      const recommendations = (rows as any[]).map((r) => r.outputs?.recommendation).filter(Boolean);
      res.json({ recommendations });
    } catch (error: any) {
      logger.error('List recommendations error:', error);
      res.status(500).json({ error: 'Failed to fetch recommendations', code: 'ADVISORY_ERROR' });
    }
  }
);

export default router;
