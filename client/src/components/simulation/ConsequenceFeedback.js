import React from 'react';
import { AlertTriangle, ArrowRight, CheckCircle2, Info, Sparkles } from 'lucide-react';
import JargonText from './JargonText.js';
import { formatDelta, formatRupees } from '../../utils/formatCurrency.js';

const OUTCOME_STYLES = {
  smart: {
    container: 'bg-[#EBF5F3] border-[#134E4A]/30',
    badge: 'bg-[#134E4A] text-white',
    label: 'Smart Financial Move',
    icon: CheckCircle2,
  },
  caution: {
    container: 'bg-[#FEF8EC] border-[#E09F3E]/45',
    badge: 'bg-[#925E12] text-white',
    label: 'Caution: Hidden Cost',
    icon: Info,
  },
  risk: {
    container: 'bg-[#FEF2EE] border-[#D95D39]/35',
    badge: 'bg-[#B43E1B] text-white',
    label: 'High-Risk Financial Trap',
    icon: AlertTriangle,
  },
};

export default function ConsequenceFeedback({
  option,
  isLastScenario,
  isProjecting,
  onNext,
  onFastForward,
}) {
  const style = OUTCOME_STYLES[option.outcomeType] || OUTCOME_STYLES.caution;
  const Icon = style.icon;
  const creditDelta = option.creditDelta ?? option.creditScoreDelta ?? 0;
  const explanationText = option.explanation || option.takeaway || '';

  return (
    <div
      className={`mt-5 rounded-2xl border p-4 sm:p-5 transition-all ${style.container}`}
      role="status"
      aria-live="polite"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${style.badge}`}
        >
          <Icon className="w-3.5 h-3.5" aria-hidden="true" />
          {style.label}
        </span>

        <div className="flex flex-wrap items-center gap-1.5 text-xs font-mono font-bold tabular-nums">
          {option.walletDelta !== 0 && (
            <span
              className={`px-2 py-0.5 rounded bg-white border border-[#E5E0D8] ${
                option.walletDelta > 0 ? 'text-[#134E4A]' : 'text-[#B43E1B]'
              }`}
            >
              Wallet {formatRupees(option.walletDelta, { signed: true })}
            </span>
          )}
          {option.creditDebtDelta > 0 && (
            <span className="px-2 py-0.5 rounded bg-white border border-[#E5E0D8] text-[#B43E1B]">
              Debt +{formatRupees(option.creditDebtDelta)}
            </span>
          )}
          {creditDelta !== 0 && (
            <span
              className={`px-2 py-0.5 rounded bg-white border border-[#E5E0D8] ${
                creditDelta > 0 ? 'text-[#134E4A]' : 'text-[#B43E1B]'
              }`}
            >
              Credit {formatDelta(creditDelta)}
            </span>
          )}
          {option.safetyDelta !== 0 && (
            <span
              className={`px-2 py-0.5 rounded bg-white border border-[#E5E0D8] ${
                option.safetyDelta > 0 ? 'text-[#134E4A]' : 'text-[#B43E1B]'
              }`}
            >
              Safety {formatDelta(option.safetyDelta, '%')}
            </span>
          )}
        </div>
      </div>

      <p className="text-sm sm:text-[15px] leading-relaxed text-[#1C1917] font-medium">
        <JargonText text={explanationText} />
      </p>

      <div className="mt-4 flex justify-end">
        {isLastScenario ? (
          <button
            type="button"
            disabled={isProjecting}
            onClick={onFastForward}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#134E4A] hover:bg-[#0F3D39] text-white font-semibold text-sm sm:text-base transition-colors min-h-[48px] disabled:opacity-60"
          >
            <Sparkles className="w-4 h-4 text-[#E09F3E]" aria-hidden="true" />
            <span>{isProjecting ? 'Calculating 1-Year Path...' : 'Fast-Forward 1 Year'}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onNext}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#134E4A] hover:bg-[#0F3D39] text-white font-semibold text-sm sm:text-base transition-colors min-h-[48px]"
          >
            <span>Continue Month</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}
