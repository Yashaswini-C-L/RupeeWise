import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CreditCard,
  GraduationCap,
  Briefcase,
  ShieldCheck,
  Sliders,
  Sparkles,
} from 'lucide-react';
import { PERSONAS } from '@shared/financialConstants.js';
import { useGame } from '../context/GameContext.js';
import { formatRupees } from '../utils/formatCurrency.js';

export default function Home() {
  const { personaId, startNewSimulation, openJargon } = useGame();
  const [chosenPersona, setChosenPersona] = useState(personaId);
  const [starting, setStarting] = useState(false);
  const navigate = useNavigate();

  const handleStart = async (targetPersona = chosenPersona) => {
    setStarting(true);
    try {
      await startNewSimulation(targetPersona);
      navigate('/simulation');
    } finally {
      setStarting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-12">
      {/* Hero Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 space-y-5">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#EBF5F3] border border-[#134E4A]/20 text-[#134E4A] text-xs font-bold tracking-wide uppercase">
            <Sparkles className="w-3.5 h-3.5 text-[#E09F3E]" aria-hidden="true" />
            60-Second Financial Literacy &amp; UPI Safety Simulator
          </div>

          <h1 className="font-display font-bold text-3xl sm:text-5xl text-[#1C1917] leading-[1.12] tracking-tight">
            Survive Your First Paycheck Before Real Money Is on the Line.
          </h1>

          <p className="text-base sm:text-lg text-[#57534E] leading-relaxed max-w-2xl">
            Step through 5 real-world money moments across a 30-day cycle—weekend budget
            crunches, suspicious UPI QR requests, credit card{' '}
            <button
              type="button"
              onClick={() => openJargon('Minimum Due')}
              className="jargon-trigger"
            >
              Minimum Due
            </button>{' '}
            traps, and{' '}
            <button
              type="button"
              onClick={() => openJargon('Compounding')}
              className="jargon-trigger"
            >
              Compounding
            </button>
            —then fast-forward 1 year to see the rupee impact.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 pt-1">
            <button
              type="button"
              disabled={starting}
              onClick={() => handleStart(chosenPersona)}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#134E4A] hover:bg-[#0F3D39] text-white font-semibold text-base transition-colors min-h-[48px] shadow-sm disabled:opacity-60"
            >
              <span>{starting ? 'Preparing Passbook...' : 'Start 30-Day Simulation'}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>

            <Link
              to="/sandbox"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white border border-[#E5E0D8] hover:border-[#134E4A] text-[#1C1917] font-semibold text-base transition-colors min-h-[48px]"
            >
              <Sliders className="w-4 h-4 text-[#134E4A]" aria-hidden="true" />
              <span>Open What-If Sandbox</span>
            </Link>
          </div>
        </div>

        {/* Persona Picker Card */}
        <div className="lg:col-span-5 passbook-surface rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="border-b border-[#E5E0D8] pb-3">
            <p className="text-xs font-bold uppercase tracking-wider text-[#57534E]">
              Step 1 • Choose Your Starting Persona
            </p>
            <h2 className="font-display font-bold text-xl text-[#1C1917] mt-0.5">
              Select Your Monthly Wallet
            </h2>
          </div>

          <div className="space-y-3">
            {Object.values(PERSONAS).map((item) => {
              const isSelected = chosenPersona === item.id;
              const Icon = item.id === 'hosteller' ? GraduationCap : Briefcase;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setChosenPersona(item.id)}
                  className={`w-full text-left rounded-2xl border p-4 transition-all min-h-[48px] ${
                    isSelected
                      ? 'border-[#134E4A] bg-[#EBF5F3] ring-2 ring-[#134E4A]/20'
                      : 'border-[#E5E0D8] bg-[#F8F6F1]/70 hover:border-[#134E4A]/60'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                          isSelected
                            ? 'bg-[#134E4A] text-white'
                            : 'bg-white border border-[#E5E0D8] text-[#134E4A]'
                        }`}
                      >
                        <Icon className="w-5 h-5" aria-hidden="true" />
                      </span>
                      <div>
                        <span className="block font-bold text-base text-[#1C1917]">
                          {item.name}
                        </span>
                        <span className="block text-xs text-[#57534E]">{item.fixedExpensesNote}</span>
                      </div>
                    </div>

                    <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-full bg-white border border-[#E5E0D8] text-[#134E4A] shrink-0">
                      {item.badge}
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-[#57534E] mt-2.5 leading-relaxed">
                    {item.description}
                  </p>

                  <div className="mt-3 pt-2.5 border-t border-[#E5E0D8]/80 flex flex-wrap gap-3 text-xs font-mono text-[#1C1917]">
                    <span>Wallet: {formatRupees(item.startingWallet)}</span>
                    <span>•</span>
                    <span>Card Limit: {formatRupees(item.creditLimit)}</span>
                    <span>•</span>
                    <span>Score: 720</span>
                  </div>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            disabled={starting}
            onClick={() => handleStart(chosenPersona)}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#134E4A] hover:bg-[#0F3D39] text-white font-semibold text-sm transition-colors min-h-[48px]"
          >
            <span>Play as {PERSONAS[chosenPersona].name}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* Three Core Pillars */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
        <div className="passbook-surface rounded-2xl p-5 space-y-2.5">
          <span className="w-10 h-10 rounded-xl bg-[#EBF5F3] text-[#134E4A] flex items-center justify-center">
            <CreditCard className="w-5 h-5" aria-hidden="true" />
          </span>
          <h3 className="font-display font-bold text-lg text-[#1C1917]">
            30-Day Real Decisions
          </h3>
          <p className="text-sm text-[#57534E] leading-relaxed">
            Face 5 phone-notification dilemmas from Day 3 to Day 27 covering budgeting, credit
            cards, SIPs, and unexpected repairs.
          </p>
        </div>

        <div className="passbook-surface rounded-2xl p-5 space-y-2.5">
          <span className="w-10 h-10 rounded-xl bg-[#FEF2EE] text-[#B43E1B] flex items-center justify-center">
            <ShieldCheck className="w-5 h-5" aria-hidden="true" />
          </span>
          <h3 className="font-display font-bold text-lg text-[#1C1917]">
            UPI Fraud Defense
          </h3>
          <p className="text-sm text-[#57534E] leading-relaxed">
            Learn why a UPI PIN only debits money—never receives it—and get exact Helpline 1930
            recovery steps if a trap catches you.
          </p>
        </div>

        <div className="passbook-surface rounded-2xl p-5 space-y-2.5">
          <span className="w-10 h-10 rounded-xl bg-[#FEF8EC] text-[#925E12] flex items-center justify-center">
            <BookOpen className="w-5 h-5" aria-hidden="true" />
          </span>
          <h3 className="font-display font-bold text-lg text-[#1C1917]">
            Zero-Jargon Passbook
          </h3>
          <p className="text-sm text-[#57534E] leading-relaxed">
            Tap any dotted marigold term like APR, CIBIL Utilization, or Index SIP for a ≤30-word
            plain-English explanation and analogy.
          </p>
        </div>
      </section>
    </div>
  );
}
