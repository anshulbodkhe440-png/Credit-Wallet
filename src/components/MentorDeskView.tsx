import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Clock,
  Plus,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { useSkillSwap } from '../context/SkillSwapContext';
import { Booking, DifficultyLevel, SkillCategory } from '../types/skillswap';
import {
  formatLocalDate,
  formatLocalTime,
  getCancellationPreview,
  getOfferRatingStats,
  intervalsOverlap,
  isSlotAvailableForBooking,
} from '../utils/skillswapEngine';
import { MemberAvatar } from './MemberAvatar';

const CATEGORIES: SkillCategory[] = [
  'Programming',
  'Design',
  'Data & AI',
  'Communication',
  'Media',
];

const DIFFICULTIES: DifficultyLevel[] = ['Beginner', 'Intermediate', 'Advanced'];

function getDefaultFutureDate(): string {
  const d = new Date(Date.now() + 24 * 60 * 60 * 1000);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export const MentorDeskView: React.FC = () => {
  const {
    state,
    currentMember,
    walletMetrics,
    getMemberById,
    handleCreateOffer,
    handleCompleteSession,
    handleCancelSession,
  } = useSkillSwap();

  // Create Offer Form State
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<SkillCategory>('Programming');
  const [description, setDescription] = useState('');
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('Beginner');
  const [creditCost, setCreditCost] = useState<number>(3);
  const [durationMinutes, setDurationMinutes] = useState<number>(60);
  const [slotDate, setSlotDate] = useState<string>(getDefaultFutureDate);
  const [slotTime, setSlotTime] = useState<string>('16:00');
  const [queuedSlots, setQueuedSlots] = useState<string[]>([]);
  const [formError, setFormError] = useState<string>('');

  // Mentor Cancel Confirmation Modal
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);

  const myOffers = useMemo(
    () => state.offers.filter((o) => o.mentorId === currentMember.id),
    [state.offers, currentMember.id]
  );

  const incomingBookings = useMemo(() => {
    return state.bookings
      .filter((b) => b.mentorId === currentMember.id)
      .sort((a, b) => new Date(a.startTimeISO).getTime() - new Date(b.startTimeISO).getTime());
  }, [state.bookings, currentMember.id]);

  const mentorStats = useMemo(() => {
    const upcomingTeaching = incomingBookings.filter((b) => b.status === 'Booked').length;
    const completedTeaching = incomingBookings.filter((b) => b.status === 'Completed').length;
    return {
      activeOffers: myOffers.length,
      upcomingTeaching,
      completedTeaching,
      totalCreditsEarned: walletMetrics.totalEarned,
    };
  }, [myOffers.length, incomingBookings, walletMetrics.totalEarned]);

  const handleAddSlot = () => {
    setFormError('');
    if (!slotDate || !slotTime) {
      setFormError('Please select both a date and time for the slot.');
      return;
    }

    const candidate = new Date(`${slotDate}T${slotTime}`);
    if (Number.isNaN(candidate.getTime())) {
      setFormError('Invalid date or time value.');
      return;
    }

    if (candidate.getTime() <= Date.now()) {
      setFormError('Availability slots must be strictly in the future.');
      return;
    }

    const candidateISO = candidate.toISOString();
    const overlapQueued = queuedSlots.some((existingISO) =>
      intervalsOverlap(candidateISO, durationMinutes, existingISO, durationMinutes)
    );
    if (overlapQueued) {
      setFormError('This slot duplicates or overlaps with a slot already added.');
      return;
    }

    setQueuedSlots((prev) =>
      [...prev, candidateISO].sort((a, b) => new Date(a).getTime() - new Date(b).getTime())
    );
  };

  const handleRemoveSlot = (iso: string) => {
    setQueuedSlots((prev) => prev.filter((s) => s !== iso));
  };

  const onSubmitOffer = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    const res = handleCreateOffer({
      title,
      category,
      description,
      difficulty,
      creditCost,
      durationMinutes,
      slotStartISOs: queuedSlots,
    });

    if (!res.ok) {
      setFormError(res.error || 'Could not create skill offer.');
      return;
    }

    // Reset form
    setTitle('');
    setDescription('');
    setCreditCost(3);
    setDurationMinutes(60);
    setQueuedSlots([]);
    setFormError('');
  };

  const cancelPreview = cancelTarget
    ? getCancellationPreview(cancelTarget, currentMember.id, Date.now())
    : null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-[#A8A9AF]">
            Mentor Desk
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#18191D] text-balance">
            SHARE YOUR KNOWLEDGE. EARN YOUR CREDITS.
          </h1>
        </div>

        <div className="neu-card-flat rounded-2xl px-4 py-3 flex items-center gap-3 self-start lg:self-auto">
          <MemberAvatar member={currentMember} size="sm" />
          <div>
            <p className="text-xs text-[#A8A9AF]">Publishing as Mentor</p>
            <p className="text-sm font-semibold text-[#18191D]">{currentMember.name}</p>
          </div>
        </div>
      </div>

      {/* 4 Mentor Statistics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="neu-card rounded-2xl p-5">
          <p className="font-mono text-[11px] uppercase tracking-wider text-[#A8A9AF]">
            Total Active Offers
          </p>
          <p className="mt-2 font-display text-3xl font-bold tabular-nums text-[#18191D]">
            {mentorStats.activeOffers}
          </p>
        </div>

        <div className="neu-card rounded-2xl p-5">
          <p className="font-mono text-[11px] uppercase tracking-wider text-[#A8A9AF]">
            Upcoming Teaching
          </p>
          <p className="mt-2 font-display text-3xl font-bold tabular-nums text-[#FF9B45]">
            {mentorStats.upcomingTeaching}
          </p>
        </div>

        <div className="neu-card rounded-2xl p-5">
          <p className="font-mono text-[11px] uppercase tracking-wider text-[#A8A9AF]">
            Completed Sessions
          </p>
          <p className="mt-2 font-display text-3xl font-bold tabular-nums text-emerald-600">
            {mentorStats.completedTeaching}
          </p>
        </div>

        <div className="neu-card rounded-2xl p-5">
          <p className="font-mono text-[11px] uppercase tracking-wider text-[#A8A9AF]">
            Total Credits Earned
          </p>
          <p className="mt-2 font-display text-3xl font-bold tabular-nums text-[#FF4D61]">
            +{mentorStats.totalCreditsEarned}
          </p>
        </div>
      </div>

      {/* Main Split: Create Offer Form + Incoming Bookings */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Create Skill Offer Form */}
        <section className="lg:col-span-5 neu-card rounded-3xl p-6 sm:p-7">
          <h2 className="font-display text-xl font-bold text-[#18191D]">Create Skill Offer</h2>
          <p className="mt-1 text-xs text-[#292B31]/75">
            Offers go live immediately in the Marketplace with {currentMember.name} as mentor.
          </p>

          <form onSubmit={onSubmitOffer} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="offer-title"
                className="block text-xs font-medium text-[#292B31] mb-1.5"
              >
                Skill Title *
              </label>
              <input
                id="offer-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., React & TypeScript Workshop"
                className="w-full neu-inset rounded-xl px-3.5 py-2.5 text-sm text-[#18191D] placeholder:text-[#A8A9AF]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="offer-category"
                  className="block text-xs font-medium text-[#292B31] mb-1.5"
                >
                  Category *
                </label>
                <select
                  id="offer-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as SkillCategory)}
                  className="w-full neu-inset rounded-xl px-3 py-2.5 text-sm text-[#18191D] bg-[#ECEEEF]"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="offer-difficulty"
                  className="block text-xs font-medium text-[#292B31] mb-1.5"
                >
                  Difficulty *
                </label>
                <select
                  id="offer-difficulty"
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value as DifficultyLevel)}
                  className="w-full neu-inset rounded-xl px-3 py-2.5 text-sm text-[#18191D] bg-[#ECEEEF]"
                >
                  {DIFFICULTIES.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="offer-desc"
                className="block text-xs font-medium text-[#292B31] mb-1.5"
              >
                Description *
              </label>
              <textarea
                id="offer-desc"
                rows={3}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe what learners will build or master during this session..."
                className="w-full neu-inset rounded-xl p-3 text-sm text-[#18191D] placeholder:text-[#A8A9AF] resize-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#292B31] mb-1.5">
                  Credit Cost (1–5) *
                </label>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((cost) => (
                    <button
                      key={cost}
                      type="button"
                      onClick={() => setCreditCost(cost)}
                      className={`flex-1 py-2 rounded-xl font-mono text-xs font-bold transition-all ${
                        creditCost === cost ? 'btn-coral' : 'neu-btn text-[#18191D]'
                      }`}
                    >
                      {cost}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="offer-duration"
                  className="block text-xs font-medium text-[#292B31] mb-1.5"
                >
                  Session Duration *
                </label>
                <select
                  id="offer-duration"
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(Number(e.target.value))}
                  className="w-full neu-inset rounded-xl px-3 py-2 text-sm text-[#18191D] bg-[#ECEEEF]"
                >
                  <option value={30}>30 minutes</option>
                  <option value={45}>45 minutes</option>
                  <option value={60}>60 minutes</option>
                  <option value={90}>90 minutes</option>
                </select>
              </div>
            </div>

            {/* Future Date & Time Slot Builder */}
            <div className="pt-2 border-t border-[#D9DADD]/70">
              <label className="block text-xs font-medium text-[#292B31] mb-2">
                Available Date & Time Slots *
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                <input
                  type="date"
                  value={slotDate}
                  onChange={(e) => setSlotDate(e.target.value)}
                  aria-label="Available date"
                  className="sm:col-span-5 neu-inset rounded-xl px-3 py-2 text-xs font-mono text-[#18191D]"
                />
                <input
                  type="time"
                  value={slotTime}
                  onChange={(e) => setSlotTime(e.target.value)}
                  aria-label="Available time"
                  className="sm:col-span-4 neu-inset rounded-xl px-3 py-2 text-xs font-mono text-[#18191D]"
                />
                <button
                  type="button"
                  onClick={handleAddSlot}
                  className="sm:col-span-3 neu-btn rounded-xl px-3 py-2 text-xs font-semibold text-[#18191D] inline-flex items-center justify-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5 text-[#FF4D61]" />
                  <span>Add</span>
                </button>
              </div>

              {queuedSlots.length > 0 ? (
                <div className="mt-3 space-y-1.5">
                  {queuedSlots.map((iso) => (
                    <div
                      key={iso}
                      className="neu-card-flat rounded-xl px-3 py-2 flex items-center justify-between text-xs"
                    >
                      <span className="font-mono tabular-nums text-[#18191D]">
                        {formatLocalDate(iso)} · {formatLocalTime(iso)}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveSlot(iso)}
                        className="text-[#A8A9AF] hover:text-[#FF4D61] p-0.5"
                        aria-label="Remove slot"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-2 text-[11px] text-[#A8A9AF]">
                  Add at least one future time slot for learners to book.
                </p>
              )}
            </div>

            {formError && (
              <div className="rounded-xl bg-[#FF4D61]/10 border border-[#FF4D61]/30 px-3.5 py-2.5 flex items-start gap-2 text-xs text-[#B91C1C]">
                <AlertCircle className="w-4 h-4 text-[#FF4D61] shrink-0 mt-0.5" />
                <span>{formError}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full btn-coral py-3 rounded-2xl text-sm font-display font-semibold"
            >
              Create Offer
            </button>
          </form>
        </section>

        {/* Right Column: Incoming Bookings + Active Offers */}
        <div className="lg:col-span-7 space-y-6">
          {/* Incoming Bookings */}
          <section className="neu-card rounded-3xl p-6 sm:p-7">
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#D9DADD]">
              <div>
                <h2 className="font-display text-xl font-bold text-[#18191D]">Incoming Bookings</h2>
                <p className="text-xs text-[#292B31]/75 mt-0.5">
                  Mark sessions completed once their scheduled start time has passed to release
                  escrow credits.
                </p>
              </div>
              <span className="font-mono text-xs text-[#A8A9AF] tabular-nums">
                {incomingBookings.length} total
              </span>
            </div>

            {incomingBookings.length === 0 ? (
              <div className="py-10 text-center">
                <p className="font-display text-base font-bold text-[#18191D]">
                  No incoming bookings for {currentMember.name} yet
                </p>
                <p className="mt-1 text-xs text-[#292B31]/75">
                  Switch to Aarav to see a pre-seeded session ready to complete, or book one of{' '}
                  {currentMember.name}’s offers as another member.
                </p>
              </div>
            ) : (
              <div className="mt-4 space-y-3.5">
                {incomingBookings.map((booking) => {
                  const learner = getMemberById(booking.learnerId);
                  const hasStarted = Date.now() >= new Date(booking.startTimeISO).getTime();

                  return (
                    <article
                      key={booking.id}
                      className="neu-card-flat rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="flex items-start gap-3.5 min-w-0">
                        <MemberAvatar member={learner} size="md" />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-display text-base font-bold text-[#18191D]">
                              {booking.skillTitle}
                            </h3>
                            <span
                              className={`px-2 py-0.5 rounded-lg border text-[11px] font-medium ${
                                booking.status === 'Booked'
                                  ? 'bg-[#FF9B45]/14 text-[#B45309] border-[#FF9B45]/30'
                                  : booking.status === 'Completed'
                                    ? 'bg-emerald-500/12 text-emerald-700 border-emerald-500/25'
                                    : 'bg-[#FF4D61]/12 text-[#D92D45] border-[#FF4D61]/25'
                              }`}
                            >
                              {booking.status}
                            </span>
                          </div>

                          <p className="mt-1 text-xs text-[#292B31]/80">
                            Learner: <strong className="text-[#18191D]">{learner?.name}</strong> ·{' '}
                            <span className="font-mono text-[#A8A9AF]">{booking.id}</span> ·{' '}
                            <span className="font-mono font-semibold text-emerald-700">
                              +{booking.creditCost} Credits
                            </span>
                          </p>

                          <div className="mt-1.5 flex flex-wrap items-center gap-3 font-mono text-[11px] text-[#292B31]/75 tabular-nums">
                            <span className="inline-flex items-center gap-1">
                              <Calendar className="w-3.5 h-3.5 text-[#A8A9AF]" />
                              {formatLocalDate(booking.startTimeISO)}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5 text-[#A8A9AF]" />
                              {formatLocalTime(booking.startTimeISO)}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {booking.status === 'Booked' && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleCompleteSession(booking.id)}
                              disabled={!hasStarted}
                              className="btn-coral px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0"
                            >
                              {hasStarted
                                ? 'Mark as Completed'
                                : `Starts ${formatLocalTime(booking.startTimeISO)}`}
                            </button>
                            <button
                              type="button"
                              onClick={() => setCancelTarget(booking)}
                              className="neu-btn px-3.5 py-2 rounded-xl text-xs font-semibold text-[#D92D45] whitespace-nowrap shrink-0"
                            >
                              Cancel
                            </button>
                          </>
                        )}

                        {booking.status === 'Completed' && (
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                            <CheckCircle2 className="w-4 h-4" />
                            <span>Paid Out</span>
                          </span>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          {/* Mentor's Published Offers */}
          <section className="neu-card rounded-3xl p-6 sm:p-7">
            <h2 className="font-display text-lg font-bold text-[#18191D]">
              Your Published Offers ({myOffers.length})
            </h2>

            {myOffers.length === 0 ? (
              <p className="mt-2 text-xs text-[#292B31]/75">
                You haven’t published any skill offers yet. Use the form on the left to create one.
              </p>
            ) : (
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {myOffers.map((offer) => {
                  const { averageRating, reviewCount } = getOfferRatingStats(
                    offer.id,
                    state.reviews
                  );
                  const openSlots = state.slots.filter(
                    (s) => s.offerId === offer.id && isSlotAvailableForBooking(s)
                  ).length;

                  return (
                    <div key={offer.id} className="neu-card-flat rounded-2xl p-4">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-display text-sm font-bold text-[#18191D]">
                          {offer.title}
                        </h3>
                        <span className="font-mono text-xs font-bold text-[#FF4D61] tabular-nums shrink-0">
                          {offer.creditCost} cr
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#A8A9AF]">
                        {offer.category} · {offer.difficulty} · {offer.durationMinutes}m
                      </p>
                      <div className="mt-3 pt-2.5 border-t border-[#D9DADD]/70 flex items-center justify-between text-xs">
                        <span className="inline-flex items-center gap-1 tabular-nums text-[#18191D]">
                          <Star className="w-3.5 h-3.5 fill-[#FF9B45] text-[#FF9B45]" />
                          {reviewCount > 0 ? averageRating.toFixed(1) : 'New'} ({reviewCount})
                        </span>
                        <span className="font-mono text-[11px] text-[#292B31]/75 tabular-nums">
                          {openSlots} open slots
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>

      {/* MENTOR CANCELLATION MODAL */}
      {cancelTarget && cancelPreview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#18191D]/65 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="mentor-cancel-title"
        >
          <div className="w-full max-w-md rounded-3xl bg-[#F4F4F5] p-6 sm:p-7 shadow-2xl border border-white text-[#18191D]">
            <div className="flex items-start justify-between gap-3">
              <div className="w-11 h-11 rounded-2xl bg-[#FF4D61]/15 text-[#FF4D61] flex items-center justify-center">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <button
                type="button"
                onClick={() => setCancelTarget(null)}
                className="neu-circle w-8 h-8 rounded-full flex items-center justify-center"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <h2 id="mentor-cancel-title" className="mt-4 font-display text-xl font-bold">
              Cancel Teaching Session?
            </h2>
            <p className="mt-1 font-mono text-xs text-[#A8A9AF]">
              {cancelTarget.id} · {cancelTarget.skillTitle}
            </p>

            <div className="mt-4 neu-inset rounded-2xl p-4">
              <p className="text-xs font-semibold text-[#18191D]">{cancelPreview.title}</p>
              <p className="mt-1.5 text-xs text-[#292B31]/80 leading-relaxed">
                {cancelPreview.description}
              </p>
            </div>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setCancelTarget(null)}
                className="neu-btn px-4 py-2.5 rounded-xl text-xs font-semibold text-[#18191D]"
              >
                Keep Booking
              </button>
              <button
                type="button"
                onClick={() => {
                  const res = handleCancelSession(cancelTarget.id);
                  if (res.ok) setCancelTarget(null);
                }}
                className="btn-coral px-5 py-2.5 rounded-xl text-xs font-semibold"
              >
                Cancel & Refund Learner
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
