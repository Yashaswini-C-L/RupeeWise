import React from 'react';
import { PhoneCall, ShieldAlert } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-[#E5E0D8] bg-white/75">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#57534E]">
        <div className="space-y-1 max-w-2xl">
          <p className="font-semibold text-[#1C1917]">
            RupeeWise: Survive Your First Paycheck
          </p>
          <p>
            Educational Disclaimer: RupeeWise is an interactive financial literacy simulation built
            for educational purposes only and does not constitute certified financial, tax, or
            investment advice.
          </p>
        </div>

        <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#FEF2EE] border border-[#D95D39]/30 text-[#B43E1B] shrink-0">
          <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="font-medium flex items-center gap-1">
            UPI / Cyber Fraud Helpline:
            <strong className="inline-flex items-center gap-1 font-mono">
              <PhoneCall className="w-3.5 h-3.5" aria-hidden="true" /> 1930
            </strong>
          </span>
        </div>
      </div>
    </footer>
  );
}
