import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, PlayCircle, Sliders, Sparkles } from 'lucide-react';
import { useGame } from '../context/GameContext.js';
import LiveHud from '../components/common/LiveHud.js';
import HealthGauge from '../components/dashboard/HealthGauge.js';
import DecisionLedger from '../components/dashboard/DecisionLedger.js';

export default function Dashboard() {
  const { personaDetails, decisionHistory, isCompleted, yearProjection } = useGame();

  return (
    <div>
      <LiveHud />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#57534E]">
              Personal Passbook Overview
            </p>
            <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#1C1917]">
              {personaDetails.name} — Monthly Ledger
            </h1>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link
              to="/simulation"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#134E4A] hover:bg-[#0F3D39] text-white text-sm font-semibold min-h-[44px]"
            >
              <PlayCircle className="w-4 h-4" aria-hidden="true" />
              <span>{isCompleted ? 'Review Simulation' : 'Continue 30-Day Sim'}</span>
            </Link>

            {yearProjection ? (
              <Link
                to="/results"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#FEF8EC] border border-[#E09F3E]/60 text-[#1C1917] text-sm font-semibold min-h-[44px]"
              >
                <Sparkles className="w-4 h-4 text-[#925E12]" aria-hidden="true" />
                <span>View 1-Year Results</span>
              </Link>
            ) : (
              <Link
                to="/sandbox"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-[#E5E0D8] hover:border-[#134E4A] text-[#1C1917] text-sm font-semibold min-h-[44px]"
              >
                <Sliders className="w-4 h-4 text-[#134E4A]" aria-hidden="true" />
                <span>What-If Sandbox</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7">
            <DecisionLedger decisions={decisionHistory} />
          </div>
          <div className="lg:col-span-5">
            <HealthGauge />
          </div>
        </div>
      </div>
    </div>
  );
}
