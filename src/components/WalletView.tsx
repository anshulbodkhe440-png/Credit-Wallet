import React, { useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Lock,
  Receipt,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useSkillSwap } from '../context/SkillSwapContext';
import { TransactionType } from '../types/skillswap';
import { formatLocalDate, formatLocalTime } from '../utils/skillswapEngine';
import { MemberAvatar } from './MemberAvatar';

type LedgerFilter = 'All' | 'Earning' | 'Booking' | 'Refund';

const FILTER_OPTIONS: { id: LedgerFilter; label: string }[] = [
  { id: 'All', label: 'All Transactions' },
  { id: 'Earning', label: 'Earnings' },
  { id: 'Booking', label: 'Bookings' },
  { id: 'Refund', label: 'Refunds' },
];

export const WalletView: React.FC = () => {
  const { state, currentMember, walletMetrics, integrityReport, setActiveModule } = useSkillSwap();
  const [filter, setFilter] = useState<LedgerFilter>('All');

  const memberTransactions = useMemo(() => {
    return state.transactions
      .filter((tx) => tx.memberId === currentMember.id)
      .sort((a, b) => new Date(b.timestampISO).getTime() - new Date(a.timestampISO).getTime());
  }, [state.transactions, currentMember.id]);

  const filteredTransactions = useMemo(() => {
    if (filter === 'All') return memberTransactions;
    return memberTransactions.filter((tx) => tx.type === filter);
  }, [memberTransactions, filter]);

  // Circular gauge math: scale relative to 20 credits max visual ring (clamped 0..100%)
  const gaugeMax = Math.max(20, walletMetrics.currentBalance);
  const ratio = Math.min(1, Math.max(0, walletMetrics.currentBalance / gaugeMax));
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - ratio);

  const getTypeBadgeStyle = (type: TransactionType) => {
    switch (type) {
      case 'Earning':
        return 'bg-emerald-500/12 text-emerald-700 border-emerald-500/25';
      case 'Refund':
        return 'bg-emerald-500/10 text-emerald-700 border-emerald-500/20';
      case 'Booking':
        return 'bg-[#FF4D61]/12 text-[#D92D45] border-[#FF4D61]/25';
      case 'Initial Credit':
      default:
        return 'bg-[#D9DADD]/60 text-[#292B31] border-[#A8A9AF]/40';
    }
  };

  const getTypeIcon = (type: TransactionType) => {
    switch (type) {
      case 'Earning':
        return <ArrowDownLeft className="w-4 h-4 text-emerald-600" />;
      case 'Refund':
        return <RefreshCw className="w-4 h-4 text-emerald-600" />;
      case 'Booking':
        return <ArrowUpRight className="w-4 h-4 text-[#FF4D61]" />;
      case 'Initial Credit':
      default:
        return <Sparkles className="w-4 h-4 text-[#292B31]" />;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-[#A8A9AF]">
            Credit Wallet & Ledger
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#18191D] text-balance">
            YOUR KNOWLEDGE IS YOUR CURRENCY.
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setActiveModule('marketplace')}
            className="btn-coral px-5 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0"
          >
            Spend Credits to Learn
          </button>
          <button
            type="button"
            onClick={() => setActiveModule('mentor')}
            className="neu-btn px-5 py-2.5 rounded-xl text-xs font-semibold text-[#18191D] whitespace-nowrap shrink-0"
          >
            Earn by Teaching
          </button>
        </div>
      </div>

      {/* Main Wallet Card + Metrics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8">
        {/* Large Neumorphic Balance Card with Circular Progress */}
        <div className="lg:col-span-5 neu-card rounded-3xl p-6 sm:p-8 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <MemberAvatar member={currentMember} size="md" />
              <div>
                <p className="font-semibold text-sm text-[#18191D]">{currentMember.name}</p>
                <p className="font-mono text-[11px] text-[#A8A9AF]">
                  {currentMember.rollNo
                    ? `Roll No: ${currentMember.rollNo}`
                    : `ID: ${currentMember.id}`}
                </p>
              </div>
            </div>
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#A8A9AF]">
              Time Ledger
            </span>
          </div>

          <div className="my-7 flex flex-col sm:flex-row items-center gap-7">
            {/* Circular Credit Gauge */}
            <div className="relative w-40 h-40 shrink-0 flex items-center justify-center neu-circle rounded-full">
              <svg className="w-36 h-36 -rotate-90" viewBox="0 0 150 150" aria-hidden="true">
                <defs>
                  <linearGradient id="creditRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#FF4D61" />
                    <stop offset="100%" stopColor="#FF9B45" />
                  </linearGradient>
                </defs>
                <circle
                  cx="75"
                  cy="75"
                  r={radius}
                  fill="none"
                  stroke="#E0E2E5"
                  strokeWidth="10"
                />
                <circle
                  cx="75"
                  cy="75"
                  r={radius}
                  fill="none"
                  stroke="url(#creditRingGrad)"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  className="transition-all duration-500 ease-out"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-display text-3xl font-bold tabular-nums text-[#18191D]">
                  {walletMetrics.currentBalance}
                </span>
                <span className="font-mono text-[10px] tracking-widest uppercase text-[#A8A9AF]">
                  CREDITS
                </span>
              </div>
            </div>

            <div>
              <p className="font-mono text-xs tracking-widest uppercase text-[#A8A9AF]">
                AVAILABLE BALANCE
              </p>
              <p className="mt-1 font-display text-4xl font-bold tabular-nums text-[#18191D]">
                {walletMetrics.currentBalance}{' '}
                <span className="text-xl font-semibold text-[#292B31]">
                  {walletMetrics.currentBalance === 1 ? 'CREDIT' : 'CREDITS'}
                </span>
              </p>
              <p className="mt-2.5 text-xs text-[#292B31]/75 leading-relaxed">
                Calculated strictly as Starting Credits ({walletMetrics.startingCredits}) + Sum of
                All Ledger Entries.
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-[#D9DADD]/80 flex items-center justify-between text-xs text-[#292B31]/80">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Ledger-verified balance</span>
            </span>
            <span className="font-mono tabular-nums font-medium">
              {walletMetrics.transactionCount} entries
            </span>
          </div>
        </div>

        {/* 5 Wallet Metric Cards + Escrow Conservation Panel */}
        <div className="lg:col-span-7 flex flex-col justify-between gap-5">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            <div className="neu-card-flat rounded-2xl p-4 sm:p-5">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#A8A9AF]">
                Starting Credits
              </p>
              <p className="mt-2 font-display text-2xl font-bold tabular-nums text-[#18191D]">
                {walletMetrics.startingCredits}
              </p>
              <p className="mt-1 text-xs text-[#A8A9AF]">Initial grant</p>
            </div>

            <div className="neu-card-flat rounded-2xl p-4 sm:p-5">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#A8A9AF]">
                Total Earned
              </p>
              <p className="mt-2 font-display text-2xl font-bold tabular-nums text-emerald-600">
                +{walletMetrics.totalEarned}
              </p>
              <p className="mt-1 text-xs text-[#A8A9AF]">From mentoring</p>
            </div>

            <div className="neu-card-flat rounded-2xl p-4 sm:p-5">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#A8A9AF]">
                Total Spent
              </p>
              <p className="mt-2 font-display text-2xl font-bold tabular-nums text-[#FF4D61]">
                -{walletMetrics.totalSpent}
              </p>
              <p className="mt-1 text-xs text-[#A8A9AF]">Session bookings</p>
            </div>

            <div className="neu-card-flat rounded-2xl p-4 sm:p-5">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#A8A9AF]">
                Total Refunds
              </p>
              <p className="mt-2 font-display text-2xl font-bold tabular-nums text-emerald-700">
                +{walletMetrics.totalRefunds}
              </p>
              <p className="mt-1 text-xs text-[#A8A9AF]">Cancelled bookings</p>
            </div>

            <div className="neu-card-flat rounded-2xl p-4 sm:p-5 col-span-2 sm:col-span-2">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#A8A9AF]">
                Number of Transactions
              </p>
              <div className="mt-2 flex items-baseline justify-between">
                <p className="font-display text-2xl font-bold tabular-nums text-[#18191D]">
                  {walletMetrics.transactionCount}
                </p>
                <span className="text-xs text-[#292B31]/70">Newest first in ledger below</span>
              </div>
            </div>
          </div>

          {/* Platform Escrow & Credit Conservation Box */}
          <div className="rounded-3xl bg-[#18191D] text-white p-5 sm:p-6 shadow-xl">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Lock className="w-4 h-4 text-[#FF9B45]" />
                <h2 className="font-display text-sm font-semibold tracking-wide">
                  Platform Escrow & Credit Conservation
                </h2>
              </div>
              <span
                className={`font-mono text-xs px-2.5 py-1 rounded-lg border ${
                  integrityReport.isBalanced
                    ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                    : 'bg-[#FF4D61]/20 text-[#FF4D61] border-[#FF4D61]/40'
                }`}
              >
                {integrityReport.isBalanced ? 'Conserved · Exact Match' : 'Imbalance Detected'}
              </span>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-3 text-xs">
              <div className="bg-white/5 rounded-2xl p-3 border border-white/10">
                <p className="text-[#A8A9AF]">All Wallets</p>
                <p className="mt-1 font-mono text-lg font-bold tabular-nums text-white">
                  {integrityReport.totalMemberWallets} cr
                </p>
              </div>
              <div className="bg-white/5 rounded-2xl p-3 border border-white/10">
                <p className="text-[#A8A9AF]">In Escrow</p>
                <p className="mt-1 font-mono text-lg font-bold tabular-nums text-[#FF9B45]">
                  {integrityReport.escrowBalance} cr
                </p>
              </div>
              <div className="bg-white/5 rounded-2xl p-3 border border-white/10">
                <p className="text-[#A8A9AF]">System Total</p>
                <p className="mt-1 font-mono text-lg font-bold tabular-nums text-emerald-400">
                  {integrityReport.combinedTotal} / {integrityReport.expectedTotal}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Transaction Ledger */}
      <section className="neu-card rounded-3xl p-5 sm:p-7">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-[#D9DADD]">
          <div>
            <h2 className="font-display text-xl font-bold text-[#18191D]">Transaction Ledger</h2>
            <p className="text-xs text-[#292B31]/75 mt-0.5">
              Immutable record of all credit movements for {currentMember.name}
            </p>
          </div>

          {/* Filter Tabs */}
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter transactions">
            {FILTER_OPTIONS.map((opt) => {
              const active = filter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setFilter(opt.id)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 transition-all ${
                    active ? 'btn-coral' : 'neu-btn text-[#292B31]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {filteredTransactions.length === 0 ? (
          <div className="py-14 text-center">
            <div className="neu-circle w-12 h-12 rounded-full mx-auto flex items-center justify-center text-[#A8A9AF]">
              <Receipt className="w-5 h-5" />
            </div>
            <p className="mt-4 font-display text-base font-bold text-[#18191D]">
              No {filter === 'All' ? '' : `${filter.toLowerCase()} `}transactions yet
            </p>
            <p className="mt-1 text-xs text-[#292B31]/75 max-w-sm mx-auto">
              Book a session in the Marketplace or complete a teaching session in Mentor Desk to
              see entries recorded here.
            </p>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto mt-4">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#D9DADD] text-[11px] font-mono uppercase tracking-wider text-[#A8A9AF]">
                    <th className="py-3 pr-4 font-medium">Transaction ID</th>
                    <th className="py-3 px-4 font-medium">Date & Time</th>
                    <th className="py-3 px-4 font-medium">Type</th>
                    <th className="py-3 px-4 font-medium">Description</th>
                    <th className="py-3 px-4 font-medium">Session ID</th>
                    <th className="py-3 px-4 font-medium">Status</th>
                    <th className="py-3 pl-4 font-medium text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#D9DADD]/60 text-sm">
                  {filteredTransactions.map((tx) => (
                    <tr key={tx.id} className="hover:bg-white/60 transition-colors">
                      <td className="py-3.5 pr-4 font-mono text-xs font-semibold text-[#18191D] whitespace-nowrap">
                        {tx.id}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs text-[#292B31]/80 tabular-nums whitespace-nowrap">
                        {formatLocalDate(tx.timestampISO)} · {formatLocalTime(tx.timestampISO)}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-medium ${getTypeBadgeStyle(
                            tx.type
                          )}`}
                        >
                          {getTypeIcon(tx.type)}
                          <span>{tx.type}</span>
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#292B31] max-w-xs">
                        {tx.description}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs text-[#A8A9AF] whitespace-nowrap">
                        {tx.sessionId}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#292B31]/80 whitespace-nowrap">
                        {tx.status}
                      </td>
                      <td
                        className={`py-3.5 pl-4 font-mono text-sm font-bold tabular-nums text-right whitespace-nowrap ${
                          tx.type === 'Booking'
                            ? 'text-[#FF4D61]'
                            : tx.type === 'Initial Credit'
                              ? 'text-[#18191D]'
                              : 'text-emerald-600'
                        }`}
                      >
                        {tx.amount > 0 ? `+${tx.amount}` : tx.amount} cr
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Card List */}
            <div className="md:hidden mt-4 space-y-3">
              {filteredTransactions.map((tx) => (
                <div key={tx.id} className="neu-card-flat rounded-2xl p-4">
                  <div className="flex items-start justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-medium ${getTypeBadgeStyle(
                        tx.type
                      )}`}
                    >
                      {getTypeIcon(tx.type)}
                      <span>{tx.type}</span>
                    </span>
                    <span
                      className={`font-mono text-base font-bold tabular-nums ${
                        tx.type === 'Booking'
                          ? 'text-[#FF4D61]'
                          : tx.type === 'Initial Credit'
                            ? 'text-[#18191D]'
                            : 'text-emerald-600'
                      }`}
                    >
                      {tx.amount > 0 ? `+${tx.amount}` : tx.amount} cr
                    </span>
                  </div>
                  <p className="mt-2.5 text-sm font-medium text-[#18191D]">{tx.description}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-2 font-mono text-[11px] text-[#A8A9AF]">
                    <span>{tx.id}</span>
                    <span>·</span>
                    <span>{tx.sessionId}</span>
                    <span>·</span>
                    <span>
                      {formatLocalDate(tx.timestampISO)} {formatLocalTime(tx.timestampISO)}
                    </span>
                    <span>·</span>
                    <span>{tx.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  );
};
