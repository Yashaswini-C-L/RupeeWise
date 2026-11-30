import { projectOneYearOutcome } from '../../shared/financialCalculations.js';

export function simulateYear(req, res, next) {
  try {
    const {
      persona = 'hosteller',
      wallet = 0,
      creditDebt = 0,
      monthlySip = 0,
      scamFallen = false,
    } = req.body || {};

    const projection = projectOneYearOutcome({
      persona,
      wallet,
      creditDebt,
      monthlySip,
      scamFallen,
    });

    res.status(200).json(projection);
  } catch (error) {
    next(error);
  }
}
