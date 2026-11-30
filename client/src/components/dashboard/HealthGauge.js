import React from 'react';
import { BookOpen, CreditCard, PiggyBank, ShieldAlert, ShieldCheck } from 'lucide-react';
import { JARGON_TERMS } from '@shared/financialConstants.js';
import { useGame } from '../../context/GameContext.js';
import { formatRupees } from '../../utils/formatCurrency.js';

export default function HealthGauge() {
  const {
    personaDetails,
    creditLimit,
    wallet,
    creditDebt,
    creditScore,
    safetyScore,
    monthlySip,
    openJargon,
  } = useGame();

  const effectiveLimit = creditLimit || personaDetails.creditLimit;
  const utilization = effectiveLimit
    ? Math.min(100, Math.round((creditDebt / effectiveLimit) * 100))
    : 0;

  return (
    <div className="space-y-4">
      <div className="passbook-surface rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between gap-2 border-b border-[#E5E0D8] pb-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#57534E]">
              Passbook Health Panel
            </p>
            <h3 className="font-display font-bold text-lg text-[#1C1917]">
              {personaDetails.name}
            </h3>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-[#EBF5F3] text-[#134E4A] font-mono text-xs font-bold">
            {personaDetails.badge}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="rounded-xl bg-[#F8F6F1] border border-[#E5E0D8] p-3">
            <span className="text-xs text-[#57534E] block">Cash Balance</span>
            <span
              className={`font-mono font-bold text-base tabular-nums ${
                wallet < 1000 ? 'text-[#B43E1B]' : 'text-[#1C1917]'
              }`}
            >
              {formatRupees(wallet)}
            </span>
          </div>

          <div className="rounded-xl bg-[#F8F6F1] border border-[#E5E0D8] p-3">
            <span className="text-xs text-[#57534E] block">Active Monthly SIP</span>
            <span className="font-mono font-bold text-base text-[#134E4A] tabular-nums inline-flex items-center gap-1">
              <PiggyBank className="w-4 h-4" aria-hidden="true" />
              {formatRupees(monthlySip)}
            </span>
          </div>
        </div>

        {/* CIBIL Utilization Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-[#1C1917] inline-flex items-center gap-1.5">
              <CreditCard className="w-3.5 h-3.5 text-[#57534E]" aria-hidden="true" />
              Credit Limit Used ({utilization}%)
            </span>
            <span className="font-mono text-[#57534E] tabular-nums">
              {formatRupees(creditDebt)} / {formatRupees(effectiveLimit)}
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-[#E5E0D8] overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${
                utilization > 30 ? 'bg-[#D95D39]' : 'bg-[#134E4A]'
              }`}
              style={{ width: `${Math.max(utilization > 0 ? 4 : 0, utilization)}%` }}
            />
          </div>
          <p className="text-[11px] text-[#57534E]">
            Keep{' '}
            <button
              type="button"
              onClick={() => openJargon('CIBIL Utilization')}
              className="jargon-trigger text-[11px]"
            >
              CIBIL Utilization
            </button>{' '}
            below 30% to protect your {creditScore} score.
          </p>
        </div>

        {/* Digital Safety Note */}
        <div
          className={`rounded-xl border px-3 py-2.5 text-xs flex items-center gap-2 ${
            safetyScore < 70
              ? 'bg-[#FEF2EE] border-[#D95D39]/30 text-[#B43E1B]'
              : 'bg-[#EBF5F3] border-[#134E4A]/20 text-[#134E4A]'
          }`}
        >
          {safetyScore < 70 ? (
            <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
          ) : (
            <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
          )}
          <span className="font-medium">
            {safetyScore < 70
              ? `Safety Shield dropped to ${safetyScore}% after UPI phishing exposure.`
              : `Safety Shield strong at ${safetyScore}% — zero UPI fraud hits.`}
          </span>
        </div>
      </div>

      {/* Persistent Desktop Jargon Quick-Panel */}
      <div className="passbook-surface rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-[#925E12]" aria-hidden="true" />
          <h3 className="font-display font-bold text-base text-[#1C1917]">
            Quick Jargon Buster
          </h3>
        </div>
        <p className="text-xs text-[#57534E]">
          Tap any dotted marigold term inside scenarios or select a term below for an instant
          plain-English explanation.
        </p>
        <div className="flex flex-wrap gap-1.5">
          {JARGON_TERMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => openJargon(item)}
              className="px-2.5 py-1.5 rounded-lg bg-[#FEF8EC] border border-[#E09F3E]/45 text-xs font-semibold text-[#1C1917] hover:bg-[#E09F3E]/25 transition-colors"
            >
              {item.term}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
