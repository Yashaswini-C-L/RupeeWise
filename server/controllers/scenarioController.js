import { getScenariosByPersona } from '../services/firestoreService.js';

const ALLOWED_PERSONAS = ['hosteller', 'intern', 'college hosteller', 'first-job intern'];

export async function fetchScenarios(req, res, next) {
  try {
    const rawPersona = req.query.persona;
    if (rawPersona !== undefined && !ALLOWED_PERSONAS.includes(String(rawPersona).toLowerCase())) {
      return res.status(400).json({
        error: "Invalid persona parameter. Use 'hosteller' or 'intern'.",
      });
    }

    const result = await getScenariosByPersona(rawPersona || 'hosteller');
    return res.status(200).json(result);
  } catch (error) {
    return next(error);
  }
}
