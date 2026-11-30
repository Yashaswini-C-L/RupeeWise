import { Router } from 'express';
import { fetchScenarios } from '../controllers/scenarioController.js';
import { simulateYear } from '../controllers/simulationController.js';
import { createResult } from '../controllers/resultsController.js';
import { fetchStats } from '../controllers/statsController.js';

const router = Router();

router.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', service: 'rupeewise-api' });
});

router.get('/scenarios', fetchScenarios);
router.post('/simulate/year', simulateYear);
router.post('/results', createResult);
router.get('/stats', fetchStats);

export default router;
