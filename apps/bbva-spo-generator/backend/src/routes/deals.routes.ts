import express from 'express';
import { dataRepository } from '../data/repository.js';

const router = express.Router();

/**
 * GET /api/deals
 * Lista todos los deals con filtros opcionales
 */
router.get('/', (req, res) => {
  try {
    const { search, segment, productType, dealStatus, minAmount, maxAmount, companyId } = req.query;

    let deals;

    if (companyId) {
      deals = dataRepository.getDealsByCompany(companyId as string);
    } else if (search) {
      deals = dataRepository.searchDeals(search as string);
    } else if (segment || productType || dealStatus || minAmount || maxAmount) {
      deals = dataRepository.filterDeals({
        segment: segment as string,
        productType: productType as string,
        dealStatus: dealStatus as string,
        minAmount: minAmount ? Number(minAmount) : undefined,
        maxAmount: maxAmount ? Number(maxAmount) : undefined
      });
    } else {
      deals = dataRepository.getAllDeals();
    }

    res.json({
      count: deals.length,
      items: deals
    });
  } catch (error) {
    console.error('Error obteniendo deals:', error);
    res.status(500).json({
      error: 'Error interno del servidor',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

/**
 * GET /api/deals/:id
 * Obtiene un deal por ID
 */
router.get('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const deal = dataRepository.getDealById(id);

    if (!deal) {
      return res.status(404).json({ error: 'Deal no encontrado' });
    }

    // Enriquecer con información de la compañía
    const company = deal.companyId ? dataRepository.getCompanyById(deal.companyId) : null;

    res.json({
      ...deal,
      company
    });
  } catch (error) {
    console.error('Error obteniendo deal:', error);
    res.status(500).json({
      error: 'Error interno del servidor',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

/**
 * POST /api/deals
 * Crea un nuevo deal
 */
router.post('/', (req, res) => {
  try {
    const deal = dataRepository.addDeal(req.body);
    res.status(201).json(deal);
  } catch (error) {
    console.error('Error creando deal:', error);
    res.status(500).json({
      error: 'Error interno del servidor',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

/**
 * PUT /api/deals/:id
 * Actualiza un deal
 */
router.put('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const updated = dataRepository.updateDeal(id, req.body);

    if (!updated) {
      return res.status(404).json({ error: 'Deal no encontrado' });
    }

    res.json(updated);
  } catch (error) {
    console.error('Error actualizando deal:', error);
    res.status(500).json({
      error: 'Error interno del servidor',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

/**
 * GET /api/deals/stats/summary
 * Obtiene estadísticas de deals
 */
router.get('/stats/summary', (req, res) => {
  try {
    const stats = dataRepository.getStatistics();
    res.json(stats);
  } catch (error) {
    console.error('Error obteniendo estadísticas:', error);
    res.status(500).json({
      error: 'Error interno del servidor',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

export default router;
