import React, { useMemo, useState } from 'react';
import { AlertTriangle, CreditCard } from 'lucide-react';
import { calculateCreditDebt } from '@shared/financialCalculations.js';
import { useGame } from '../../context/GameContext.js';
import { formatRupees } from '../../utils/formatCurrency.js';

export default function DebtTrapSliderCard() {
  const [unpaidBalance, setUnpaidBalance] = useState(10000);
  const { openJargon } = useGame();

  const trap = useMemo(() => calculateCreditDebt(unpaidBalance, 12), [unpaidBalance]);

  const paidPercent = Math.min(
    100,
    Math.round((trap.totalPaid / Math.max(1, unpaidBalance)) * 100)
  );
  const stillOwedPercent = Math.min(
    100,
    Math.round((trap.remainingDebt / Math.max(1, unpaidBalance)) * 100)
  );

  return (
    <section className="passbook-surface rounded-3xl p-5 sm:p-6 flex flex-col justify-between space-y-5">
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#B43E1B]">
              <CreditCard className="w-4 h-4" aria-hidden="true" />
              Credit Debt Trap (42% APR)
            </span>
            <h2 className="font-display font-bold text-xl text-[#1C1917] mt-1">
              Paying Only{' '}
              <button
                type="button"
                onClick={() => openJargon('Minimum Due')}
                className="jargon-trigger"
              >
                Minimum Due
              </button>
            </h2>
          </div>
          <button
            type="button"
            onClick={() => openJargon('APR')}
            className="px-2.5 py-1 rounded-full bg-[#FEF2EE] text-[#B43E1B] border border-[#D95D39]/30 text-xs font-mono font-bold hover:bg-[#D95D39]/20 whitespace-nowrap shrink-0"
          >
            3.5% / mo
          </button>
        </div>

        {/* Unpaid Card Balance Slider */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <label htmlFor="debt-slider" className="font-semibold text-[#1C1917]">
              Unpaid Card Balance
            </label>
            <span className="font-mono font-bold text-lg text-[#B43E1B] tabular-nums">
              {formatRupees(unpaidBalance)}
            </span>
          </div>
          <input
            id="debt-slider"
            type="range"
            min={1000}
            max={50000}
            step={1000}
            value={unpaidBalance}
            onChange={(e) => setUnpaidBalance(Number(e.target.value))}
            className="w-full rupee-slider slider-terracotta"
          />
          <div className="flex justify-between text-[11px] font-mono text-[#57534E]">
            <span>₹1,000</span>
            <span>₹25,000</span>
            <span>₹50,000</span>
          </div>
        </div>

        <div className="rounded-xl bg-[#FEF8EC] border border-[#E09F3E]/45 px-3.5 py-2.5 text-xs text-[#1C1917]">
          Paying only the 5% minimum due each month on{' '}
          <strong className="font-mono">{formatRupees(unpaidBalance)}</strong> takes roughly{' '}
          <strong className="font-mono text-[#B43E1B]">{trap.monthsToClear} months</strong> to clear!
        </div>
      </div>

      {/* 12-Month Consequence Summary */}
      <div className="rounded-2xl bg-[#FEF2EE] border border-[#D95D39]/30 p-4 space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <span className="text-xs text-[#57534E] block">Paid in 12 Months</span>
            <span className="font-mono font-bold text-lg text-[#1C1917] tabular-nums">
              {formatRupees(trap.totalPaid)}
            </span>
          </div>
          <div>
            <span className="text-xs text-[#57534E] block">Interest Bleed (1 Yr)</span>
            <span className="font-mono font-bold text-lg text-[#B43E1B] tabular-nums">
              +{formatRupees(trap.totalInterestPaid)}
            </span>
          </div>
        </div>

        <div className="space-y-2">
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="font-medium text-[#1C1917]">Cash you already paid</span>
              <span className="font-mono font-semibold text-[#1C1917]">{paidPercent}%</span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-white border border-[#D95D39]/25 overflow-hidden">
              <div
                className="h-full bg-[#E09F3E] transition-all duration-300"
                style={{ width: `${paidPercent}%` }}
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="font-medium text-[#B43E1B]">Principal STILL owed after 1 year</span>
              <span className="font-mono font-bold text-[#B43E1B]">
                {formatRupees(trap.remainingDebt)} ({stillOwedPercent}%)
              </span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-white border border-[#D95D39]/25 overflow-hidden">
              <div
                className="h-full bg-[#D95D39] transition-all duration-300"
                style={{ width: `${stillOwedPercent}%` }}
              />
            </div>
          </div>
        </div>

        <p className="text-xs text-[#B43E1B] flex items-start gap-1.5 pt-1 border-t border-[#D95D39]/20">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            Paying in full on Day 1 costs ₹0 interest. Paying only Minimum Due wastes{' '}
            <strong className="font-mono">{formatRupees(trap.totalInterestPaid)}</strong> in just
            one year while leaving <strong className="font-mono">{formatRupees(trap.remainingDebt)}</strong> unpaid.
          </span>
        </p>
      </div>
    </section>
  );
}
