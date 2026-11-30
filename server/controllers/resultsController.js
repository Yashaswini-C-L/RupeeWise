import { saveSimulationRun } from '../services/firestoreService.js';

export async function createResult(req, res, next) {
  try {
    const body = req.body || {};

    if (!body.persona || body.finalWallet === undefined || body.projectedOneYearNet === undefined) {
      return res.status(400).json({
        error: 'Missing required fields: persona, finalWallet, and projectedOneYearNet are required.',
      });
    }

    const saved = await saveSimulationRun(body);
    return res.status(201).json(saved);
  } catch (error) {
    return next(error);
  }
}
