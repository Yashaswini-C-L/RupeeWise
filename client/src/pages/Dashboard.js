import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarDays,
  CreditCard,
  PiggyBank,
  PlayCircle,
  RotateCcw,
  Sliders,
  Sparkles,
} from 'lucide-react';
import { useGame } from '../context/GameContext.js';
import LiveHud from '../components/common/LiveHud.js';
import HealthGauge from '../components/dashboard/HealthGauge.js';
import DecisionLedger from '../components/dashboard/DecisionLedger.js';
import { formatRupees } from '../utils/formatCurrency.js';

export default function Dashboard() {
  const {
    personaDetails,
    currentDay,
    creditLimit,
    monthlySip,
    creditDebt,
    choices,
    completed,
    yearProjection,
    resetSimulation,
  } = useGame();

  return (
    <div>
      <LiveHud />

      <div className="rw-page-container space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="rw-eyebrow">Personal Passbook Overview</p>
            <h1 className="rw-heading-lg mt-0.5">{personaDetails.name} — Monthly Ledger</h1>
          </div>

          <div className="flex flex-col sm:flex-row flex-wrap gap-2.5">
            <Link to="/simulation" className="rw-btn-primary">
              <PlayCircle className="w-4 h-4" aria-hidden="true" />
              <span>{completed ? 'Review Simulation' : 'Continue Simulation'}</span>
            </Link>

            {yearProjection || completed ? (
              <Link to="/results" className="rw-btn-highlight">
                <Sparkles className="w-4 h-4 text-[#925E12]" aria-hidden="true" />
                <span>View Results</span>
              </Link>
            ) : (
              <Link to="/sandbox" className="rw-btn-secondary">
                <Sliders className="w-4 h-4 text-[#134E4A]" aria-hidden="true" />
                <span>What-If Sandbox</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            )}

            <button type="button" onClick={resetSimulation} className="rw-btn-secondary">
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Reset Month</span>
            </button>
          </div>
        </div>

        {/* Summary Metrics Strip */}
        <section
          aria-label="Account summary metrics"
          className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4"
        >
          <div className="rw-card p-4 space-y-1">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#57534E]">
              <CalendarDays className="w-3.5 h-3.5 text-[#134E4A]" aria-hidden="true" />
              Cycle Progress
            </span>
            <p className="font-mono font-bold text-lg sm:text-xl text-[#1C1917] tabular-nums">
              Day {currentDay} / 30
            </p>
            <p className="text-[11px] text-[#57534E]">
              {completed ? 'All 5 cards completed' : `${choices.length} of 5 decisions made`}
            </p>
          </div>

          <div className="rw-card p-4 space-y-1">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#57534E]">
              <CreditCard className="w-3.5 h-3.5 text-[#134E4A]" aria-hidden="true" />
              Starter Credit Limit
            </span>
            <p className="font-mono font-bold text-lg sm:text-xl text-[#1C1917] tabular-nums">
              {formatRupees(creditLimit)}
            </p>
            <p className="text-[11px] text-[#57534E]">
              Unpaid balance: {formatRupees(creditDebt)}
            </p>
          </div>

          <div className="rw-card p-4 space-y-1">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#57534E]">
              <PiggyBank className="w-3.5 h-3.5 text-[#134E4A]" aria-hidden="true" />
              Automated SIP
            </span>
            <p className="font-mono font-bold text-lg sm:text-xl text-[#134E4A] tabular-nums">
              {formatRupees(monthlySip)} / mo
            </p>
            <p className="text-[11px] text-[#57534E]">Recurring wealth habit</p>
          </div>

          <div className="rw-card p-4 space-y-1">
            <span className="text-xs font-semibold text-[#57534E] block">Status</span>
            <p className="font-display font-bold text-base sm:text-lg text-[#1C1917]">
              {completed ? 'Ready for 1-Year View' : 'Simulation Active'}
            </p>
            <Link
              to={completed ? '/results' : '/simulation'}
              className="text-xs font-semibold text-[#134E4A] underline-offset-2 hover:underline inline-block"
            >
              {completed ? 'Open 1-Year Results →' : 'Resume Day ' + currentDay + ' →'}
            </Link>
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7">
            <DecisionLedger decisions={choices} />
          </div>
          <div className="lg:col-span-5">
            <HealthGauge />
          </div>
        </div>
      </div>
    </div>
  );
}
