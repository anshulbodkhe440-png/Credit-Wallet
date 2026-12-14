import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, Menu, X } from 'lucide-react';
import { useSkillSwap } from '../context/SkillSwapContext';
import { ActiveModule } from '../types/skillswap';
import { MemberAvatar } from './MemberAvatar';

const NAV_ITEMS: { id: ActiveModule; label: string }[] = [
  { id: 'marketplace', label: 'Marketplace' },
  { id: 'wallet', label: 'Wallet' },
  { id: 'sessions', label: 'My Sessions' },
  { id: 'mentor', label: 'Mentor Desk' },
];

export const Navbar: React.FC = () => {
  const {
    state,
    activeModule,
    setActiveModule,
    currentMember,
    currentBalance,
    getMemberBalance,
    selectMember,
  } = useSkillSwap();

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const isDarkHero = activeModule === 'landing';

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleNavClick = (mod: ActiveModule) => {
    setActiveModule(mod);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 px-3 sm:px-6 pt-3 pb-2 pointer-events-none">
      <div
        className={`pointer-events-auto max-w-7xl mx-auto rounded-2xl px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-4 transition-colors duration-200 ${
          isDarkHero ? 'glass-nav-dark text-white' : 'glass-nav-light text-[#18191D]'
        }`}
      >
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNavClick('landing')}
          className="font-display text-base sm:text-lg font-bold tracking-tight whitespace-nowrap shrink-0 flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4D61] rounded-lg"
        >
          <span className="inline-flex w-6 h-6 rounded-md bg-gradient-to-br from-[#FF4D61] to-[#FF9B45] items-center justify-center text-white text-xs font-bold shadow-sm">
            S
          </span>
          <span>SKILLSWAP</span>
        </button>

        {/* Zone 2: Navigation Links (Desktop) */}
        <nav className="hidden lg:flex items-center gap-7" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const isActive = activeModule === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`relative py-1.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4D61] rounded-md ${
                  isActive
                    ? isDarkHero
                      ? 'text-white'
                      : 'text-[#18191D]'
                    : isDarkHero
                      ? 'text-[#D9DADD]/75 hover:text-white'
                      : 'text-[#292B31]/70 hover:text-[#18191D]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute left-0 right-0 -bottom-0.5 h-0.5 rounded-full bg-gradient-to-r from-[#FF4D61] to-[#FF9B45]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Roll No + Demo Member Selector + Mobile Toggle */}
        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          <span
            className={`hidden xl:inline-block font-mono text-[11px] tracking-wider whitespace-nowrap shrink-0 px-2.5 py-1 rounded-lg border ${
              isDarkHero
                ? 'text-[#D9DADD] border-white/15 bg-white/5'
                : 'text-[#292B31] border-[#D9DADD] bg-[#F4F4F5]/90'
            }`}
          >
            ROLL NO: 2601040013
          </span>

          {/* Demo Member Selector Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setDropdownOpen((o) => !o)}
              aria-expanded={dropdownOpen}
              aria-label="Select demo member"
              className={`flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-left transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4D61] ${
                isDarkHero
                  ? 'bg-white/10 hover:bg-white/15 border border-white/15 text-white'
                  : 'neu-btn text-[#18191D]'
              }`}
            >
              <MemberAvatar member={currentMember} size="xs" />
              <div className="hidden sm:flex items-center gap-1.5 text-xs">
                <span className="font-medium max-w-[80px] truncate">{currentMember.name}</span>
                <span className={isDarkHero ? 'text-white/40' : 'text-[#A8A9AF]'}>·</span>
                <span className="font-mono tabular-nums font-semibold text-[#FF4D61]">
                  {currentBalance} cr
                </span>
              </div>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`}
              />
            </button>

            {dropdownOpen && (
              <div className="absolute right-0 mt-2 w-72 rounded-2xl bg-[#FFFFFF] text-[#18191D] border border-[#D9DADD] shadow-2xl p-2 z-50">
                <div className="px-2.5 py-1.5 text-[11px] font-mono text-[#A8A9AF] tracking-wider uppercase border-b border-[#F4F4F5]">
                  Switch Demo Member
                </div>
                <div className="mt-1.5 flex flex-col gap-1">
                  {state.members.map((m) => {
                    const bal = getMemberBalance(m.id);
                    const isSelected = m.id === currentMember.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          selectMember(m.id);
                          setDropdownOpen(false);
                        }}
                        className={`w-full flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-xl text-left transition-colors ${
                          isSelected
                            ? 'bg-[#18191D] text-white'
                            : 'hover:bg-[#F4F4F5] text-[#18191D]'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <MemberAvatar member={m} size="sm" />
                          <div className="min-w-0">
                            <p className="text-sm font-medium truncate">
                              {m.name}
                              {m.rollNo && (
                                <span
                                  className={`ml-1.5 font-mono text-[10px] ${
                                    isSelected ? 'text-[#FF9B45]' : 'text-[#A8A9AF]'
                                  }`}
                                >
                                  {m.rollNo}
                                </span>
                              )}
                            </p>
                            <p
                              className={`text-xs truncate ${
                                isSelected ? 'text-[#D9DADD]/80' : 'text-[#A8A9AF]'
                              }`}
                            >
                              {m.skills.slice(0, 2).join(' · ')}
                            </p>
                          </div>
                        </div>
                        <span
                          className={`font-mono text-xs font-semibold tabular-nums shrink-0 ${
                            isSelected ? 'text-[#FF9B45]' : 'text-[#FF4D61]'
                          }`}
                        >
                          {bal} cr
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((o) => !o)}
            className={`lg:hidden p-2 rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4D61] ${
              isDarkHero
                ? 'bg-white/10 text-white hover:bg-white/15'
                : 'neu-btn text-[#18191D]'
            }`}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          className={`pointer-events-auto lg:hidden max-w-7xl mx-auto mt-2 rounded-2xl p-3 border shadow-xl ${
            isDarkHero
              ? 'bg-[#18191D]/95 backdrop-blur-xl border-white/15 text-white'
              : 'bg-white/95 backdrop-blur-xl border-[#D9DADD] text-[#18191D]'
          }`}
        >
          <div className="flex flex-col gap-1">
            <button
              type="button"
              onClick={() => handleNavClick('landing')}
              className={`w-full text-left px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                activeModule === 'landing'
                  ? 'bg-gradient-to-r from-[#FF4D61] to-[#FF9B45] text-white'
                  : isDarkHero
                    ? 'hover:bg-white/10 text-[#D9DADD]'
                    : 'hover:bg-[#F4F4F5] text-[#18191D]'
              }`}
            >
              Overview
            </button>
            {NAV_ITEMS.map((item) => {
              const isActive = activeModule === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`w-full text-left px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-gradient-to-r from-[#FF4D61] to-[#FF9B45] text-white'
                      : isDarkHero
                        ? 'hover:bg-white/10 text-[#D9DADD]'
                        : 'hover:bg-[#F4F4F5] text-[#18191D]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
          <div
            className={`mt-2 pt-2 border-t flex items-center justify-between px-3 py-1.5 font-mono text-xs ${
              isDarkHero ? 'border-white/10 text-[#D9DADD]' : 'border-[#F4F4F5] text-[#292B31]'
            }`}
          >
            <span>ROLL NO: 2601040013</span>
            <span className="text-[#FF4D61] font-semibold tabular-nums">
              {currentMember.name} · {currentBalance} cr
            </span>
          </div>
        </div>
      )}
    </header>
  );
};
