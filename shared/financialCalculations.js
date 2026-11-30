import { FINANCIAL_RATES, PERSONAS } from './financialConstants.js';

export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

/**
 * Calculates recurring monthly savings (SIP / RD) compounded monthly at annualRate.
 */
export function calculateRecurringSavings(
  monthlySip,
  months = 12,
  annualRate = FINANCIAL_RATES.SAVINGS_ANNUAL_RATE
) {
  const deposit = Math.max(0, Number(monthlySip) || 0);
  const period = Math.max(1, Math.round(Number(months) || 12));
  const monthlyRate = annualRate / 12;

  let balance = 0;
  const monthlySeries = [{ month: 0, value: 0, invested: 0 }];

  for (let m = 1; m <= period; m += 1) {
    balance = (balance + deposit) * (1 + monthlyRate);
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
  };
}

/**
 * Models revolving credit card debt when only Minimum Due is paid each month at 3.5% monthly interest (42% APR).
 */
export function calculateMinimumDueTrap(
  unpaidBalance,
  months = 12,
  monthlyRate = FINANCIAL_RATES.CREDIT_CARD_MONTHLY_RATE
) {
  const principal = Math.max(0, Number(unpaidBalance) || 0);
  const period = Math.max(1, Math.round(Number(months) || 12));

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

    const interest = balance * monthlyRate;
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
    const interest = simBal * monthlyRate;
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
 * Projects 1-year financial outcome for both the player's actual habits and the Optimal Smart Path.
 * Used by both POST /api/simulate/year and the frontend offline fallback.
 */
export function projectOneYearOutcome({
  persona = 'hosteller',
  wallet = 0,
  creditDebt = 0,
  monthlySip = 0,
  scamFallen = false,
}) {
  const personaConfig = PERSONAS[persona] || PERSONAS.hosteller;
  const numericWallet = Number(wallet) || 0;
  const numericDebt = Math.max(0, Number(creditDebt) || 0);
  const numericSip = Math.max(0, Number(monthlySip) || 0);
  const fellForScam = Boolean(scamFallen);

  // User's 1-year savings trajectory (10% p.a. compounded monthly)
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

  // If the user repeated unpaid card balances across the year vs. carrying the existing unpaid balance
  const endingDebtLiability = userDebtModel.remainingDebt + userDebtModel.totalInterestPaid;
  const scamLoss = fellForScam ? FINANCIAL_RATES.UPI_SCAM_AMOUNT : 0;

  // Cash buffer retained above emergency deficit; if wallet went negative or near zero, reflect pressure
  const cashPosition = Math.round(numericWallet);
  const projectedOneYearNet = Math.round(
    cashPosition + userSavings.finalValue - endingDebtLiability
  );

  // Optimal Smart Path for the exact same persona:
  // Zero UPI scam loss, full credit card payment (₹0 interest), disciplined ₹2,500/mo SIP, plus healthy leftover buffer
  const optimalMonthlySip = 2500;
  const optimalSavings = calculateRecurringSavings(
    optimalMonthlySip,
    12,
    FINANCIAL_RATES.SAVINGS_ANNUAL_RATE
  );
  const optimalYearEndCash = personaConfig.id === 'intern' ? 10250 : 250;
  const optimalNetWorth = Math.round(optimalYearEndCash + optimalSavings.finalValue);

  const monthlyComparison = Array.from({ length: 13 }, (_, month) => {
    const userSavPoint = userSavings.monthlySeries[month]?.value ?? 0;
    const userDebtPoint =
      (userDebtModel.monthlySeries[month]?.remainingDebt ?? 0) +
      (userDebtModel.monthlySeries[month]?.cumulativeInterest ?? 0);
    const optSavPoint = optimalSavings.monthlySeries[month]?.value ?? 0;

    return {
      month,
      label: month === 0 ? 'Start' : `M${month}`,
      yourNetWorth: Math.round(cashPosition + userSavPoint - userDebtPoint),
      optimalNetWorth: Math.round(optimalYearEndCash + optSavPoint),
    };
  });

  const rupeeGap = Math.round(optimalNetWorth - projectedOneYearNet);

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
      monthlySip: optimalMonthlySip,
      savingsInvested: optimalSavings.totalInvested,
      savingsInterestEarned: optimalSavings.interestEarned,
      savingsFinalValue: optimalSavings.finalValue,
      endingWallet: optimalYearEndCash,
      creditInterestPaid: 0,
      scamLoss: 0,
      projectedOneYearNet: optimalNetWorth,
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
