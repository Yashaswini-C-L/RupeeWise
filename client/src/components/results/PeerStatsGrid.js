import React from 'react';
import { Users } from 'lucide-react';
import { formatRupees } from '../../utils/formatCurrency.js';

export default function PeerStatsGrid({ stats }) {
  if (!stats) return null;

  return (
    <section className="passbook-surface rounded-3xl p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Users className="w-5 h-5 text-[#134E4A]" aria-hidden="true" />
          <h3 className="font-display font-bold text-xl text-[#1C1917]">
            Live Peer Benchmarks
          </h3>
        </div>
        <span className="text-xs font-mono font-semibold px-2.5 py-1 rounded-full bg-[#F8F6F1] border border-[#E5E0D8] text-[#57534E]">
          {stats.totalRuns} simulations recorded
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-2xl border border-[#E5E0D8] bg-[#FEF2EE] p-4">
          <p className="text-xs font-semibold text-[#57534E]">Fell for Day 8 QR Scam</p>
          <p className="font-mono font-bold text-2xl text-[#B43E1B] mt-1 tabular-nums">
            {stats.scamFallenPercent}%
          </p>
          <p className="text-[11px] text-[#57534E] mt-1">of players scanned &amp; entered PIN</p>
        </div>

        <div className="rounded-2xl border border-[#E5E0D8] bg-[#FEF8EC] p-4">
          <p className="text-xs font-semibold text-[#57534E]">Minimum Due Trap</p>
          <p className="font-mono font-bold text-2xl text-[#925E12] mt-1 tabular-nums">
            {stats.minimumDueTrapPercent}%
          </p>
          <p className="text-[11px] text-[#57534E] mt-1">rolled balances at ~42% APR</p>
        </div>

        <div className="rounded-2xl border border-[#E5E0D8] bg-[#EBF5F3] p-4">
          <p className="text-xs font-semibold text-[#57534E]">Avg. 1-Year Net Worth</p>
          <p className="font-mono font-bold text-2xl text-[#134E4A] mt-1 tabular-nums">
            {formatRupees(stats.averageOneYearNetWorth)}
          </p>
          <p className="text-[11px] text-[#57534E] mt-1">across all simulated runs</p>
        </div>

        <div className="rounded-2xl border border-[#E5E0D8] bg-[#F8F6F1] p-4">
          <p className="text-xs font-semibold text-[#57534E]">Avg. Credit Score</p>
          <p className="font-mono font-bold text-2xl text-[#1C1917] mt-1 tabular-nums">
            {stats.averageCreditScore}
          </p>
          <p className="text-[11px] text-[#57534E] mt-1">
            Avg. Safety Shield: {stats.averageSafetyScore}%
          </p>
        </div>
      </div>
    </section>
  );
}
