import React, { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { useSkillSwap } from '../context/SkillSwapContext';

export const Footer: React.FC = () => {
  const { setActiveModule, handleResetDemoData, activeModule } = useSkillSwap();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const isLanding = activeModule === 'landing';

  return (
    <>
      <footer
        className={`border-t transition-colors ${
          isLanding
            ? 'bg-[#18191D] border-white/10 text-[#D9DADD]'
            : 'bg-[#F4F4F5] border-[#D9DADD]/80 text-[#292B31]'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 pb-8 border-b border-current/10">
            <div>
              <div className="flex items-center gap-2.5">
                <span className="inline-flex w-6 h-6 rounded-md bg-gradient-to-br from-[#FF4D61] to-[#FF9B45] items-center justify-center text-white text-xs font-bold">
                  S
                </span>
                <span
                  className={`font-display text-lg font-bold tracking-tight ${
                    isLanding ? 'text-white' : 'text-[#18191D]'
                  }`}
                >
                  SKILLSWAP
                </span>
              </div>
              <p className="mt-2 text-sm opacity-75">Knowledge grows when shared.</p>
            </div>

            <nav className="flex flex-wrap items-center gap-6 text-sm font-medium" aria-label="Footer navigation">
              <button
                type="button"
                onClick={() => setActiveModule('marketplace')}
                className="hover:text-[#FF4D61] transition-colors whitespace-nowrap shrink-0"
              >
                Marketplace
              </button>
              <button
                type="button"
                onClick={() => setActiveModule('wallet')}
                className="hover:text-[#FF4D61] transition-colors whitespace-nowrap shrink-0"
              >
                Wallet
              </button>
              <button
                type="button"
                onClick={() => setActiveModule('sessions')}
                className="hover:text-[#FF4D61] transition-colors whitespace-nowrap shrink-0"
              >
                My Sessions
              </button>
              <button
                type="button"
                onClick={() => setActiveModule('mentor')}
                className="hover:text-[#FF4D61] transition-colors whitespace-nowrap shrink-0"
              >
                Mentor Desk
              </button>
            </nav>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
            <div className="flex flex-wrap items-center gap-3 opacity-80">
              <span>Built for learning. Powered by sharing.</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono font-medium">
                Student Roll Number: 2601040013
              </span>
            </div>

            <button
              type="button"
              onClick={() => setConfirmOpen(true)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-medium transition-all self-start sm:self-auto ${
                isLanding
                  ? 'bg-white/10 hover:bg-white/15 text-white border border-white/15'
                  : 'neu-btn text-[#18191D]'
              }`}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Demo Data</span>
            </button>
          </div>
        </div>
      </footer>

      {confirmOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#18191D]/60 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-dialog-title"
        >
          <div className="w-full max-w-md rounded-3xl bg-[#F4F4F5] p-6 shadow-2xl border border-white text-[#18191D]">
            <h3 id="reset-dialog-title" className="font-display text-xl font-bold">
              Reset Demo Data?
            </h3>
            <p className="mt-2 text-sm text-[#292B31]/80 leading-relaxed">
              This will restore all demo members, starting 10-credit balances, escrow state,
              marketplace offers, sessions, and reviews back to their original state.
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="neu-btn px-4 py-2 rounded-xl text-sm font-medium text-[#18191D]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  handleResetDemoData();
                  setConfirmOpen(false);
                }}
                className="btn-coral px-5 py-2 rounded-xl text-sm font-semibold"
              >
                Confirm Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
