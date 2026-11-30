import { getScenariosByPersona } from '../services/firestoreService.js';

export async function fetchScenarios(req, res, next) {
  try {
    const persona = req.query.persona || 'hosteller';
    const result = await getScenariosByPersona(persona);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}
