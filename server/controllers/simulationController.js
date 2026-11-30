import { calculateOneYearProjection } from '../../shared/financialCalculations.js';

function isFiniteInput(value) {
  if (value === undefined || value === null) return true;
  const num = Number(value);
  return Number.isFinite(num);
}

export function simulateYear(req, res, next) {
  try {
    const {
      persona = 'hosteller',
      wallet = 0,
      creditDebt = 0,
      monthlySip = 0,
      scamFallen = false,
    } = req.body || {};

    if (!isFiniteInput(wallet) || !isFiniteInput(creditDebt) || !isFiniteInput(monthlySip)) {
      return res.status(400).json({
        error: 'Invalid numeric fields: wallet, creditDebt, and monthlySip must be finite numbers.',
      });
    }

    const projection = calculateOneYearProjection({
      persona,
      wallet: Number(wallet) || 0,
      creditDebt: Math.max(0, Number(creditDebt) || 0),
      monthlySip: Math.max(0, Number(monthlySip) || 0),
      scamFallen: Boolean(scamFallen),
    });

    return res.status(200).json({
      ...projection,
      projectedOneYearNet: projection.yourPath.projectedOneYearNet,
      totalInterestPaid: projection.yourPath.creditInterestPaid,
      totalInterestEarned: projection.yourPath.savingsInterestEarned,
      scamLoss: projection.yourPath.scamLoss,
      optimalComparison: projection.optimalPath,
    });
  } catch (error) {
    return next(error);
  }
}
