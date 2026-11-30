import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { BookOpen, LayoutDashboard, Menu, PlayCircle, Sliders, TrendingUp, X } from 'lucide-react';
import logoSvg from '../../assets/logo.svg';
import { useGame } from '../../context/GameContext.js';
import { JARGON_TERMS } from '@shared/financialConstants.js';

const NAV_ITEMS = [
  { to: '/', label: 'Home', compactLabel: 'Home', end: true, icon: null },
  { to: '/dashboard', label: 'Dashboard', compactLabel: 'Dashboard', icon: LayoutDashboard },
  { to: '/simulation', label: 'Simulation', compactLabel: 'Simulation', icon: PlayCircle },
  { to: '/sandbox', label: 'What-If Sandbox', compactLabel: 'Sandbox', icon: Sliders },
  { to: '/results', label: 'Results', compactLabel: 'Results', icon: TrendingUp },
];

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { openJargon } = useGame();

  const linkClass = ({ isActive }) =>
    `inline-flex items-center gap-1.5 px-2.5 lg:px-3.5 py-2 rounded-xl text-xs lg:text-sm font-semibold transition-colors min-h-[48px] whitespace-nowrap ${
      isActive
        ? 'bg-[#134E4A] text-white shadow-sm'
        : 'text-[#57534E] hover:text-[#1C1917] hover:bg-[#E5E0D8]/50'
    }`;

  return (
    <header className="sticky top-0 z-30 bg-[#F8F6F1]/95 backdrop-blur border-b border-[#E5E0D8]">
      <div className="max-w-6xl mx-auto px-3 sm:px-6 min-h-[68px] py-2 flex items-center justify-between gap-2 sm:gap-3">
        <NavLink
          to="/"
          className="flex items-center gap-2 sm:gap-2.5 shrink-0 min-h-[48px] pr-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#134E4A] rounded-xl"
        >
          <img src={logoSvg} alt="RupeeWise logo" className="w-8 h-8 lg:w-9 lg:h-9 rounded-lg shrink-0" />
          <div className="leading-tight">
            <span className="font-display font-bold text-base lg:text-lg tracking-tight text-[#1C1917] block">
              RupeeWise
            </span>
            <span className="text-[11px] font-medium text-[#57534E] hidden xl:block">
              Survive Your First Paycheck
            </span>
          </div>
        </NavLink>

        {/* Desktop & Tablet Navigation */}
        <nav aria-label="Main navigation" className="hidden md:flex items-center gap-0.5 lg:gap-1 min-w-0">
          {NAV_ITEMS.map(({ to, label, compactLabel, end, icon: Icon }) => (
            <NavLink key={to} to={to} end={end} className={linkClass}>
              {Icon && <Icon className="w-4 h-4 hidden lg:inline shrink-0" aria-hidden="true" />}
              <span className="lg:hidden">{compactLabel}</span>
              <span className="hidden lg:inline">{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => openJargon(JARGON_TERMS[0])}
            className="inline-flex items-center justify-center gap-1.5 px-3 lg:px-3.5 py-2 rounded-xl border border-[#E09F3E]/60 bg-[#FEF8EC] text-[#1C1917] text-xs lg:text-sm font-semibold hover:bg-[#E09F3E]/25 transition-colors min-h-[48px] whitespace-nowrap"
          >
            <BookOpen className="w-4 h-4 text-[#925E12] shrink-0" aria-hidden="true" />
            <span className="lg:hidden">Jargon</span>
            <span className="hidden lg:inline">Jargon Buster</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden inline-flex items-center justify-center w-12 h-12 min-h-[48px] min-w-[48px] rounded-xl border border-[#E5E0D8] bg-white text-[#1C1917] hover:bg-[#E5E0D8]/40"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-[#E5E0D8] bg-white px-4 py-3 space-y-1.5"
        >
          {NAV_ITEMS.map(({ to, label, end, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-2.5 px-3.5 py-3 rounded-xl text-sm font-semibold min-h-[48px] ${
                  isActive
                    ? 'bg-[#134E4A] text-white'
                    : 'text-[#1C1917] hover:bg-[#F8F6F1]'
                }`
              }
            >
              {Icon && <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />}
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  );
}
