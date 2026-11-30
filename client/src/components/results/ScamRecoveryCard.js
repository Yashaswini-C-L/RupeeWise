import React from 'react';
import { PhoneCall, ShieldAlert } from 'lucide-react';

export default function ScamRecoveryCard({ steps = [] }) {
  if (!steps || steps.length === 0) return null;

  return (
    <section className="rounded-3xl border-2 border-[#D95D39] bg-[#FEF2EE] p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="w-10 h-10 rounded-xl bg-[#D95D39] text-white flex items-center justify-center shrink-0">
            <ShieldAlert className="w-5 h-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#B43E1B]">
              Day 8 UPI Scam Incident Detected
            </p>
            <h3 className="font-display font-bold text-lg sm:text-xl text-[#1C1917]">
              Immediate Fraud Recovery Action Plan
            </h3>
          </div>
        </div>

        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#D95D39] text-white font-mono font-bold text-sm">
          <PhoneCall className="w-4 h-4" aria-hidden="true" />
          <span>Helpline 1930</span>
        </div>
      </div>

      <ol className="space-y-2.5 list-decimal list-inside text-sm text-[#1C1917]">
        {steps.map((step, index) => (
          <li key={index} className="leading-relaxed font-medium">
            {step}
          </li>
        ))}
      </ol>
    </section>
  );
}
