import React from 'react';
import { Gauge, ShieldCheck, Wallet } from 'lucide-react';
import { useGame } from '../../context/GameContext.js';
import { useAnimatedNumber } from '../../hooks/useAnimatedNumber.js';
import { formatDelta, formatRupees } from '../../utils/formatCurrency.js';

function DeltaBadge({ value, isCurrency = false, suffix = '' }) {
  if (!value) return null;
  const isPositive = value > 0;
  const label = isCurrency ? formatRupees(value, { signed: true }) : formatDelta(value, suffix);

  return (
    <span
      className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] sm:text-[11px] font-mono font-bold tabular-nums shrink-0 ${
        isPositive
          ? 'bg-[#EBF5F3] text-[#134E4A] border border-[#134E4A]/20'
          : 'bg-[#FEF2EE] text-[#B43E1B] border border-[#D95D39]/25'
      }`}
    >
      {label}
    </span>
  );
}

export default function LiveHud({ sticky = false }) {
  const {
    persona,
    personaDetails,
    currentDay,
    wallet,
    creditScore,
    safetyScore,
    creditDebt,
    lastDeltas,
  } = useGame();

  const animatedWallet = useAnimatedNumber(wallet);
  const animatedCredit = useAnimatedNumber(creditScore);
  const animatedSafety = useAnimatedNumber(safetyScore);

  const creditPercent = Math.round(((creditScore - 300) / 600) * 100);
  const walletIsLow = wallet < 1500;
  const creditIsRisk = creditScore < 680;
  const safetyIsRisk = safetyScore < 70;
  const startingWallet = persona ? personaDetails.startingWallet : 0;

  return (
    <section
      aria-label="Live financial health meters"
      className={`${
        sticky ? 'sticky top-[68px] z-20' : ''
      } bg-[#F8F6F1]/95 backdrop-blur border-b border-[#E5E0D8] py-2.5 sm:py-3`}
    >
      <div className="max-w-6xl mx-auto px-3 sm:px-6 space-y-2">
        <div className="hidden sm:flex items-center justify-between text-xs text-[#57534E]">
          <span className="font-semibold">
            Active Persona:{' '}
            <strong className="text-[#1C1917]">
              {persona ? personaDetails.name : 'Not Selected'}
            </strong>
          </span>
          <span className="font-mono font-semibold text-[#134E4A]">
            Simulated Day {currentDay} of 30
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2 sm:gap-4">
          {/* Wallet Cash */}
          <div className="bg-white border border-[#E5E0D8] rounded-xl px-2.5 py-2 sm:px-4 sm:py-3 shadow-sm min-w-0">
            <div className="flex items-center justify-between gap-1 mb-1">
              <span className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-semibold text-[#57534E] min-w-0">
                <Wallet className="w-3.5 h-3.5 text-[#134E4A] shrink-0" aria-hidden="true" />
                <span className="truncate">Wallet</span>
              </span>
              {lastDeltas && <DeltaBadge value={lastDeltas.walletDelta} isCurrency />}
            </div>
            <div className="flex items-baseline justify-between gap-1">
              <span
                className={`font-mono font-bold text-sm sm:text-xl tabular-nums truncate ${
                  walletIsLow ? 'text-[#B43E1B]' : 'text-[#1C1917]'
                }`}
              >
                {formatRupees(animatedWallet)}
              </span>
              <span className="hidden lg:inline text-[11px] text-[#57534E] shrink-0">
                / {formatRupees(startingWallet)}
              </span>
            </div>
            {creditDebt > 0 && (
              <p className="text-[10px] sm:text-[11px] font-medium text-[#B43E1B] mt-0.5 truncate">
                Card Debt: {formatRupees(creditDebt)}
              </p>
            )}
          </div>

          {/* Credit Score */}
          <div className="bg-white border border-[#E5E0D8] rounded-xl px-2.5 py-2 sm:px-4 sm:py-3 shadow-sm min-w-0">
            <div className="flex items-center justify-between gap-1 mb-1">
              <span className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-semibold text-[#57534E] min-w-0">
                <Gauge className="w-3.5 h-3.5 text-[#134E4A] shrink-0" aria-hidden="true" />
                <span className="truncate">Credit</span>
              </span>
              {lastDeltas && <DeltaBadge value={lastDeltas.creditScoreDelta} />}
            </div>
            <div className="flex items-baseline justify-between gap-1">
              <span
                className={`font-mono font-bold text-sm sm:text-xl tabular-nums ${
                  creditIsRisk ? 'text-[#B43E1B]' : 'text-[#134E4A]'
                }`}
              >
                {animatedCredit}
              </span>
              <span className="hidden sm:inline text-[11px] text-[#57534E]">300–900</span>
            </div>
            <div className="w-full h-1.5 bg-[#E5E0D8] rounded-full overflow-hidden mt-1.5">
              <div
                className={`h-full transition-all duration-300 ${
                  creditIsRisk ? 'bg-[#D95D39]' : 'bg-[#134E4A]'
                }`}
                style={{ width: `${Math.max(5, Math.min(100, creditPercent))}%` }}
              />
            </div>
          </div>

          {/* Safety Shield */}
          <div className="bg-white border border-[#E5E0D8] rounded-xl px-2.5 py-2 sm:px-4 sm:py-3 shadow-sm min-w-0">
            <div className="flex items-center justify-between gap-1 mb-1">
              <span className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-semibold text-[#57534E] min-w-0">
                <ShieldCheck className="w-3.5 h-3.5 text-[#134E4A] shrink-0" aria-hidden="true" />
                <span className="truncate">Safety</span>
              </span>
              {lastDeltas && <DeltaBadge value={lastDeltas.safetyDelta} suffix="%" />}
            </div>
            <div className="flex items-baseline justify-between gap-1">
              <span
                className={`font-mono font-bold text-sm sm:text-xl tabular-nums ${
                  safetyIsRisk ? 'text-[#B43E1B]' : 'text-[#134E4A]'
                }`}
              >
                {animatedSafety}%
              </span>
              <span className="hidden sm:inline text-[11px] text-[#57534E]">UPI Guard</span>
            </div>
            <div className="w-full h-1.5 bg-[#E5E0D8] rounded-full overflow-hidden mt-1.5">
              <div
                className={`h-full transition-all duration-300 ${
                  safetyIsRisk ? 'bg-[#D95D39]' : 'bg-[#134E4A]'
                }`}
                style={{ width: `${Math.max(4, Math.min(100, safetyScore))}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
