import { getAggregatedStats } from '../services/firestoreService.js';

export async function fetchStats(req, res, next) {
  try {
    const stats = await getAggregatedStats();
    res.status(200).json(stats);
  } catch (error) {
    next(error);
  }
}
