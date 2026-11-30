import React from 'react';
import { CheckCircle2, AlertTriangle, Info } from 'lucide-react';
import { formatRupees } from '../../utils/formatCurrency.js';

export default function DecisionLedger({ decisions = [] }) {
  if (decisions.length === 0) {
    return (
      <div className="passbook-surface rounded-2xl p-6 text-center space-y-2">
        <p className="font-display font-bold text-lg text-[#1C1917]">No Passbook Entries Yet</p>
        <p className="text-sm text-[#57534E]">
          Make decisions in the 30-Day Simulation to see every rupee and credit impact recorded in
          your passbook ledger.
        </p>
      </div>
    );
  }

  return (
    <div className="passbook-surface rounded-2xl overflow-hidden">
      <div className="px-5 py-3.5 border-b border-[#E5E0D8] bg-[#F8F6F1] flex items-center justify-between">
        <h3 className="font-display font-bold text-base sm:text-lg text-[#1C1917]">
          30-Day Passbook Ledger
        </h3>
        <span className="text-xs font-mono font-semibold text-[#57534E]">
          {decisions.length} / 5 Logged
        </span>
      </div>

      <div className="divide-y divide-[#E5E0D8] passbook-ledger-bg">
        {decisions.map((item) => {
          const Icon =
            item.outcomeType === 'smart'
              ? CheckCircle2
              : item.outcomeType === 'risk'
              ? AlertTriangle
              : Info;
          const tone =
            item.outcomeType === 'smart'
              ? 'text-[#134E4A]'
              : item.outcomeType === 'risk'
              ? 'text-[#B43E1B]'
              : 'text-[#925E12]';

          return (
            <div
              key={item.scenarioId}
              className="px-4 sm:px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-white/85"
            >
              <div className="flex items-start gap-3">
                <Icon className={`w-5 h-5 shrink-0 mt-0.5 ${tone}`} aria-hidden="true" />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-[#F8F6F1] border border-[#E5E0D8] text-[#1C1917]">
                      Day {item.day}
                    </span>
                    <span className="text-xs font-semibold text-[#57534E]">{item.pillar}</span>
                  </div>
                  <p className="text-sm font-semibold text-[#1C1917] mt-1">{item.optionLabel}</p>
                </div>
              </div>

              <div className="flex items-center gap-3 pl-8 sm:pl-0 font-mono text-xs sm:text-sm font-bold tabular-nums shrink-0">
                <span className={item.walletDelta < 0 ? 'text-[#B43E1B]' : 'text-[#134E4A]'}>
                  {item.walletDelta === 0
                    ? '₹0 cash'
                    : formatRupees(item.walletDelta, { signed: true })}
                </span>
                <span className="text-[#57534E] text-xs">
                  Bal: {formatRupees(item.walletAfter)}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
