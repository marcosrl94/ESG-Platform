import express from 'express';
import { suggestMaterialityScore } from '../services/gemini.service.js';

const router = express.Router();

/**
 * POST /api/analysis/materiality
 * Sugiere puntuación de materialidad para un tema y sector
 */
router.post('/materiality', async (req, res) => {
  try {
    const { topic, sector } = req.body;

    if (!topic || !sector) {
      return res.status(400).json({
        error: 'Se requieren topic y sector'
      });
    }

    const score = await suggestMaterialityScore(topic, sector);

    res.json({
      topic,
      sector,
      ...score,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Error calculando materialidad:', error);
    res.status(500).json({
      error: 'Error interno del servidor',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

export default router;
