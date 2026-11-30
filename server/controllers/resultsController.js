import { saveSimulationRun } from '../services/firestoreService.js';

export async function createResult(req, res, next) {
  try {
    const body = req.body || {};

    if (
      typeof body.persona !== 'string' ||
      !body.persona.trim() ||
      body.finalWallet === undefined ||
      body.projectedOneYearNet === undefined
    ) {
      return res.status(400).json({
        error: 'Missing required fields: persona, finalWallet, and projectedOneYearNet are required.',
      });
    }

    const finalWallet = Number(body.finalWallet);
    const projectedOneYearNet = Number(body.projectedOneYearNet);

    if (!Number.isFinite(finalWallet) || !Number.isFinite(projectedOneYearNet)) {
      return res.status(400).json({
        error: 'Invalid numeric fields: finalWallet and projectedOneYearNet must be finite numbers.',
      });
    }

    const saved = await saveSimulationRun(body);
    return res.status(201).json({
      success: true,
      ...saved,
    });
  } catch (error) {
    return next(error);
  }
}
