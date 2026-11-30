import React, { useMemo, useState } from 'react';
import { PiggyBank, TrendingUp } from 'lucide-react';
import { calculateSavingsFutureValue } from '@shared/financialCalculations.js';
import { FINANCIAL_RATES } from '@shared/financialConstants.js';
import { useGame } from '../../context/GameContext.js';
import { formatRupees } from '../../utils/formatCurrency.js';

export default function SavingsSliderCard() {
  const [monthlySip, setMonthlySip] = useState(2500);
  const [years, setYears] = useState(3);
  const { openJargon } = useGame();

  const result = useMemo(
    () =>
      calculateSavingsFutureValue({
        monthlySip,
        years,
        annualRate: FINANCIAL_RATES.SAVINGS_ANNUAL_RATE,
      }),
    [monthlySip, years]
  );

  const investedShare = Math.round((result.totalInvested / Math.max(1, result.finalValue)) * 100);
  const interestShare = 100 - investedShare;

  return (
    <section className="passbook-surface rounded-3xl p-5 sm:p-6 flex flex-col justify-between space-y-5">
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#134E4A]">
              <PiggyBank className="w-4 h-4" aria-hidden="true" />
              Wealth Builder (10% p.a.)
            </span>
            <h2 className="font-display font-bold text-xl text-[#1C1917] mt-1">
              Monthly{' '}
              <button
                type="button"
                onClick={() => openJargon('Index SIP')}
                className="jargon-trigger"
              >
                Index SIP
              </button>{' '}
              &amp;{' '}
              <button
                type="button"
                onClick={() => openJargon('Compounding')}
                className="jargon-trigger"
              >
                Compounding
              </button>
            </h2>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-[#EBF5F3] text-[#134E4A] text-xs font-mono font-bold whitespace-nowrap shrink-0">
            +10% p.a.
          </span>
        </div>

        {/* Monthly Savings Slider */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <label htmlFor="sip-slider" className="font-semibold text-[#1C1917]">
              Monthly Savings
            </label>
            <span className="font-mono font-bold text-lg text-[#134E4A] tabular-nums">
              {formatRupees(monthlySip)} / mo
            </span>
          </div>
          <input
            id="sip-slider"
            type="range"
            min={500}
            max={10000}
            step={500}
            value={monthlySip}
            onChange={(e) => setMonthlySip(Number(e.target.value))}
            className="w-full rupee-slider"
          />
          <div className="flex justify-between text-[11px] font-mono text-[#57534E]">
            <span>₹500</span>
            <span>₹5,000</span>
            <span>₹10,000</span>
          </div>
        </div>

        {/* Duration Slider */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <label htmlFor="years-slider" className="font-semibold text-[#1C1917]">
              Time Horizon
            </label>
            <span className="font-mono font-bold text-base text-[#1C1917] tabular-nums">
              {years} {years === 1 ? 'Year' : 'Years'} ({years * 12} mo)
            </span>
          </div>
          <input
            id="years-slider"
            type="range"
            min={1}
            max={5}
            step={1}
            value={years}
            onChange={(e) => setYears(Number(e.target.value))}
            className="w-full rupee-slider"
          />
          <div className="flex justify-between text-[11px] font-mono text-[#57534E]">
            <span>1 yr</span>
            <span>3 yrs</span>
            <span>5 yrs</span>
          </div>
        </div>
      </div>

      {/* Visual Breakdown */}
      <div className="rounded-2xl bg-[#F8F6F1] border border-[#E5E0D8] p-4 space-y-4">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-xs font-semibold text-[#57534E]">Projected Corpus</span>
          <span className="font-mono font-bold text-2xl sm:text-3xl text-[#134E4A] tabular-nums">
            {formatRupees(result.finalValue)}
          </span>
        </div>

        {/* Stacked Progress Bar */}
        <div className="space-y-1.5">
          <div className="w-full h-4 rounded-full bg-[#E5E0D8] overflow-hidden flex">
            <div
              className="h-full bg-[#57534E] transition-all duration-300"
              style={{ width: `${investedShare}%` }}
              title={`Principal Invested: ${formatRupees(result.totalInvested)}`}
            />
            <div
              className="h-full bg-[#134E4A] transition-all duration-300"
              style={{ width: `${interestShare}%` }}
              title={`Compounding Gains: ${formatRupees(result.interestEarned)}`}
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 text-[#57534E]">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#57534E]" />
              You deposited:{' '}
              <strong className="font-mono text-[#1C1917]">
                {formatRupees(result.totalInvested)}
              </strong>
            </span>
            <span className="inline-flex items-center gap-1.5 text-[#134E4A] font-semibold">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#134E4A]" />
              Free growth:{' '}
              <strong className="font-mono">+{formatRupees(result.interestEarned)}</strong>
            </span>
          </div>
        </div>

        <p className="text-xs text-[#57534E] flex items-center gap-1.5 pt-1 border-t border-[#E5E0D8]">
          <TrendingUp className="w-3.5 h-3.5 text-[#134E4A] shrink-0" aria-hidden="true" />
          Keeping cash idle earns ₹0; automating this SIP adds{' '}
          <strong className="text-[#134E4A] font-mono">
            {formatRupees(result.interestEarned)}
          </strong>{' '}
          in compounding gains.
        </p>
      </div>
    </section>
  );
}
