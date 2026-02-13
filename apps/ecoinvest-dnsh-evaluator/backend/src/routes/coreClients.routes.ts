/**
 * Core API - POST /api/clients y GET /api/clients/:id
 * Usa repositorio: persistencia real (PG) si existe DB, sino mock in-memory
 */
import { Router, Response } from 'express';
import { body, validationResult, param } from 'express-validator';
import { getClientRepository } from '../repositories';
import { logger } from '../utils/logger';

const router = Router();

/**
 * GET /api/clients
 * Listar todos los clientes (core API, sin auth - para demo)
 */
router.get('/', async (_req: any, res: Response) => {
  try {
    const repo = getClientRepository();
    const clients = await repo.findAll();
    res.json({ clients });
  } catch (error: any) {
    logger.error('[Core] List clients error:', error);
    res.status(500).json({ error: 'Failed to fetch clients' });
  }
});

/**
 * POST /api/clients
 * Crear cliente
 */
router.post(
  '/',
  [body('name').trim().isLength({ min: 1 }).withMessage('Name is required')],
  async (req: any, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }
      const { name, sector, country, description } = req.body;
      const createdBy = req.userId || req.user?.id || req.user?.userId;

      const repo = getClientRepository();
      const client = await repo.create(
        { name, sector, country, description },
        createdBy
      );

      logger.info(`[Core] Client created: ${client.id}`);
      res.status(201).json({ client });
    } catch (error: any) {
      logger.error('[Core] Create client error:', error);
      res.status(500).json({ error: 'Failed to create client' });
    }
  }
);

/**
 * GET /api/clients/:id
 * Obtener cliente por ID
 */
router.get(
  '/:id',
  [param('id').isUUID().withMessage('Invalid client ID format')],
  async (req: any, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }
      const { id } = req.params;

      const repo = getClientRepository();
      const client = await repo.findById(id);

      if (!client) {
        return res.status(404).json({ error: 'Client not found' });
      }

      res.json({ client });
    } catch (error: any) {
      logger.error('[Core] Get client error:', error);
      res.status(500).json({ error: 'Failed to fetch client' });
    }
  }
);

export default router;
