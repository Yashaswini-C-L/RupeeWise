import { FINANCIAL_RATES, PERSONAS } from './financialConstants.js';

export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

/**
 * Derives the effective monthly compounding rate from an annual rate:
 *   r_effective = (1 + annualRate)^(1 / 12) - 1
 *
 * Convention notes:
 * - Effective rate ensures 12 months of compounding produces the exact stated annual yield
 *   (e.g., (1 + 0.10)^(1/12) - 1 ~= 0.00797414 -> 10.00% APY), unlike nominal `annualRate / 12`
 *   (~0.00833333 -> ~10.47% APY when compounded monthly).
 */
export function getEffectiveMonthlyRate(annualRate = FINANCIAL_RATES.SAVINGS_ANNUAL_RATE) {
  const rate = Math.max(0, Number(annualRate) || 0);
  return Math.pow(1 + rate, 1 / 12) - 1;
}

/**
 * Calculates recurring monthly savings (SIP / RD) future value.
 *
 * Financial conventions (consistent across What-If Sandbox & 1-Year Projection):
 * - Deposit timing: `start` (start-of-month / annuity-due, default) contributes at the beginning
 *   of each month so the Month 1 deposit compounds for all 12 months:
 *     balance = (balance + deposit) * (1 + monthlyRate)
 *   Pass `depositTiming: 'end'` for end-of-month (ordinary annuity) deposits:
 *     balance = balance * (1 + monthlyRate) + deposit
 * - Interest rate convention: `effective` (default) uses `getEffectiveMonthlyRate(annualRate)` =
 *   `(1 + annualRate)^(1/12) - 1`; pass `rateConvention: 'nominal'` to use `annualRate / 12`.
 */
export function calculateRecurringSavings(
  monthlySip,
  months = 12,
  annualRate = FINANCIAL_RATES.SAVINGS_ANNUAL_RATE,
  options = {}
) {
  const deposit = Math.max(0, Number(monthlySip) || 0);
  const period = Math.max(1, Math.round(Number(months) || 12));
  const rate = Math.max(0, Number(annualRate) || 0);
  const depositTiming = options.depositTiming === 'end' ? 'end' : 'start';
  const rateConvention = options.rateConvention === 'nominal' ? 'nominal' : 'effective';
  const monthlyRate =
    rateConvention === 'nominal' ? rate / 12 : getEffectiveMonthlyRate(rate);

  let balance = 0;
  const monthlySeries = [{ month: 0, value: 0, invested: 0 }];

  for (let m = 1; m <= period; m += 1) {
    if (depositTiming === 'end') {
      balance = balance * (1 + monthlyRate) + deposit;
    } else {
      balance = (balance + deposit) * (1 + monthlyRate);
    }

    monthlySeries.push({
      month: m,
      value: Math.round(balance),
      invested: Math.round(deposit * m),
    });
  }

  const totalInvested = Math.round(deposit * period);
  const finalValue = Math.round(balance);
  const interestEarned = Math.max(0, finalValue - totalInvested);

  return {
    totalInvested,
    interestEarned,
    finalValue,
    idleCashValue: totalInvested,
    monthlySeries,
    depositTiming,
    rateConvention,
    effectiveMonthlyRate: monthlyRate,
  };
}

/**
 * Models revolving credit card debt when only Minimum Due is paid each month.
 *
 * Financial conventions:
 * - Monthly interest rate: 3.5% per month (`FINANCIAL_RATES.CREDIT_CARD_MONTHLY_RATE`, ~42% APR).
 * - Minimum Due payment: max(₹200 floor, 5% of balance + accrued monthly interest), capped at payoff.
 */
export function calculateMinimumDueTrap(
  unpaidBalance,
  months = 12,
  monthlyRate = FINANCIAL_RATES.CREDIT_CARD_MONTHLY_RATE
) {
  const principal = Math.max(0, Number(unpaidBalance) || 0);
  const period = Math.max(1, Math.round(Number(months) || 12));
  const rate = Math.max(0, Number(monthlyRate) || 0);

  if (principal === 0) {
    return {
      initialDebt: 0,
      remainingDebt: 0,
      totalPaid: 0,
      totalInterestPaid: 0,
      effectiveCost: 0,
      monthsToClear: 0,
      monthlySeries: Array.from({ length: period + 1 }, (_, i) => ({
        month: i,
        remainingDebt: 0,
        cumulativeInterest: 0,
      })),
    };
  }

  let balance = principal;
  let totalPaid = 0;
  let totalInterestPaid = 0;
  const monthlySeries = [{ month: 0, remainingDebt: Math.round(balance), cumulativeInterest: 0 }];

  for (let m = 1; m <= period; m += 1) {
    if (balance <= 0) {
      monthlySeries.push({
        month: m,
        remainingDebt: 0,
        cumulativeInterest: Math.round(totalInterestPaid),
      });
      continue;
    }

    const interest = balance * rate;
    const balanceWithInterest = balance + interest;
    const minPayment = Math.min(
      balanceWithInterest,
      Math.max(
        FINANCIAL_RATES.MINIMUM_DUE_FLOOR,
        balanceWithInterest * FINANCIAL_RATES.MINIMUM_DUE_RATE
      )
    );

    totalInterestPaid += interest;
    totalPaid += minPayment;
    balance = Math.max(0, balanceWithInterest - minPayment);

    monthlySeries.push({
      month: m,
      remainingDebt: Math.round(balance),
      cumulativeInterest: Math.round(totalInterestPaid),
    });
  }

  // Estimate months needed to clear the debt completely under minimum-due payments
  let simBal = principal;
  let monthsToClear = 0;
  while (simBal > 1 && monthsToClear < 240) {
    monthsToClear += 1;
    const interest = simBal * rate;
    const withInt = simBal + interest;
    const minPay = Math.min(
      withInt,
      Math.max(FINANCIAL_RATES.MINIMUM_DUE_FLOOR, withInt * FINANCIAL_RATES.MINIMUM_DUE_RATE)
    );
    simBal = Math.max(0, withInt - minPay);
  }

  return {
    initialDebt: Math.round(principal),
    remainingDebt: Math.round(balance),
    totalPaid: Math.round(totalPaid),
    totalInterestPaid: Math.round(totalInterestPaid),
    effectiveCost: Math.round(totalPaid + balance),
    monthsToClear,
    monthlySeries,
  };
}

/**
 * Section 5D Export: Calculates future value of recurring monthly savings.
 * Accepts either an options object or positional `(monthlySip, months, annualRate, options)`.
 * Uses start-of-month deposits and the effective monthly rate `(1 + annualRate)^(1/12) - 1`.
 */
export function calculateSavingsFutureValue(
  inputOrMonthlySip = 0,
  months = 12,
  annualRate = FINANCIAL_RATES.SAVINGS_ANNUAL_RATE,
  options = {}
) {
  if (inputOrMonthlySip && typeof inputOrMonthlySip === 'object') {
    const {
      monthlySip = 0,
      monthlySavings,
      months: objMonths,
      years,
      annualRate: objRate = FINANCIAL_RATES.SAVINGS_ANNUAL_RATE,
      depositTiming,
      rateConvention,
    } = inputOrMonthlySip;

    const resolvedMonths =
      objMonths !== undefined ? objMonths : years !== undefined ? Number(years) * 12 : 12;

    return calculateRecurringSavings(monthlySavings ?? monthlySip, resolvedMonths, objRate, {
      depositTiming,
      rateConvention,
    });
  }

  return calculateRecurringSavings(inputOrMonthlySip, months, annualRate, options);
}

/**
 * Section 5D Export: Calculates credit card balance growth and interest cost under Minimum Due.
 * Accepts either an options object or positional `(unpaidBalance, months, monthlyRate)`.
 */
export function calculateCreditDebt(
  inputOrBalance = 0,
  months = 12,
  monthlyRate = FINANCIAL_RATES.CREDIT_CARD_MONTHLY_RATE
) {
  if (inputOrBalance && typeof inputOrBalance === 'object') {
    const {
      unpaidBalance = 0,
      balance,
      months: objMonths = 12,
      monthlyRate: objRate = FINANCIAL_RATES.CREDIT_CARD_MONTHLY_RATE,
    } = inputOrBalance;

    return calculateMinimumDueTrap(balance ?? unpaidBalance, objMonths, objRate);
  }

  return calculateMinimumDueTrap(inputOrBalance, months, monthlyRate);
}

/**
 * Section 5D Export: Calculates the Optimal Smart Path 12-month outcome for a given persona.
 * Models zero UPI scam loss, full credit card bill repayment (₹0 APR), and an automated ₹2,500/mo SIP.
 */
export function calculateSmartPath(persona = 'hosteller') {
  const personaConfig = PERSONAS[persona] || PERSONAS.hosteller;
  const optimalMonthlySip = 2500;
  const optimalSavings = calculateRecurringSavings(
    optimalMonthlySip,
    12,
    FINANCIAL_RATES.SAVINGS_ANNUAL_RATE
  );
  const optimalYearEndCash = personaConfig.id === 'intern' ? 10250 : 250;
  const projectedOneYearNet = Math.round(optimalYearEndCash + optimalSavings.finalValue);

  return {
    persona: personaConfig.id,
    personaName: personaConfig.name,
    monthlySip: optimalMonthlySip,
    savingsInvested: optimalSavings.totalInvested,
    savingsInterestEarned: optimalSavings.interestEarned,
    savingsFinalValue: optimalSavings.finalValue,
    endingWallet: optimalYearEndCash,
    creditInterestPaid: 0,
    scamLoss: 0,
    projectedOneYearNet,
    monthlySeries: optimalSavings.monthlySeries,
  };
}

/**
 * Projects 1-year financial outcome for both the player's actual habits and the Optimal Smart Path.
 * Used by both POST /api/simulate/year and the frontend offline fallback.
 */
export function projectOneYearOutcome({
  persona = 'hosteller',
  wallet = 0,
  creditDebt = 0,
  monthlySip = 0,
  scamFallen = false,
} = {}) {
  const personaConfig = PERSONAS[persona] || PERSONAS.hosteller;
  const numericWallet = Number(wallet) || 0;
  const numericDebt = Math.max(0, Number(creditDebt) || 0);
  const numericSip = Math.max(0, Number(monthlySip) || 0);
  const fellForScam = Boolean(scamFallen);

  // User's 1-year savings trajectory (10% p.a. effective rate, start-of-month deposits)
  const userSavings = calculateRecurringSavings(
    numericSip,
    12,
    FINANCIAL_RATES.SAVINGS_ANNUAL_RATE
  );

  // User's unpaid credit card balance compounding at 3.5%/month if minimum-due habit repeats
  const userDebtModel = calculateMinimumDueTrap(
    numericDebt,
    12,
    FINANCIAL_RATES.CREDIT_CARD_MONTHLY_RATE
  );

  const endingDebtLiability = userDebtModel.remainingDebt + userDebtModel.totalInterestPaid;
  const scamLoss = fellForScam ? FINANCIAL_RATES.UPI_SCAM_AMOUNT : 0;

  const cashPosition = Math.round(numericWallet);
  const projectedOneYearNet = Math.round(
    cashPosition + userSavings.finalValue - endingDebtLiability
  );

  const smartPath = calculateSmartPath(personaConfig.id);

  const monthlyComparison = Array.from({ length: 13 }, (_, month) => {
    const userSavPoint = userSavings.monthlySeries[month]?.value ?? 0;
    const userDebtPoint =
      (userDebtModel.monthlySeries[month]?.remainingDebt ?? 0) +
      (userDebtModel.monthlySeries[month]?.cumulativeInterest ?? 0);
    const optSavPoint = smartPath.monthlySeries[month]?.value ?? 0;

    return {
      month,
      label: month === 0 ? 'Start' : `M${month}`,
      yourNetWorth: Math.round(cashPosition + userSavPoint - userDebtPoint),
      optimalNetWorth: Math.round(smartPath.endingWallet + optSavPoint),
    };
  });

  const rupeeGap = Math.round(smartPath.projectedOneYearNet - projectedOneYearNet);

  return {
    persona: personaConfig.id,
    personaName: personaConfig.name,
    yourPath: {
      startingWallet: personaConfig.startingWallet,
      endingWallet: cashPosition,
      monthlySip: numericSip,
      savingsInvested: userSavings.totalInvested,
      savingsInterestEarned: userSavings.interestEarned,
      savingsFinalValue: userSavings.finalValue,
      initialCreditDebt: Math.round(numericDebt),
      remainingCreditDebt: userDebtModel.remainingDebt,
      creditInterestPaid: userDebtModel.totalInterestPaid,
      scamFallen: fellForScam,
      scamLoss,
      projectedOneYearNet,
    },
    optimalPath: {
      monthlySip: smartPath.monthlySip,
      savingsInvested: smartPath.savingsInvested,
      savingsInterestEarned: smartPath.savingsInterestEarned,
      savingsFinalValue: smartPath.savingsFinalValue,
      endingWallet: smartPath.endingWallet,
      creditInterestPaid: smartPath.creditInterestPaid,
      scamLoss: smartPath.scamLoss,
      projectedOneYearNet: smartPath.projectedOneYearNet,
    },
    rupeeGap,
    monthlyComparison,
    scamRecoverySteps: fellForScam
      ? [
          `Call the National Cybercrime Helpline immediately at ${FINANCIAL_RATES.CYBERCRIME_HELPLINE} to report the unauthorized UPI transaction.`,
          `File an online complaint with your UTR / transaction ID at ${FINANCIAL_RATES.CYBERCRIME_PORTAL} within the golden 24-hour window.`,
          'Freeze UPI / debit channels inside your bank app and notify your bank branch to raise a dispute reference number.',
        ]
      : [],
  };
}

/**
 * Section 5D Export: Calculates the user's 12-month projected financial position.
 * Delegates to `projectOneYearOutcome`.
 */
export function calculateOneYearProjection(input = {}) {
  return projectOneYearOutcome(input);
}

/**
 * Section 5D Export: Evaluates What-If Sandbox parameters for savings growth and credit debt.
 */
export function calculateWhatIf({
  monthlySip = 2500,
  savingsYears = 3,
  unpaidBalance = 10000,
  debtMonths = 12,
} = {}) {
  const clampedYears = clamp(Math.round(Number(savingsYears) || 1), 1, 5);
  const clampedMonths = Math.max(1, Math.round(Number(debtMonths) || 12));

  const savings = calculateSavingsFutureValue({
    monthlySip,
    years: clampedYears,
    annualRate: FINANCIAL_RATES.SAVINGS_ANNUAL_RATE,
  });

  const debt = calculateCreditDebt({
    unpaidBalance,
    months: clampedMonths,
    monthlyRate: FINANCIAL_RATES.CREDIT_CARD_MONTHLY_RATE,
  });

  return {
    savings,
    debt,
    savingsVsIdleGain: savings.interestEarned,
    debtInterestSavedByPayingFull: debt.totalInterestPaid,
    combinedAdvantage: savings.interestEarned + debt.totalInterestPaid,
  };
}
