import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sliders } from 'lucide-react';
import SavingsSliderCard from '../components/sandbox/SavingsSliderCard.js';
import DebtTrapSliderCard from '../components/sandbox/DebtTrapSliderCard.js';

export default function Sandbox() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#134E4A]">
            <Sliders className="w-4 h-4" aria-hidden="true" />
            Interactive Financial Calculator
          </span>
          <h1 className="font-display font-bold text-2xl sm:text-4xl text-[#1C1917]">
            ‘What-If’ Money Sandbox
          </h1>
          <p className="text-sm sm:text-base text-[#57534E]">
            Test how steady monthly investing compounds in your favor—and how paying only Minimum
            Due on a credit card silently bleeds interest at ~42% APR.
          </p>
        </div>

        <Link
          to="/simulation"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#134E4A] hover:bg-[#0F3D39] text-white text-sm font-semibold min-h-[44px] shrink-0"
        >
          <span>Back to 30-Day Sim</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </div>

      {/* Responsive side-by-side slider cards on tablet & desktop */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <SavingsSliderCard />
        <DebtTrapSliderCard />
      </div>
    </div>
  );
}
