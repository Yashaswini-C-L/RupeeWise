import React from 'react';
import { BellRing, Smartphone } from 'lucide-react';
import JargonText from './JargonText.js';
import ConsequenceFeedback from './ConsequenceFeedback.js';

export default function ScenarioCard({
  scenario,
  selectedOption,
  isLastScenario,
  isProjecting,
  onSelectOption,
  onNext,
  onFastForward,
}) {
  if (!scenario) return null;

  return (
    <article className="passbook-surface rounded-3xl overflow-hidden">
      {/* Phone-Notification Style Header */}
      <div className="bg-[#134E4A] text-white px-4 sm:px-6 py-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-white/85 mb-2">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <Smartphone className="w-3.5 h-3.5 text-[#E09F3E]" aria-hidden="true" />
            {scenario.notificationApp}
          </span>
          <span className="font-mono">{scenario.notificationTime}</span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display font-bold text-xl sm:text-2xl leading-snug">
            {scenario.title}
          </h2>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/15 text-[11px] font-semibold tracking-wide uppercase">
            <BellRing className="w-3 h-3 text-[#E09F3E]" aria-hidden="true" />
            {scenario.pillar}
          </span>
        </div>
      </div>

      {/* Scenario Prompt & Interactive Choices */}
      <div className="p-4 sm:p-6">
        <p className="text-base sm:text-[17px] leading-relaxed text-[#1C1917] font-medium">
          <JargonText text={scenario.description || scenario.prompt} />
        </p>

        {scenario.contextHint && (
          <p className="mt-2.5 text-xs sm:text-sm text-[#57534E] bg-[#F8F6F1] border border-[#E5E0D8] rounded-xl px-3.5 py-2.5">
            <span className="font-semibold text-[#1C1917]">Tip: </span>
            <JargonText text={scenario.contextHint} />
          </p>
        )}

        <div className="mt-5 space-y-3" role="group" aria-label="Decision options">
          {scenario.options.map((option, idx) => {
            const isSelected = selectedOption?.id === option.id;
            const isLocked = Boolean(selectedOption);

            let cardTone =
              'border-[#E5E0D8] bg-white hover:border-[#134E4A] hover:bg-[#EBF5F3]/40 text-[#1C1917]';

            if (isSelected) {
              if (option.outcomeType === 'smart') {
                cardTone = 'border-[#134E4A] bg-[#EBF5F3] ring-2 ring-[#134E4A]/20';
              } else if (option.outcomeType === 'risk') {
                cardTone = 'border-[#D95D39] bg-[#FEF2EE] ring-2 ring-[#D95D39]/20';
              } else {
                cardTone = 'border-[#E09F3E] bg-[#FEF8EC] ring-2 ring-[#E09F3E]/25';
              }
            } else if (isLocked) {
              cardTone = 'border-[#E5E0D8] bg-[#F8F6F1]/60 opacity-60';
            }

            return (
              <button
                key={option.id}
                type="button"
                disabled={isLocked}
                onClick={() => onSelectOption(option)}
                className={`w-full text-left rounded-2xl border p-4 transition-all min-h-[48px] flex items-start gap-3 ${cardTone} disabled:cursor-default`}
              >
                <span className="w-7 h-7 rounded-full border border-[#E5E0D8] bg-[#F8F6F1] font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 text-[#1C1917]">
                  {String.fromCharCode(65 + idx)}
                </span>
                <div className="flex-1 min-w-0">
                  <span className="block font-semibold text-sm sm:text-base text-[#1C1917]">
                    {option.label}
                  </span>
                  {option.sublabel && (
                    <span className="block text-xs sm:text-sm text-[#57534E] mt-0.5">
                      {option.sublabel}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {selectedOption && (
          <ConsequenceFeedback
            option={selectedOption}
            isLastScenario={isLastScenario}
            isProjecting={isProjecting}
            onNext={onNext}
            onFastForward={onFastForward}
          />
        )}
      </div>
    </article>
  );
}
