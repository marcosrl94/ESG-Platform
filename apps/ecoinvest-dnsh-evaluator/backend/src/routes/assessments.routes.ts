/**
 * Assessments Routes (Core API)
 * Generic AssessmentRun - supports onboarding, physicalRisk, dnsh, advisory
 */

import { Router, Response } from 'express';
import { body, validationResult, param } from 'express-validator';
import { query, isDatabaseAvailable } from '../config/database';
import { authenticate } from '../middleware/auth';
import { enforceClientIsolation } from '../middleware/dataIsolation';
import { logger } from '../utils/logger';
import { createInMemoryAssessment, listInMemoryAssessments } from '../stores/inMemoryAssessmentStore';

const router = Router();
const validTypes = ['onboarding', 'physicalRisk', 'dnsh', 'advisory'];

router.use(authenticate as any);

/** Middleware: ensure req.params.id exists for client isolation (POST uses body.clientId) */
async function ensureClientAccess(req: any, res: Response, next: () => void) {
  const clientId = req.body?.clientId || req.params?.clientId;
  if (!clientId) return next();
  req.params = req.params || {};
  req.params.id = clientId;
  req.params.clientId = clientId;
  return enforceClientIsolation(req, res, next);
}

/**
 * POST /assessments
 * Create a new assessment run
 */
router.post(
  '/',
  ensureClientAccess,
  [
    body('clientId').isUUID().withMessage('Invalid client ID'),
    body('type').isIn(validTypes).withMessage(`type must be one of: ${validTypes.join(', ')}`),
    body('inputs').optional().isObject(),
    body('version').optional().isString()
  ],
  async (req: any, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { clientId, type, inputs = {}, version } = req.body;

      if (!isDatabaseAvailable()) {
        const mem = createInMemoryAssessment(clientId, type, inputs, version);
        logger.info(`Assessment run created (in-memory): ${mem.id} (${type}) for client ${clientId}`);
        return res.status(201).json({
          assessment: {
            id: mem.id,
            clientId: mem.clientId,
            type: mem.type,
            status: mem.status,
            version: mem.version,
            inputs: mem.inputs,
            outputs: mem.outputs,
            createdAt: mem.createdAt,
          },
        });
      }

      const result = await query<{
        id: string;
        client_id: string;
        type: string;
        status: string;
        version: string | null;
        inputs: unknown;
        outputs: unknown;
        created_at: string;
      }>(
        `INSERT INTO assessment_runs (client_id, type, status, inputs, outputs, version)
         VALUES ($1, $2, 'pending', $3, '{}', $4)
         RETURNING id, client_id as "clientId", type, status, version, inputs, outputs, created_at as "createdAt"`,
        [clientId, type, JSON.stringify(inputs), version || null]
      );

      if (result.length === 0) {
        return res.status(500).json({ error: 'Failed to create assessment run' });
      }

      const row = result[0] as any;
      const assessment = {
        id: row.id,
        clientId: row.clientId ?? row.client_id,
        type: row.type,
        status: row.status,
        version: row.version,
        inputs: row.inputs,
        outputs: row.outputs,
        createdAt: row.createdAt ?? row.created_at,
      };

      logger.info(`Assessment run created: ${row.id} (${type}) for client ${clientId}`);
      res.status(201).json({ assessment });
    } catch (error: any) {
      logger.error('Create assessment error:', error);
      res.status(500).json({ error: 'Failed to create assessment run' });
    }
  }
);

/**
 * GET /assessments/:clientId
 * List assessments for a client (optional ?type= filter)
 */
router.get(
  '/:clientId',
  (req: any, _res, next) => {
    if (req.params.clientId) req.params.id = req.params.clientId;
    next();
  },
  enforceClientIsolation as any,
  [param('clientId').isUUID().withMessage('Invalid client ID')],
  async (req: any, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { clientId } = req.params;
      const typeFilter = req.query.type as string | undefined;

      if (!isDatabaseAvailable()) {
        const rows = listInMemoryAssessments(clientId, typeFilter);
        const assessments = rows.map((r) => ({
          id: r.id,
          clientId: r.clientId,
          type: r.type,
          status: r.status,
          version: r.version,
          inputs: r.inputs,
          outputs: r.outputs,
          errorMessage: r.errorMessage,
          createdAt: r.createdAt,
          updatedAt: r.updatedAt,
          completedAt: r.completedAt,
        }));
        return res.json({ assessments });
      }

      let sql = `SELECT id, client_id as "clientId", type, status, version, inputs, outputs, error_message as "errorMessage", created_at as "createdAt", updated_at as "updatedAt", completed_at as "completedAt"
                 FROM assessment_runs WHERE client_id = $1`;
      const params: (string | number)[] = [clientId];
      if (typeFilter && validTypes.includes(typeFilter)) {
        sql += ' AND type = $2';
        params.push(typeFilter);
      }
      sql += ' ORDER BY created_at DESC';

      const rows = await query(sql, params);

      const assessments = rows.map((r: any) => ({
        id: r.id,
        clientId: r.clientId,
        type: r.type,
        status: r.status,
        version: r.version,
        inputs: r.inputs,
        outputs: r.outputs,
        errorMessage: r.errorMessage,
        createdAt: r.createdAt,
        updatedAt: r.updatedAt,
        completedAt: r.completedAt,
      }));

      res.json({ assessments });
    } catch (error: any) {
      logger.error('List assessments error:', error);
      res.status(500).json({ error: 'Failed to fetch assessments' });
    }
  }
);

export default router;
