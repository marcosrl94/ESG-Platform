import express from 'express';
import { dataRepository } from '../data/repository.js';

const router = express.Router();

/**
 * GET /api/companies
 * Lista todas las compañías con filtros opcionales
 */
router.get('/', (req, res) => {
  try {
    const { search, sector, riskLevel, esgRating, tags } = req.query;

    let companies;

    if (search) {
      companies = dataRepository.searchCompanies(search as string);
    } else if (sector || riskLevel || esgRating || tags) {
      companies = dataRepository.filterCompanies({
        sector: sector as string,
        riskLevel: riskLevel as string,
        esgRating: esgRating as string,
        tags: tags ? (tags as string).split(',') : undefined
      });
    } else {
      companies = dataRepository.getAllCompanies();
    }

    res.json({
      count: companies.length,
      items: companies
    });
  } catch (error) {
    console.error('Error obteniendo compañías:', error);
    res.status(500).json({
      error: 'Error interno del servidor',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

/**
 * GET /api/companies/:id
 * Obtiene una compañía por ID
 */
router.get('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const company = dataRepository.getCompanyById(id);

    if (!company) {
      return res.status(404).json({ error: 'Compañía no encontrada' });
    }

    res.json(company);
  } catch (error) {
    console.error('Error obteniendo compañía:', error);
    res.status(500).json({
      error: 'Error interno del servidor',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

/**
 * POST /api/companies
 * Crea una nueva compañía
 */
router.post('/', (req, res) => {
  try {
    const company = dataRepository.addCompany(req.body);
    res.status(201).json(company);
  } catch (error) {
    console.error('Error creando compañía:', error);
    res.status(500).json({
      error: 'Error interno del servidor',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

/**
 * PUT /api/companies/:id
 * Actualiza una compañía
 */
router.put('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const updated = dataRepository.updateCompany(id, req.body);

    if (!updated) {
      return res.status(404).json({ error: 'Compañía no encontrada' });
    }

    res.json(updated);
  } catch (error) {
    console.error('Error actualizando compañía:', error);
    res.status(500).json({
      error: 'Error interno del servidor',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

/**
 * GET /api/companies/:id/deals
 * Obtiene todos los deals de una compañía
 */
router.get('/:id/deals', (req, res) => {
  try {
    const { id } = req.params;
    const deals = dataRepository.getDealsByCompany(id);

    res.json({
      count: deals.length,
      items: deals
    });
  } catch (error) {
    console.error('Error obteniendo deals de compañía:', error);
    res.status(500).json({
      error: 'Error interno del servidor',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

export default router;
