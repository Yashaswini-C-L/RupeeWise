import React from 'react';
import { Check } from 'lucide-react';

export default function ScenarioTimeline({ scenarios, currentIndex, completedCount }) {
  return (
    <div className="bg-white border border-[#E5E0D8] rounded-2xl p-3 sm:p-4 shadow-sm">
      <div className="flex items-center justify-between text-xs font-semibold text-[#57534E] mb-2.5">
        <span>30-Day Financial Cycle</span>
        <span className="font-mono text-[#134E4A]">
          Card {Math.min(currentIndex + 1, scenarios.length)} of {scenarios.length}
        </span>
      </div>

      <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
        {scenarios.map((item, idx) => {
          const isDone = idx < completedCount && idx !== currentIndex;
          const isDoneCurrent = idx < completedCount && idx === currentIndex;
          const isCurrent = idx === currentIndex;

          return (
            <div key={item.id} className="flex flex-col items-center gap-1">
              <div
                className={`w-full h-2 rounded-full transition-colors ${
                  isDone || isDoneCurrent
                    ? 'bg-[#134E4A]'
                    : isCurrent
                    ? 'bg-[#E09F3E]'
                    : 'bg-[#E5E0D8]'
                }`}
              />
              <span
                className={`text-[11px] font-mono font-semibold flex items-center gap-0.5 ${
                  isCurrent ? 'text-[#1C1917]' : 'text-[#57534E]'
                }`}
              >
                {(isDone || isDoneCurrent) && (
                  <Check className="w-3 h-3 text-[#134E4A]" aria-hidden="true" />
                )}
                D{item.day}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
