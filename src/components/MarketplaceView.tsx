import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  Search,
  SlidersHorizontal,
  Star,
  X,
} from 'lucide-react';
import { useSkillSwap } from '../context/SkillSwapContext';
import { Booking, DifficultyLevel, SkillCategory, SkillOffer } from '../types/skillswap';
import {
  formatLocalDate,
  formatLocalTime,
  getOfferRatingStats,
  isSlotAvailableForBooking,
} from '../utils/skillswapEngine';
import { MemberAvatar } from './MemberAvatar';
import { SkillIcon } from './SkillIcon';

const CATEGORIES: ('All' | SkillCategory)[] = [
  'All',
  'Programming',
  'Design',
  'Data & AI',
  'Communication',
  'Media',
];

const DIFFICULTIES: ('All' | DifficultyLevel)[] = [
  'All',
  'Beginner',
  'Intermediate',
  'Advanced',
];

type SortOption = 'rating_desc' | 'cost_asc' | 'cost_desc' | 'newest';

export const MarketplaceView: React.FC = () => {
  const {
    state,
    currentMember,
    currentBalance,
    getMemberById,
    handleBookSession,
    setActiveModule,
    preselectedOfferId,
    setPreselectedOfferId,
  } = useSkillSwap();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | SkillCategory>('All');
  const [selectedDifficulty, setSelectedDifficulty] = useState<'All' | DifficultyLevel>('All');
  const [maxCredits, setMaxCredits] = useState<number>(5);
  const [minRating, setMinRating] = useState<number>(0);
  const [sortBy, setSortBy] = useState<SortOption>('rating_desc');

  // Booking modal state
  const [bookingOffer, setBookingOffer] = useState<SkillOffer | null>(null);
  const [selectedSlotId, setSelectedSlotId] = useState<string>('');
  const [bookingError, setBookingError] = useState<string>('');
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);

  useEffect(() => {
    if (preselectedOfferId) {
      const found = state.offers.find((o) => o.id === preselectedOfferId);
      if (found) {
        setBookingOffer(found);
        setSelectedSlotId('');
        setBookingError('');
      }
      setPreselectedOfferId(null);
    }
  }, [preselectedOfferId, state.offers, setPreselectedOfferId]);

  const enrichedOffers = useMemo(() => {
    const nowMs = Date.now();
    return state.offers.map((offer) => {
      const mentor = getMemberById(offer.mentorId);
      const { averageRating, reviewCount, offerReviews } = getOfferRatingStats(
        offer.id,
        state.reviews
      );
      const availableSlots = state.slots
        .filter((s) => s.offerId === offer.id && isSlotAvailableForBooking(s, nowMs))
        .sort((a, b) => new Date(a.startTimeISO).getTime() - new Date(b.startTimeISO).getTime());

      return {
        offer,
        mentor,
        averageRating,
        reviewCount,
        offerReviews,
        availableSlots,
      };
    });
  }, [state.offers, state.reviews, state.slots, getMemberById]);

  const filteredOffers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return enrichedOffers
      .filter(({ offer, mentor, averageRating }) => {
        if (selectedCategory !== 'All' && offer.category !== selectedCategory) return false;
        if (selectedDifficulty !== 'All' && offer.difficulty !== selectedDifficulty) return false;
        if (offer.creditCost > maxCredits) return false;
        if (minRating > 0 && averageRating < minRating) return false;
        if (q) {
          const hay = `${offer.title} ${offer.category} ${offer.description} ${mentor?.name ?? ''}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'rating_desc') {
          if (b.averageRating !== a.averageRating) return b.averageRating - a.averageRating;
          return b.reviewCount - a.reviewCount;
        }
        if (sortBy === 'cost_asc') {
          return a.offer.creditCost - b.offer.creditCost;
        }
        if (sortBy === 'cost_desc') {
          return b.offer.creditCost - a.offer.creditCost;
        }
        return (
          new Date(b.offer.createdAtISO).getTime() - new Date(a.offer.createdAtISO).getTime()
        );
      });
  }, [
    enrichedOffers,
    searchQuery,
    selectedCategory,
    selectedDifficulty,
    maxCredits,
    minRating,
    sortBy,
  ]);

  const openBookingModal = (offer: SkillOffer) => {
    setBookingOffer(offer);
    setSelectedSlotId('');
    setBookingError('');
  };

  const closeBookingModal = () => {
    setBookingOffer(null);
    setSelectedSlotId('');
    setBookingError('');
  };

  const onConfirmBooking = () => {
    if (!bookingOffer) return;
    if (!selectedSlotId) {
      setBookingError('Please select an available time slot before confirming.');
      return;
    }
    const res = handleBookSession(bookingOffer.id, selectedSlotId);
    if (!res.ok || !res.data) {
      setBookingError(res.error || 'Booking failed.');
      return;
    }
    setBookingOffer(null);
    setSelectedSlotId('');
    setBookingError('');
    setConfirmedBooking(res.data);
  };

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedDifficulty('All');
    setMaxCredits(5);
    setMinRating(0);
    setSortBy('rating_desc');
  };

  const activeModalData = bookingOffer
    ? enrichedOffers.find((e) => e.offer.id === bookingOffer.id)
    : null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-[#A8A9AF]">
            Peer Skill Marketplace
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#18191D] text-balance">
            DISCOVER WHAT YOU CAN LEARN.
          </h1>
          <p className="mt-2 text-base text-[#292B31]/80">
            Find someone who knows what you want to know.
          </p>
        </div>

        <div className="neu-card-flat rounded-2xl px-4 py-3 flex items-center gap-4 self-start lg:self-auto">
          <MemberAvatar member={currentMember} size="sm" />
          <div>
            <p className="text-xs text-[#A8A9AF]">
              Booking as <span className="font-semibold text-[#18191D]">{currentMember.name}</span>
            </p>
            <p className="font-mono text-sm font-bold tabular-nums text-[#FF4D61]">
              {currentBalance} Credits Available
            </p>
          </div>
        </div>
      </div>

      {/* Search + Filter Control Panel */}
      <div className="neu-card rounded-3xl p-5 sm:p-6 mb-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          {/* Search Input */}
          <div className="lg:col-span-5">
            <label htmlFor="marketplace-search" className="sr-only">
              Search skills, mentors, categories, or descriptions
            </label>
            <div className="neu-inset rounded-2xl px-4 py-2.5 flex items-center gap-3">
              <Search className="w-4 h-4 text-[#A8A9AF] shrink-0" />
              <input
                id="marketplace-search"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Python, Figma, Aarav, Design..."
                className="w-full bg-transparent text-sm text-[#18191D] placeholder:text-[#A8A9AF] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="text-[#A8A9AF] hover:text-[#18191D]"
                  aria-label="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Difficulty, Rating, Sort */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label
                htmlFor="filter-difficulty"
                className="block text-[11px] font-mono uppercase tracking-wider text-[#A8A9AF] mb-1"
              >
                Difficulty
              </label>
              <select
                id="filter-difficulty"
                value={selectedDifficulty}
                onChange={(e) =>
                  setSelectedDifficulty(e.target.value as 'All' | DifficultyLevel)
                }
                className="w-full neu-inset rounded-xl px-3 py-2 text-xs font-medium text-[#18191D] bg-[#ECEEEF]"
              >
                {DIFFICULTIES.map((d) => (
                  <option key={d} value={d}>
                    {d === 'All' ? 'All Levels' : d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="filter-rating"
                className="block text-[11px] font-mono uppercase tracking-wider text-[#A8A9AF] mb-1"
              >
                Min Rating
              </label>
              <select
                id="filter-rating"
                value={minRating}
                onChange={(e) => setMinRating(Number(e.target.value))}
                className="w-full neu-inset rounded-xl px-3 py-2 text-xs font-medium text-[#18191D] bg-[#ECEEEF]"
              >
                <option value={0}>Any Rating</option>
                <option value={4}>4.0+ Stars</option>
                <option value={4.5}>4.5+ Stars</option>
                <option value={5}>5.0 Stars</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="sort-offers"
                className="block text-[11px] font-mono uppercase tracking-wider text-[#A8A9AF] mb-1"
              >
                Sort By
              </label>
              <select
                id="sort-offers"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="w-full neu-inset rounded-xl px-3 py-2 text-xs font-medium text-[#18191D] bg-[#ECEEEF]"
              >
                <option value="rating_desc">Highest Rated</option>
                <option value="cost_asc">Lowest Credit Cost</option>
                <option value="cost_desc">Highest Credit Cost</option>
                <option value="newest">Newest Offers</option>
              </select>
            </div>
          </div>
        </div>

        {/* Category Segmented Bar & Credit Range Slider */}
        <div className="mt-5 pt-4 border-t border-[#D9DADD]/70 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by category">
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 transition-all ${
                    active
                      ? 'btn-coral'
                      : 'neu-btn text-[#292B31] hover:text-[#18191D]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3 min-w-[200px]">
              <SlidersHorizontal className="w-4 h-4 text-[#A8A9AF] shrink-0" />
              <div className="flex-1">
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-[#292B31]/80 font-medium">Max Cost</span>
                  <span className="font-mono font-semibold text-[#FF4D61] tabular-nums">
                    1–{maxCredits} cr
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={5}
                  step={1}
                  value={maxCredits}
                  onChange={(e) => setMaxCredits(Number(e.target.value))}
                  aria-label="Maximum credit cost"
                  className="neu-slider w-full"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-medium text-[#292B31]/70 hover:text-[#FF4D61] underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              Reset
            </button>
          </div>
        </div>
      </div>

      {/* Results Count */}
      <div className="mb-5 flex items-center justify-between text-xs text-[#292B31]/75">
        <span className="font-mono tabular-nums">
          Showing {filteredOffers.length} of {state.offers.length} skill offers
        </span>
      </div>

      {/* Skill Offers Grid */}
      {filteredOffers.length === 0 ? (
        <div className="neu-card rounded-3xl p-12 text-center">
          <p className="font-display text-lg font-bold text-[#18191D]">
            No matching skill offers found
          </p>
          <p className="mt-1.5 text-sm text-[#292B31]/75">
            Try clearing one of your filters or increasing the maximum credit range.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 btn-coral px-5 py-2.5 rounded-xl text-xs font-semibold"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredOffers.map(({ offer, mentor, averageRating, reviewCount, availableSlots }) => {
            const isOwnOffer = offer.mentorId === currentMember.id;
            return (
              <article
                key={offer.id}
                className="neu-card rounded-3xl p-6 flex flex-col justify-between hover:-translate-y-0.5 transition-transform duration-200"
              >
                <div>
                  {/* Top Icon + Credit Price */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="neu-circle w-12 h-12 rounded-2xl flex items-center justify-center text-[#18191D]">
                      <SkillIcon iconKey={offer.iconKey} category={offer.category} />
                    </div>
                    <div className="text-right">
                      <span className="font-display text-lg font-bold tabular-nums text-[#FF4D61]">
                        {offer.creditCost} {offer.creditCost === 1 ? 'Credit' : 'Credits'}
                      </span>
                      <p className="font-mono text-[11px] text-[#A8A9AF] tabular-nums">
                        {offer.durationMinutes} mins
                      </p>
                    </div>
                  </div>

                  {/* Title + Clean Zero-Pill Metadata */}
                  <h2 className="mt-4 font-display text-xl font-bold text-[#18191D] leading-snug">
                    {offer.title}
                  </h2>

                  <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-[#A8A9AF]">
                    <span>{offer.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{offer.difficulty}</span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 text-[#18191D] font-medium tabular-nums">
                      <Star className="w-3.5 h-3.5 fill-[#FF9B45] text-[#FF9B45]" />
                      {reviewCount > 0 ? averageRating.toFixed(1) : 'New'}
                      <span className="text-[#A8A9AF] font-normal">({reviewCount} reviews)</span>
                    </span>
                  </div>

                  <p className="mt-3 text-sm text-[#292B31]/80 leading-relaxed">
                    {offer.description}
                  </p>

                  {/* Available Slots Preview */}
                  <div className="mt-4 pt-3 border-t border-[#D9DADD]/65">
                    <p className="font-mono text-[11px] uppercase tracking-wider text-[#A8A9AF] mb-2">
                      Available Slots ({availableSlots.length})
                    </p>
                    {availableSlots.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {availableSlots.slice(0, 2).map((slot) => (
                          <span
                            key={slot.id}
                            className="text-[11px] font-mono tabular-nums text-[#292B31] bg-[#ECEEEF] px-2.5 py-1 rounded-lg border border-[#D9DADD]/70"
                          >
                            {formatLocalDate(slot.startTimeISO)} · {formatLocalTime(slot.startTimeISO)}
                          </span>
                        ))}
                        {availableSlots.length > 2 && (
                          <span className="text-[11px] font-mono text-[#A8A9AF] px-1.5 py-1">
                            +{availableSlots.length - 2} more
                          </span>
                        )}
                      </div>
                    ) : (
                      <p className="text-xs text-[#A8A9AF]">No upcoming slots open</p>
                    )}
                  </div>
                </div>

                {/* Footer: Mentor + CTA */}
                <div className="mt-5 pt-4 border-t border-[#D9DADD]/70 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <MemberAvatar member={mentor} size="sm" />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#18191D] truncate">
                        {mentor?.name}
                        {isOwnOffer && (
                          <span className="ml-1 font-mono text-[10px] text-[#FF4D61]">(You)</span>
                        )}
                      </p>
                      <p className="text-[11px] text-[#A8A9AF] truncate">{mentor?.role}</p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => openBookingModal(offer)}
                    className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 ${
                      isOwnOffer ? 'neu-btn text-[#292B31]' : 'btn-coral'
                    }`}
                  >
                    Book Session
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* BOOKING MODAL */}
      {bookingOffer && activeModalData && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#18191D]/65 backdrop-blur-sm overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="booking-modal-title"
        >
          <div className="w-full max-w-xl rounded-3xl bg-[#F4F4F5] p-6 sm:p-7 shadow-2xl border border-white text-[#18191D] my-auto">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-wider text-[#A8A9AF]">
                  Session Booking · Escrow Protected
                </p>
                <h2 id="booking-modal-title" className="mt-1 font-display text-2xl font-bold">
                  {bookingOffer.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={closeBookingModal}
                className="neu-circle w-9 h-9 rounded-full flex items-center justify-center text-[#292B31] hover:text-[#18191D]"
                aria-label="Close booking modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Mentor + Cost Summary */}
            <div className="mt-5 neu-card-flat rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <MemberAvatar member={activeModalData.mentor} size="md" />
                <div>
                  <p className="text-sm font-semibold text-[#18191D]">
                    Mentor: {activeModalData.mentor?.name}
                  </p>
                  <p className="text-xs text-[#A8A9AF]">
                    {bookingOffer.category} · {bookingOffer.difficulty} ·{' '}
                    {bookingOffer.durationMinutes} mins
                  </p>
                </div>
              </div>
              <div className="sm:text-right">
                <p className="font-mono text-xs text-[#A8A9AF]">Session Cost</p>
                <p className="font-display text-xl font-bold tabular-nums text-[#FF4D61]">
                  {bookingOffer.creditCost} Credits
                </p>
              </div>
            </div>

            <p className="mt-4 text-sm text-[#292B31]/85 leading-relaxed">
              {bookingOffer.description}
            </p>

            {/* Recent Learner Reviews Preview */}
            {activeModalData.offerReviews.length > 0 && (
              <div className="mt-4 pt-4 border-t border-[#D9DADD]/70">
                <p className="font-mono text-[11px] uppercase tracking-wider text-[#A8A9AF] mb-2">
                  Recent Peer Review ({activeModalData.averageRating.toFixed(1)} ★ ·{' '}
                  {activeModalData.reviewCount} total)
                </p>
                <p className="text-xs italic text-[#292B31]/80">
                  “{activeModalData.offerReviews[0].comment || 'Great peer learning session.'}”
                </p>
              </div>
            )}

            {/* Slot Selection */}
            <div className="mt-5">
              <label className="block font-mono text-[11px] uppercase tracking-wider text-[#A8A9AF] mb-2.5">
                Select an Available Time Slot
              </label>

              {activeModalData.availableSlots.length === 0 ? (
                <div className="neu-inset rounded-2xl p-4 text-sm text-[#292B31]/75">
                  All scheduled slots for this offer are currently booked or past.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-52 overflow-y-auto pr-1">
                  {activeModalData.availableSlots.map((slot) => {
                    const isSelected = selectedSlotId === slot.id;
                    return (
                      <button
                        key={slot.id}
                        type="button"
                        onClick={() => {
                          setSelectedSlotId(slot.id);
                          setBookingError('');
                        }}
                        className={`p-3 rounded-2xl text-left transition-all border ${
                          isSelected
                            ? 'bg-[#18191D] text-white border-[#18191D] shadow-md'
                            : 'neu-btn text-[#18191D] border-transparent'
                        }`}
                      >
                        <div className="flex items-center gap-2 text-xs font-medium">
                          <Calendar
                            className={`w-3.5 h-3.5 ${
                              isSelected ? 'text-[#FF9B45]' : 'text-[#FF4D61]'
                            }`}
                          />
                          <span>{formatLocalDate(slot.startTimeISO)}</span>
                        </div>
                        <div className="mt-1 flex items-center gap-2 font-mono text-xs tabular-nums opacity-85">
                          <Clock className="w-3.5 h-3.5" />
                          <span>{formatLocalTime(slot.startTimeISO)}</span>
                          <span>·</span>
                          <span>{slot.durationMinutes}m</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Wallet Check */}
            <div className="mt-5 neu-inset rounded-2xl p-4 flex items-center justify-between text-xs">
              <div>
                <p className="text-[#A8A9AF]">Your Current Balance ({currentMember.name})</p>
                <p className="font-mono text-sm font-bold tabular-nums text-[#18191D] mt-0.5">
                  {currentBalance} Credits
                </p>
              </div>
              <div className="text-right">
                <p className="text-[#A8A9AF]">After Escrow Hold</p>
                <p
                  className={`font-mono text-sm font-bold tabular-nums mt-0.5 ${
                    currentBalance - bookingOffer.creditCost < 0
                      ? 'text-[#FF4D61]'
                      : 'text-emerald-600'
                  }`}
                >
                  {currentBalance - bookingOffer.creditCost} Credits
                </p>
              </div>
            </div>

            {/* Validation / Error Banner */}
            {(bookingError || bookingOffer.mentorId === currentMember.id) && (
              <div className="mt-4 rounded-2xl bg-[#FF4D61]/10 border border-[#FF4D61]/30 px-4 py-3 flex items-start gap-2.5 text-xs text-[#B91C1C]">
                <AlertCircle className="w-4 h-4 text-[#FF4D61] shrink-0 mt-0.5" />
                <span>
                  {bookingError ||
                    'You are the mentor for this offer. Cannot book your own offer.'}
                </span>
              </div>
            )}

            {/* Modal Actions */}
            <div className="mt-6 flex flex-col-reverse sm:flex-row sm:items-center justify-end gap-3">
              <button
                type="button"
                onClick={closeBookingModal}
                className="neu-btn px-5 py-2.5 rounded-xl text-sm font-medium text-[#18191D]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={onConfirmBooking}
                disabled={!selectedSlotId}
                className="btn-coral px-6 py-2.5 rounded-xl text-sm font-semibold"
              >
                Confirm Booking
              </button>
            </div>
          </div>
        </div>
      )}

      {/* BOOKING CONFIRMATION MODAL */}
      {confirmedBooking && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#18191D]/65 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-modal-title"
        >
          <div className="w-full max-w-md rounded-3xl bg-[#F4F4F5] p-6 sm:p-7 shadow-2xl border border-white text-[#18191D]">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6" />
            </div>

            <h2 id="confirm-modal-title" className="mt-4 font-display text-2xl font-bold">
              YOUR SESSION IS CONFIRMED!
            </h2>
            <p className="mt-1 text-sm text-[#292B31]/80">
              Credits are safely held in platform escrow until session completion.
            </p>

            <div className="mt-5 neu-inset rounded-2xl p-4 space-y-2.5 text-sm">
              <div className="flex justify-between gap-2">
                <span className="text-[#A8A9AF]">Booking ID</span>
                <span className="font-mono font-bold text-[#18191D]">{confirmedBooking.id}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#A8A9AF]">Skill</span>
                <span className="font-semibold text-right">{confirmedBooking.skillTitle}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#A8A9AF]">Mentor</span>
                <span className="font-medium">
                  {getMemberById(confirmedBooking.mentorId)?.name}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#A8A9AF]">Date</span>
                <span className="font-mono text-xs tabular-nums">
                  {formatLocalDate(confirmedBooking.startTimeISO)}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#A8A9AF]">Time</span>
                <span className="font-mono text-xs tabular-nums">
                  {formatLocalTime(confirmedBooking.startTimeISO)}
                </span>
              </div>
              <div className="pt-2 border-t border-[#D9DADD] flex justify-between gap-2">
                <span className="text-[#A8A9AF]">Credits Deducted</span>
                <span className="font-mono font-bold tabular-nums text-[#FF4D61]">
                  -{confirmedBooking.creditCost} Credits
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#A8A9AF]">Remaining Balance</span>
                <span className="font-mono font-bold tabular-nums text-[#18191D]">
                  {currentBalance} Credits
                </span>
              </div>
            </div>

            <div className="mt-6 flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={() => {
                  setConfirmedBooking(null);
                  setActiveModule('sessions');
                }}
                className="btn-coral flex-1 py-2.5 rounded-xl text-sm font-semibold"
              >
                Go to My Sessions
              </button>
              <button
                type="button"
                onClick={() => setConfirmedBooking(null)}
                className="neu-btn flex-1 py-2.5 rounded-xl text-sm font-medium text-[#18191D]"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
