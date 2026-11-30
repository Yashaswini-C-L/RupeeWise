import React, { useEffect } from 'react';
import { BookOpen, Lightbulb, X } from 'lucide-react';
import { JARGON_TERMS } from '@shared/financialConstants.js';
import { useGame } from '../../context/GameContext.js';
import { useMediaQuery } from '../../hooks/useMediaQuery.js';

export default function JargonDrawer() {
  const { activeJargon, openJargon, closeJargon } = useGame();
  const isDesktop = useMediaQuery('(min-width: 1024px)');

  useEffect(() => {
    if (!activeJargon) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        closeJargon();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeJargon, closeJargon]);

  if (!activeJargon) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end lg:items-stretch lg:justify-end bg-[#1C1917]/40 backdrop-blur-[2px]"
      onClick={closeJargon}
      role="dialog"
      aria-modal="true"
      aria-labelledby="jargon-drawer-title"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-h-[85vh] lg:max-h-full lg:w-[420px] bg-white border-t lg:border-t-0 lg:border-l border-[#E5E0D8] rounded-t-3xl lg:rounded-none shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Mobile grab handle */}
        <div className="lg:hidden flex justify-center pt-3 pb-1">
          <span className="w-12 h-1.5 rounded-full bg-[#E5E0D8]" aria-hidden="true" />
        </div>

        <div className="px-5 py-4 border-b border-[#E5E0D8] flex items-center justify-between gap-3 bg-[#F8F6F1]">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-lg bg-[#FEF8EC] border border-[#E09F3E]/50 flex items-center justify-center">
              <BookOpen className="w-4 h-4 text-[#925E12]" aria-hidden="true" />
            </span>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#925E12]">
                Jargon Buster {isDesktop ? '• Side Drawer' : '• Quick Sheet'}
              </p>
              <h2 id="jargon-drawer-title" className="font-display font-bold text-lg text-[#1C1917]">
                {activeJargon.term}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={closeJargon}
            aria-label="Close Jargon Buster"
            className="w-12 h-12 min-w-[48px] min-h-[48px] rounded-full flex items-center justify-center text-[#57534E] hover:bg-[#E5E0D8]/60 hover:text-[#1C1917]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-5">
          {/* Plain-English Definition */}
          <div className="rounded-2xl border border-[#E5E0D8] bg-[#F8F6F1] p-4 space-y-2">
            <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-[#134E4A] text-white">
              {activeJargon.category} • Plain English
            </span>
            <p className="text-base font-medium leading-relaxed text-[#1C1917]">
              {activeJargon.definition}
            </p>
          </div>

          {/* Everyday Analogy */}
          <div className="rounded-2xl border border-[#E09F3E]/50 bg-[#FEF8EC] p-4 space-y-1.5">
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#925E12]">
              <Lightbulb className="w-4 h-4" aria-hidden="true" /> Everyday Analogy
            </p>
            <p className="text-sm leading-relaxed text-[#1C1917]">{activeJargon.analogy}</p>
          </div>

          {/* Browse All Jargon Terms */}
          <div className="pt-2 border-t border-[#E5E0D8]">
            <p className="text-xs font-bold uppercase tracking-wider text-[#57534E] mb-2.5">
              All {JARGON_TERMS.length} Terms in Your Passbook
            </p>
            <div className="flex flex-wrap gap-2">
              {JARGON_TERMS.map((item) => {
                const selected = item.id === activeJargon.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => openJargon(item)}
                    className={`px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors min-h-[48px] ${
                      selected
                        ? 'bg-[#134E4A] text-white'
                        : 'bg-[#F8F6F1] text-[#1C1917] border border-[#E5E0D8] hover:border-[#E09F3E]'
                    }`}
                  >
                    {item.term}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
