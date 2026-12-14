import React, { useState } from 'react';
import { ArrowRight, ArrowUpRight, Star } from 'lucide-react';
import { useSkillSwap } from '../context/SkillSwapContext';
import { getOfferRatingStats, isSlotAvailableForBooking } from '../utils/skillswapEngine';
import { MemberAvatar } from './MemberAvatar';
import { SkillIcon } from './SkillIcon';

export const LandingPage: React.FC = () => {
  const {
    state,
    setActiveModule,
    currentMember,
    currentBalance,
    getMemberById,
    setPreselectedOfferId,
  } = useSkillSwap();
  const [heroImgError, setHeroImgError] = useState(false);

  const scrollToHowItWorks = () => {
    const el = document.getElementById('how-it-works');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const featuredOffers = state.offers.slice(0, 3);

  return (
    <div className="w-full">
      {/* HERO SECTION — Dark Charcoal Industrial + Metallic 3D + Glassmorphism */}
      <section className="relative bg-[#18191D] text-white overflow-hidden -mt-20 pt-28 pb-20 sm:pb-24 lg:min-h-[88vh] flex items-center">
        {/* Subtle industrial radial lighting */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 72% 38%, rgba(255, 77, 97, 0.14), transparent 42%), radial-gradient(circle at 22% 75%, rgba(217, 218, 221, 0.08), transparent 45%)',
          }}
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Left Copy Column */}
            <div className="lg:col-span-7 flex flex-col justify-center">
              <div className="flex flex-wrap items-center gap-3 mb-6">
                <span className="glass-dark-panel px-3.5 py-1.5 rounded-xl font-mono text-xs tracking-wider text-white">
                  ROLL NO: 2601040013
                </span>
                <span className="text-xs text-[#D9DADD]/75 font-medium">
                  Learn Together. Teach Together. Grow Together.
                </span>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.75rem] font-bold tracking-tight leading-[1.06] text-white text-balance">
                YOUR SKILLS HAVE VALUE.
              </h1>

              <p className="mt-4 font-display text-xl sm:text-2xl font-medium text-[#D9DADD]">
                Teach what you know. Learn what you love.
              </p>

              <p className="mt-4 text-base text-[#A8A9AF] max-w-xl leading-relaxed">
                Exchange knowledge, discover new abilities and grow together. No money. No
                expensive tutoring. Just skills and time credits.
              </p>

              {/* CTA Row */}
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => setActiveModule('marketplace')}
                  className="btn-coral px-7 py-3.5 rounded-2xl text-sm font-display font-semibold tracking-wide inline-flex items-center gap-2.5 whitespace-nowrap shrink-0"
                >
                  <span>EXPLORE SKILLS</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={scrollToHowItWorks}
                  className="px-6 py-3.5 rounded-2xl text-sm font-display font-medium text-white bg-white/8 hover:bg-white/14 border border-white/15 backdrop-blur-md transition-all whitespace-nowrap shrink-0"
                >
                  HOW IT WORKS
                </button>
              </div>

              {/* Active Demo Member Quick Strip */}
              <div className="mt-8 pt-6 border-t border-white/10 flex flex-wrap items-center gap-4 text-xs text-[#D9DADD]">
                <div className="flex items-center gap-2.5">
                  <MemberAvatar member={currentMember} size="sm" />
                  <span>
                    Active Member: <strong className="text-white">{currentMember.name}</strong>
                  </span>
                </div>
                <span aria-hidden="true" className="text-white/30">
                  ·
                </span>
                <span className="font-mono tabular-nums">
                  Balance: <strong className="text-[#FF9B45]">{currentBalance} Credits</strong>
                </span>
                <span aria-hidden="true" className="text-white/30">
                  ·
                </span>
                <button
                  type="button"
                  onClick={() => setActiveModule('wallet')}
                  className="text-white/85 hover:text-[#FF4D61] underline underline-offset-4 transition-colors"
                >
                  Open Wallet
                </button>
              </div>
            </div>

            {/* Right Visual Carrier Column */}
            <div className="lg:col-span-5 flex flex-col justify-between gap-4">
              <div className="relative rounded-3xl overflow-hidden border border-white/15 bg-[#292B31]/50 shadow-2xl flex-1 min-h-[260px] sm:min-h-[340px]">
                {!heroImgError ? (
                  <img
                    src="/src/assets/images/hero_metallic_sculptures_1797238768227.jpg"
                    alt="Metallic silver kinetic rings and translucent glass prisms representing peer skill exchange"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-[#292B31] via-[#191A30] to-[#18191D] flex items-center justify-center p-8">
                    <div className="w-40 h-40 rounded-full border-8 border-[#D9DADD]/40 shadow-inner" />
                  </div>
                )}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#18191D]/85 via-transparent to-transparent"
                />
                <div className="absolute bottom-4 left-4 right-4 glass-dark-panel rounded-2xl p-4 flex items-center justify-between gap-4">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-wider text-[#A8A9AF]">
                      Escrow Protected
                    </p>
                    <p className="font-display text-sm font-semibold text-white mt-0.5">
                      {state.offers.length} Active Peer Skill Offers
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveModule('marketplace')}
                    className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#FF4D61] to-[#FF9B45] text-white flex items-center justify-center shrink-0 hover:brightness-110 transition"
                    aria-label="Go to Marketplace"
                  >
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* 3 Hero Statistics in Full-Width Glass Row Below Split */}
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="glass-dark-panel rounded-2xl p-5 flex items-baseline justify-between gap-4">
              <div>
                <p className="font-display text-2xl sm:text-3xl font-bold tabular-nums text-white">
                  10
                </p>
                <p className="text-sm text-[#D9DADD] mt-1">Starting Credits</p>
              </div>
              <span className="font-mono text-xs text-[#FF9B45]">Every member</span>
            </div>

            <div className="glass-dark-panel rounded-2xl p-5 flex items-baseline justify-between gap-4">
              <div>
                <p className="font-display text-2xl sm:text-3xl font-bold tabular-nums text-white">
                  1 Hour
                </p>
                <p className="text-sm text-[#D9DADD] mt-1">Equal Exchange</p>
              </div>
              <span className="font-mono text-xs text-[#D9DADD]/70">Time-backed</span>
            </div>

            <div className="glass-dark-panel rounded-2xl p-5 flex items-baseline justify-between gap-4">
              <div>
                <p className="font-display text-2xl sm:text-3xl font-bold tabular-nums text-white">
                  100%
                </p>
                <p className="text-sm text-[#D9DADD] mt-1">Peer Powered</p>
              </div>
              <span className="font-mono text-xs text-[#FF4D61]">Zero currency</span>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS SECTION — Soft White Neumorphism */}
      <section id="how-it-works" className="bg-[#F4F4F5] py-20 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <p className="font-mono text-xs tracking-widest uppercase text-[#A8A9AF]">
                How SkillSwap Works
              </p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#18191D] text-balance">
                Three steps to turn your time into shared mastery.
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setActiveModule('marketplace')}
              className="btn-coral px-6 py-3 rounded-2xl text-sm font-display font-semibold inline-flex items-center gap-2 self-start md:self-auto whitespace-nowrap shrink-0"
            >
              <span>Browse Marketplace</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="neu-card rounded-3xl p-7 flex flex-col justify-between">
              <div>
                <span className="font-mono text-xs font-semibold text-[#FF4D61] tracking-wider">
                  01 — SHARE YOUR SKILLS
                </span>
                <h3 className="mt-3 font-display text-xl font-bold text-[#18191D]">
                  Publish a teaching offer
                </h3>
                <p className="mt-2.5 text-sm text-[#292B31]/80 leading-relaxed">
                  Create an offer and teach something you already know. Set your credit rate
                  between 1 and 5 credits and open available time slots.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveModule('mentor')}
                className="mt-6 neu-btn px-4 py-2.5 rounded-xl text-xs font-semibold text-[#18191D] inline-flex items-center justify-between w-full"
              >
                <span>Open Mentor Desk</span>
                <ArrowUpRight className="w-4 h-4 text-[#FF4D61]" />
              </button>
            </div>

            <div className="neu-card rounded-3xl p-7 flex flex-col justify-between">
              <div>
                <span className="font-mono text-xs font-semibold text-[#FF9B45] tracking-wider">
                  02 — LEARN SOMETHING NEW
                </span>
                <h3 className="mt-3 font-display text-xl font-bold text-[#18191D]">
                  Book a peer session
                </h3>
                <p className="mt-2.5 text-sm text-[#292B31]/80 leading-relaxed">
                  Find a mentor and book an available session. Credits move safely into platform
                  escrow until the session starts and is completed.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveModule('marketplace')}
                className="mt-6 neu-btn px-4 py-2.5 rounded-xl text-xs font-semibold text-[#18191D] inline-flex items-center justify-between w-full"
              >
                <span>Explore Marketplace</span>
                <ArrowUpRight className="w-4 h-4 text-[#FF9B45]" />
              </button>
            </div>

            <div className="neu-card rounded-3xl p-7 flex flex-col justify-between">
              <div>
                <span className="font-mono text-xs font-semibold text-[#18191D] tracking-wider">
                  03 — EARN & EXCHANGE
                </span>
                <h3 className="mt-3 font-display text-xl font-bold text-[#18191D]">
                  Keep the ledger balanced
                </h3>
                <p className="mt-2.5 text-sm text-[#292B31]/80 leading-relaxed">
                  Earn credits by teaching and spend credits to learn. Every booking, refund, and
                  payout is tracked transparently in your ledger.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveModule('wallet')}
                className="mt-6 neu-btn px-4 py-2.5 rounded-xl text-xs font-semibold text-[#18191D] inline-flex items-center justify-between w-full"
              >
                <span>Inspect Credit Wallet</span>
                <ArrowUpRight className="w-4 h-4 text-[#18191D]" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURED MARKETPLACE PREVIEW */}
      <section className="bg-[#F4F4F5] pb-20 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="pt-8 border-t border-[#D9DADD] flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="font-mono text-xs tracking-widest uppercase text-[#A8A9AF]">
                Live Campus Offers
              </p>
              <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-bold text-[#18191D]">
                Ready to book right now
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setActiveModule('marketplace')}
              className="text-sm font-semibold text-[#FF4D61] hover:underline underline-offset-4 inline-flex items-center gap-1.5"
            >
              <span>View all {state.offers.length} skills</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredOffers.map((offer) => {
              const mentor = getMemberById(offer.mentorId);
              const { averageRating, reviewCount } = getOfferRatingStats(offer.id, state.reviews);
              const availableCount = state.slots.filter(
                (s) => s.offerId === offer.id && isSlotAvailableForBooking(s)
              ).length;

              return (
                <div
                  key={offer.id}
                  className="neu-card rounded-3xl p-6 flex flex-col justify-between hover:-translate-y-0.5 transition-transform duration-200"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="neu-circle w-11 h-11 rounded-2xl flex items-center justify-center text-[#18191D]">
                        <SkillIcon iconKey={offer.iconKey} category={offer.category} />
                      </div>
                      <span className="font-mono text-sm font-bold tabular-nums text-[#FF4D61]">
                        {offer.creditCost} {offer.creditCost === 1 ? 'Credit' : 'Credits'}
                      </span>
                    </div>

                    <h3 className="mt-4 font-display text-lg font-bold text-[#18191D]">
                      {offer.title}
                    </h3>

                    <div className="mt-1 flex items-center gap-2 text-xs text-[#A8A9AF]">
                      <span>{offer.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{offer.difficulty}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{offer.durationMinutes}m</span>
                    </div>

                    <p className="mt-3 text-sm text-[#292B31]/80 line-clamp-2 leading-relaxed">
                      {offer.description}
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-[#D9DADD]/70 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 min-w-0">
                      <MemberAvatar member={mentor} size="sm" />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#18191D] truncate">
                          {mentor?.name}
                        </p>
                        <p className="text-[11px] text-[#A8A9AF] flex items-center gap-1 tabular-nums">
                          <Star className="w-3 h-3 fill-[#FF9B45] text-[#FF9B45]" />
                          <span>{reviewCount > 0 ? averageRating.toFixed(1) : 'New'}</span>
                          <span>({reviewCount})</span>
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setPreselectedOfferId(offer.id);
                        setActiveModule('marketplace');
                      }}
                      className="neu-btn px-3.5 py-2 rounded-xl text-xs font-semibold text-[#18191D] whitespace-nowrap shrink-0"
                    >
                      {availableCount} slots · Book
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
