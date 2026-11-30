import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Info, PlayCircle, RotateCcw, Sliders, Sparkles } from 'lucide-react';
import { useGame } from '../context/GameContext.js';
import LiveHud from '../components/common/LiveHud.js';
import DecisionLedger from '../components/dashboard/DecisionLedger.js';
import YearComparisonBars from '../components/results/YearComparisonBars.js';
import PathBreakdownCards from '../components/results/PathBreakdownCards.js';
import ScamRecoveryCard from '../components/results/ScamRecoveryCard.js';
import PeerStatsGrid from '../components/results/PeerStatsGrid.js';

export default function Results() {
  const {
    persona,
    personaId,
    creditScore,
    safetyScore,
    yearProjection,
    peerStats,
    isProjecting,
    choices,
    fastForwardOneYear,
    refreshPeerStats,
    selectPersona,
  } = useGame();

  const navigate = useNavigate();
  const activePersonaKey = persona || personaId || 'hosteller';

  useEffect(() => {
    if (!peerStats) {
      refreshPeerStats();
    }
  }, [peerStats, refreshPeerStats]);

  const handlePlayOtherPersona = async () => {
    const nextPersona = activePersonaKey === 'hosteller' ? 'intern' : 'hosteller';
    await selectPersona(nextPersona);
    navigate('/simulation');
  };

  const handleReplay = async () => {
    await selectPersona(activePersonaKey);
    navigate('/simulation');
  };

  return (
    <div>
      <LiveHud />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {!yearProjection ? (
          <div className="passbook-surface rounded-3xl p-6 sm:p-8 text-center space-y-4 max-w-2xl mx-auto">
            <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#1C1917]">
              Ready to Fast-Forward 1 Year?
            </h1>
            <p className="text-sm sm:text-base text-[#57534E]">
              {choices.length === 0
                ? 'Complete the 5 scenarios (Day 3 to Day 27) in the 30-Day Simulation—or run a quick baseline projection using your current passbook state.'
                : `You have logged ${choices.length} of 5 monthly decisions. Finish Day 27 or preview your 1-year trajectory right now.`}
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
              <Link
                to="/simulation"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#134E4A] hover:bg-[#0F3D39] text-white font-semibold text-sm min-h-[48px]"
              >
                <PlayCircle className="w-4 h-4" aria-hidden="true" />
                <span>Go to 30-Day Simulation</span>
              </Link>
              <button
                type="button"
                disabled={isProjecting}
                onClick={fastForwardOneYear}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white border border-[#E5E0D8] hover:border-[#134E4A] text-[#1C1917] font-semibold text-sm min-h-[48px]"
              >
                <Sparkles className="w-4 h-4 text-[#E09F3E]" aria-hidden="true" />
                <span>{isProjecting ? 'Projecting...' : 'Project Current State Now'}</span>
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#134E4A]">
                  12-Month Consequence Report
                </p>
                <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#1C1917]">
                  Your First Year Fast-Forwarded
                </h1>
              </div>

              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={handleReplay}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-[#E5E0D8] hover:border-[#134E4A] text-sm font-semibold text-[#1C1917] min-h-[48px]"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  <span>Replay Month</span>
                </button>
                <button
                  type="button"
                  onClick={handlePlayOtherPersona}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#134E4A] hover:bg-[#0F3D39] text-white text-sm font-semibold min-h-[48px]"
                >
                  <span>
                    Try {activePersonaKey === 'hosteller' ? 'First-Job Intern' : 'College Hosteller'}
                  </span>
                </button>
              </div>
            </div>

            <ScamRecoveryCard steps={yearProjection.scamRecoverySteps} />

            <YearComparisonBars projection={yearProjection} />

            <PathBreakdownCards projection={yearProjection} />

            {/* Financial Decisions Summary */}
            <DecisionLedger decisions={choices} />

            {/* Educational Simulation Note for Credit Score & Projections */}
            <div
              role="note"
              className="rounded-2xl border border-[#E09F3E]/50 bg-[#FEF8EC] px-4 py-3.5 text-xs sm:text-sm text-[#1C1917] flex items-start gap-2.5"
            >
              <Info className="w-4 h-4 text-[#925E12] shrink-0 mt-0.5" aria-hidden="true" />
              <p className="leading-relaxed">
                <strong className="font-semibold">Simulation Disclaimer:</strong> Your ending
                Credit Score (<span className="font-mono font-bold">{creditScore}</span>) and Safety
                Shield (<span className="font-mono font-bold">{safetyScore}%</span>) are simplified
                educational metrics illustrating financial habits—not an official CIBIL score
                prediction, credit bureau calculation, or financial advice.
              </p>
            </div>

            <PeerStatsGrid stats={peerStats} />

            <div className="passbook-surface rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-display font-bold text-lg text-[#1C1917]">
                  Want to test different savings or credit numbers?
                </h3>
                <p className="text-sm text-[#57534E]">
                  Experiment with custom monthly SIPs and Minimum Due debt sliders in the Sandbox.
                </p>
              </div>
              <Link
                to="/sandbox"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#FEF8EC] border border-[#E09F3E]/60 text-[#1C1917] font-semibold text-sm hover:bg-[#E09F3E]/25 min-h-[48px] shrink-0"
              >
                <Sliders className="w-4 h-4 text-[#925E12]" aria-hidden="true" />
                <span>Open What-If Sandbox</span>
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
