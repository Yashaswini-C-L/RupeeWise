import React from 'react';
import { useNavigate } from 'react-router-dom';
import { RotateCcw, WifiOff } from 'lucide-react';
import { PERSONAS } from '@shared/financialConstants.js';
import { useGame } from '../context/GameContext.js';
import LiveHud from '../components/common/LiveHud.js';
import ScenarioTimeline from '../components/simulation/ScenarioTimeline.js';
import ScenarioCard from '../components/simulation/ScenarioCard.js';
import HealthGauge from '../components/dashboard/HealthGauge.js';

export default function Simulation() {
  const {
    personaId,
    scenarios,
    scenariosLoading,
    usingFallback,
    currentIndex,
    currentScenario,
    selectedOption,
    decisionHistory,
    isLastScenario,
    isProjecting,
    startNewSimulation,
    selectOption,
    advanceScenario,
    fastForwardOneYear,
  } = useGame();

  const navigate = useNavigate();

  const handleFastForward = async () => {
    await fastForwardOneYear();
    navigate('/results');
  };

  return (
    <div>
      <LiveHud sticky />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {/* Top Control Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div className="flex flex-wrap items-center gap-2">
            {Object.values(PERSONAS).map((item) => {
              const active = item.id === personaId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => startNewSimulation(item.id)}
                  className={`px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors min-h-[48px] ${
                    active
                      ? 'bg-[#134E4A] text-white'
                      : 'bg-white border border-[#E5E0D8] text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  {item.name} ({item.badge})
                </button>
              );
            })}

            {usingFallback && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FEF8EC] border border-[#E09F3E]/50 text-[#925E12] text-xs font-medium">
                <WifiOff className="w-3.5 h-3.5" aria-hidden="true" />
                Local Offline Mode
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => startNewSimulation(personaId)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white border border-[#E5E0D8] text-xs sm:text-sm font-semibold text-[#1C1917] hover:border-[#134E4A] min-h-[48px]"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Restart Month</span>
          </button>
        </div>

        {/* Tablet centered / Desktop 60-40 Split-Screen Workspace */}
        <div className="max-w-xl mx-auto lg:max-w-none grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left 60% (7 cols): Timeline + Active Scenario Card */}
          <div className="lg:col-span-7 space-y-4">
            {scenariosLoading ? (
              <div className="passbook-surface rounded-3xl p-8 text-center text-[#57534E]">
                Loading your 30-day financial scenarios...
              </div>
            ) : (
              <>
                <ScenarioTimeline
                  scenarios={scenarios}
                  currentIndex={currentIndex}
                  completedCount={decisionHistory.length}
                />

                <ScenarioCard
                  scenario={currentScenario}
                  selectedOption={selectedOption}
                  isLastScenario={isLastScenario}
                  isProjecting={isProjecting}
                  onSelectOption={selectOption}
                  onNext={advanceScenario}
                  onFastForward={handleFastForward}
                />
              </>
            )}
          </div>

          {/* Right 40% (5 cols): Persistent Financial Health & Quick Jargon Panel */}
          <aside className="lg:col-span-5 lg:sticky lg:top-44">
            <HealthGauge />
          </aside>
        </div>
      </div>
    </div>
  );
}
