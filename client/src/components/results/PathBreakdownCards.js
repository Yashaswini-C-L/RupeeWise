import React from 'react';
import { CheckCircle2, TrendingDown, TrendingUp } from 'lucide-react';
import { formatRupees } from '../../utils/formatCurrency.js';

export default function PathBreakdownCards({ projection }) {
  if (!projection) return null;
  const { yourPath, optimalPath } = projection;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {/* Your Path */}
      <div className="passbook-surface rounded-2xl p-5 space-y-3">
        <div className="flex items-center justify-between border-b border-[#E5E0D8] pb-3">
          <h3 className="font-display font-bold text-lg text-[#1C1917] flex items-center gap-2">
            {yourPath.projectedOneYearNet < 0 ? (
              <TrendingDown className="w-5 h-5 text-[#D95D39]" aria-hidden="true" />
            ) : (
              <TrendingUp className="w-5 h-5 text-[#134E4A]" aria-hidden="true" />
            )}
            Your Simulated Breakdown
          </h3>
        </div>

        <dl className="space-y-2.5 text-sm">
          <div className="flex justify-between">
            <dt className="text-[#57534E]">Month-End Cash Buffer</dt>
            <dd className="font-mono font-semibold text-[#1C1917]">
              {formatRupees(yourPath.endingWallet)}
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-[#57534E]">12-Mo SIP Corpus (10% p.a.)</dt>
            <dd className="font-mono font-semibold text-[#134E4A]">
              +{formatRupees(yourPath.savingsFinalValue)}
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-[#57534E]">Compounding Interest Earned</dt>
            <dd className="font-mono font-semibold text-[#134E4A]">
              +{formatRupees(yourPath.savingsInterestEarned)}
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-[#57534E]">Credit Card Interest (42% APR)</dt>
            <dd className="font-mono font-semibold text-[#B43E1B]">
              -{formatRupees(yourPath.creditInterestPaid)}
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-[#57534E]">Remaining Unpaid Card Debt</dt>
            <dd className="font-mono font-semibold text-[#B43E1B]">
              -{formatRupees(yourPath.remainingCreditDebt)}
            </dd>
          </div>
          <div className="flex justify-between pt-2.5 border-t border-[#E5E0D8] text-base">
            <dt className="font-bold text-[#1C1917]">Projected 1-Year Net</dt>
            <dd
              className={`font-mono font-bold ${
                yourPath.projectedOneYearNet < 0 ? 'text-[#B43E1B]' : 'text-[#134E4A]'
              }`}
            >
              {formatRupees(yourPath.projectedOneYearNet)}
            </dd>
          </div>
        </dl>
      </div>

      {/* Optimal Smart Path */}
      <div className="rounded-2xl border border-[#134E4A]/30 bg-[#EBF5F3]/70 p-5 space-y-3 shadow-sm">
        <div className="flex items-center justify-between border-b border-[#134E4A]/20 pb-3">
          <h3 className="font-display font-bold text-lg text-[#134E4A] flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
            Optimal Smart Path
          </h3>
        </div>

        <dl className="space-y-2.5 text-sm">
          <div className="flex justify-between">
            <dt className="text-[#57534E]">Month-End Cash Buffer</dt>
            <dd className="font-mono font-semibold text-[#1C1917]">
              {formatRupees(optimalPath.endingWallet)}
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-[#57534E]">12-Mo SIP Corpus (₹2,500/mo)</dt>
            <dd className="font-mono font-semibold text-[#134E4A]">
              +{formatRupees(optimalPath.savingsFinalValue)}
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-[#57534E]">Compounding Interest Earned</dt>
            <dd className="font-mono font-semibold text-[#134E4A]">
              +{formatRupees(optimalPath.savingsInterestEarned)}
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-[#57534E]">Credit Card Interest Paid</dt>
            <dd className="font-mono font-semibold text-[#134E4A]">₹0</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-[#57534E]">UPI Fraud Losses</dt>
            <dd className="font-mono font-semibold text-[#134E4A]">₹0</dd>
          </div>
          <div className="flex justify-between pt-2.5 border-t border-[#134E4A]/20 text-base">
            <dt className="font-bold text-[#134E4A]">Optimal 1-Year Net</dt>
            <dd className="font-mono font-bold text-[#134E4A]">
              {formatRupees(optimalPath.projectedOneYearNet)}
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
