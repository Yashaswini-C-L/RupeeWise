import assert from 'node:assert/strict';
import {
  calculateCreditDebt,
  calculateMinimumDueTrap,
  calculateOneYearProjection,
  calculateRecurringSavings,
  calculateSavingsFutureValue,
  calculateSmartPath,
  calculateWhatIf,
  getEffectiveMonthlyRate,
  projectOneYearOutcome,
} from './financialCalculations.js';

// 1. Effective rate consistency check: (1 + r_eff)^12 === 1.10
const effMonthly = getEffectiveMonthlyRate(0.10);
const compoundedYearFactor = Math.pow(1 + effMonthly, 12);
assert.ok(
  Math.abs(compoundedYearFactor - 1.10) < 1e-12,
  `Expected effective 12-month yield 1.10, got ${compoundedYearFactor}`
);

// 2. Zero savings edge case
const zeroSavings = calculateSavingsFutureValue(0, 12);
assert.equal(zeroSavings.totalInvested, 0);
assert.equal(zeroSavings.interestEarned, 0);
assert.equal(zeroSavings.finalValue, 0);
assert.equal(zeroSavings.monthlySeries.length, 13);

// Negative savings input should clamp safely to 0
const negativeSavings = calculateSavingsFutureValue(-1500, 12);
assert.equal(negativeSavings.finalValue, 0);

// 3. Zero debt edge case
const zeroDebt = calculateCreditDebt(0, 12);
assert.equal(zeroDebt.initialDebt, 0);
assert.equal(zeroDebt.remainingDebt, 0);
assert.equal(zeroDebt.totalPaid, 0);
assert.equal(zeroDebt.totalInterestPaid, 0);
assert.equal(zeroDebt.monthsToClear, 0);

// Negative debt input should clamp safely to 0
const negativeDebt = calculateCreditDebt(-5000, 12);
assert.equal(negativeDebt.totalInterestPaid, 0);

// 4. 12-month compounding accuracy (₹2,500/mo start-of-month, 10% effective p.a.)
const sip12 = calculateSavingsFutureValue(2500, 12);
const sip12Legacy = calculateRecurringSavings(2500, 12);
assert.equal(sip12.totalInvested, 30000);
assert.equal(sip12.finalValue, sip12Legacy.finalValue);
assert.ok(sip12.finalValue > 30000, 'Compounded savings must exceed principal');
assert.equal(sip12.interestEarned, sip12.finalValue - sip12.totalInvested);
assert.equal(sip12.depositTiming, 'start');
assert.equal(sip12.rateConvention, 'effective');

// Object-form call over 3 years matches 36 months positional call
const sip36Obj = calculateSavingsFutureValue({ monthlySip: 2500, years: 3 });
const sip36Pos = calculateSavingsFutureValue(2500, 36);
assert.equal(sip36Obj.finalValue, sip36Pos.finalValue);

// 5. Minimum Due debt growth (₹10,000 unpaid at 3.5%/mo over 12 months)
const debt10k = calculateCreditDebt(10000, 12);
const debt10kLegacy = calculateMinimumDueTrap(10000, 12);
assert.equal(debt10k.totalInterestPaid, debt10kLegacy.totalInterestPaid);
assert.ok(debt10k.totalInterestPaid > 3000, 'Minimum due at 42% APR must incur substantial interest');
assert.ok(debt10k.remainingDebt > 7000 && debt10k.remainingDebt < 10000);
assert.ok(debt10k.monthsToClear > 40, '5% minimum due against 3.5% interest takes >40 months to clear');

// 6. One-Year Projection & Smart Path & Helpline 1930 recovery
const hostellerOptimal = calculateOneYearProjection({
  persona: 'hosteller',
  wallet: 250,
  creditDebt: 0,
  monthlySip: 2500,
  scamFallen: false,
});
const hostellerSmart = calculateSmartPath('hosteller');
assert.equal(hostellerOptimal.optimalPath.projectedOneYearNet, hostellerSmart.projectedOneYearNet);
assert.equal(hostellerOptimal.rupeeGap, 0);
assert.equal(hostellerOptimal.scamRecoverySteps.length, 0);

const riskyHosteller = projectOneYearOutcome({
  persona: 'hosteller',
  wallet: 200,
  creditDebt: 4200,
  monthlySip: 0,
  scamFallen: true,
});
assert.ok(riskyHosteller.yourPath.projectedOneYearNet < 0);
assert.equal(riskyHosteller.yourPath.scamLoss, 3500);
assert.ok(riskyHosteller.rupeeGap > 30000);
assert.ok(riskyHosteller.scamRecoverySteps.some((step) => step.includes('1930')));

// 7. What-If bundle check
const whatIf = calculateWhatIf({
  monthlySip: 5000,
  savingsYears: 5,
  unpaidBalance: 20000,
  debtMonths: 12,
});
assert.equal(whatIf.savings.totalInvested, 300000);
assert.ok(whatIf.savingsVsIdleGain > 80000);
assert.ok(whatIf.debtInterestSavedByPayingFull > 7000);
assert.equal(
  whatIf.combinedAdvantage,
  whatIf.savingsVsIdleGain + whatIf.debtInterestSavedByPayingFull
);

console.log(
  JSON.stringify(
    {
      status: 'ALL_VALIDATION_CHECKS_PASSED',
      checksRun: 7,
      sip12FinalValue: sip12.finalValue,
      sip12InterestEarned: sip12.interestEarned,
      debt10kInterest12Mo: debt10k.totalInterestPaid,
      debt10kRemaining12Mo: debt10k.remainingDebt,
      hostellerSmartNet: hostellerSmart.projectedOneYearNet,
      riskyHostellerNet: riskyHosteller.yourPath.projectedOneYearNet,
    },
    null,
    2
  )
);
