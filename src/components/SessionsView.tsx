import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Clock,
  MessageSquare,
  Star,
  X,
  XCircle,
} from 'lucide-react';
import { useSkillSwap } from '../context/SkillSwapContext';
import { Booking, BookingStatus } from '../types/skillswap';
import {
  formatLocalDate,
  formatLocalTime,
  getCancellationPreview,
} from '../utils/skillswapEngine';
import { MemberAvatar } from './MemberAvatar';

type SessionTab = 'All' | 'Upcoming' | 'Completed' | 'Cancelled';

const TABS: SessionTab[] = ['All', 'Upcoming', 'Completed', 'Cancelled'];

export const SessionsView: React.FC = () => {
  const {
    state,
    currentMember,
    getMemberById,
    handleCancelSession,
    handleCompleteSession,
    handleSubmitReview,
    setActiveModule,
  } = useSkillSwap();

  const [activeTab, setActiveTab] = useState<SessionTab>('All');
  const [roleFilter, setRoleFilter] = useState<'all' | 'learning' | 'teaching'>('all');

  // Cancel confirmation modal state
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);

  // Review modal state
  const [reviewTarget, setReviewTarget] = useState<Booking | null>(null);
  const [reviewRating, setReviewRating] = useState<number>(5);
  const [reviewComment, setReviewComment] = useState<string>('');
  const [reviewError, setReviewError] = useState<string>('');

  const memberBookings = useMemo(() => {
    return state.bookings
      .filter((b) => {
        const involvesMember =
          b.learnerId === currentMember.id || b.mentorId === currentMember.id;
        if (!involvesMember) return false;
        if (roleFilter === 'learning') return b.learnerId === currentMember.id;
        if (roleFilter === 'teaching') return b.mentorId === currentMember.id;
        return true;
      })
      .sort((a, b) => new Date(b.startTimeISO).getTime() - new Date(a.startTimeISO).getTime());
  }, [state.bookings, currentMember.id, roleFilter]);

  const summary = useMemo(() => {
    const relevant = state.bookings.filter(
      (b) => b.learnerId === currentMember.id || b.mentorId === currentMember.id
    );
    const upcoming = relevant.filter((b) => b.status === 'Booked').length;
    const completed = relevant.filter((b) => b.status === 'Completed').length;
    const cancelled = relevant.filter((b) => b.status === 'Cancelled').length;
    const learnedMinutes = relevant
      .filter((b) => b.learnerId === currentMember.id && b.status === 'Completed')
      .reduce((acc, b) => acc + b.durationMinutes, 0);

    return {
      upcoming,
      completed,
      cancelled,
      hoursLearned: Number((learnedMinutes / 60).toFixed(1)),
    };
  }, [state.bookings, currentMember.id]);

  const filteredBookings = useMemo(() => {
    if (activeTab === 'All') return memberBookings;
    if (activeTab === 'Upcoming') return memberBookings.filter((b) => b.status === 'Booked');
    if (activeTab === 'Completed') return memberBookings.filter((b) => b.status === 'Completed');
    return memberBookings.filter((b) => b.status === 'Cancelled');
  }, [memberBookings, activeTab]);

  const getStatusStyle = (status: BookingStatus) => {
    switch (status) {
      case 'Booked':
        return 'bg-[#FF9B45]/14 text-[#B45309] border-[#FF9B45]/30';
      case 'Completed':
        return 'bg-emerald-500/12 text-emerald-700 border-emerald-500/25';
      case 'Cancelled':
        return 'bg-[#FF4D61]/12 text-[#D92D45] border-[#FF4D61]/25';
    }
  };

  const cancelPreview = cancelTarget
    ? getCancellationPreview(cancelTarget, currentMember.id, Date.now())
    : null;

  const onConfirmCancel = () => {
    if (!cancelTarget) return;
    const res = handleCancelSession(cancelTarget.id);
    if (res.ok) {
      setCancelTarget(null);
    }
  };

  const onOpenReview = (booking: Booking) => {
    setReviewTarget(booking);
    setReviewRating(5);
    setReviewComment('');
    setReviewError('');
  };

  const onConfirmReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewTarget) return;
    const res = handleSubmitReview(reviewTarget.id, reviewRating, reviewComment);
    if (!res.ok) {
      setReviewError(res.error || 'Could not submit review.');
      return;
    }
    setReviewTarget(null);
    setReviewComment('');
    setReviewError('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-[#A8A9AF]">
            Session Management
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#18191D] text-balance">
            YOUR LEARNING JOURNEY.
          </h1>
        </div>

        <button
          type="button"
          onClick={() => setActiveModule('marketplace')}
          className="btn-coral px-5 py-2.5 rounded-xl text-xs font-semibold self-start lg:self-auto whitespace-nowrap shrink-0"
        >
          Book New Session
        </button>
      </div>

      {/* 4 Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="neu-card rounded-2xl p-5">
          <p className="font-mono text-[11px] uppercase tracking-wider text-[#A8A9AF]">
            Upcoming Sessions
          </p>
          <p className="mt-2 font-display text-3xl font-bold tabular-nums text-[#18191D]">
            {summary.upcoming}
          </p>
        </div>

        <div className="neu-card rounded-2xl p-5">
          <p className="font-mono text-[11px] uppercase tracking-wider text-[#A8A9AF]">
            Completed Sessions
          </p>
          <p className="mt-2 font-display text-3xl font-bold tabular-nums text-emerald-600">
            {summary.completed}
          </p>
        </div>

        <div className="neu-card rounded-2xl p-5">
          <p className="font-mono text-[11px] uppercase tracking-wider text-[#A8A9AF]">
            Cancelled Sessions
          </p>
          <p className="mt-2 font-display text-3xl font-bold tabular-nums text-[#FF4D61]">
            {summary.cancelled}
          </p>
        </div>

        <div className="neu-card rounded-2xl p-5">
          <p className="font-mono text-[11px] uppercase tracking-wider text-[#A8A9AF]">
            Total Hours Learned
          </p>
          <p className="mt-2 font-display text-3xl font-bold tabular-nums text-[#18191D]">
            {summary.hoursLearned}h
          </p>
        </div>
      </div>

      {/* Tabs + Role Filter */}
      <div className="neu-card rounded-3xl p-5 sm:p-7">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-[#D9DADD]">
          <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Session status tabs">
            {TABS.map((tab) => {
              const active = activeTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab)}
                  className={`px-4 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 transition-all ${
                    active ? 'btn-coral' : 'neu-btn text-[#292B31]'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5 text-xs">
            <span className="text-[#A8A9AF] mr-1">Role:</span>
            {(['all', 'learning', 'teaching'] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRoleFilter(r)}
                className={`px-3 py-1.5 rounded-lg capitalize font-medium transition-colors ${
                  roleFilter === r
                    ? 'bg-[#18191D] text-white'
                    : 'bg-[#ECEEEF] text-[#292B31] hover:text-[#18191D]'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        {/* Sessions List */}
        {filteredBookings.length === 0 ? (
          <div className="py-14 text-center">
            <p className="font-display text-lg font-bold text-[#18191D]">
              No {activeTab === 'All' ? '' : `${activeTab.toLowerCase()} `}sessions found
            </p>
            <p className="mt-1.5 text-sm text-[#292B31]/75">
              Explore the Marketplace to book a skill session with another student.
            </p>
            <button
              type="button"
              onClick={() => setActiveModule('marketplace')}
              className="mt-5 btn-coral px-5 py-2.5 rounded-xl text-xs font-semibold"
            >
              Explore Marketplace
            </button>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            {filteredBookings.map((booking) => {
              const isLearner = booking.learnerId === currentMember.id;
              const counterpart = getMemberById(
                isLearner ? booking.mentorId : booking.learnerId
              );
              const existingReview = state.reviews.find((r) => r.bookingId === booking.id);
              const hasStarted = Date.now() >= new Date(booking.startTimeISO).getTime();

              return (
                <article
                  key={booking.id}
                  className="neu-card-flat rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
                >
                  <div className="flex items-start gap-4 min-w-0">
                    <MemberAvatar member={counterpart} size="md" />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h2 className="font-display text-lg font-bold text-[#18191D]">
                          {booking.skillTitle}
                        </h2>
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg border text-xs font-medium ${getStatusStyle(
                            booking.status
                          )}`}
                        >
                          {booking.status === 'Booked' && <Clock className="w-3 h-3" />}
                          {booking.status === 'Completed' && <CheckCircle2 className="w-3 h-3" />}
                          {booking.status === 'Cancelled' && <XCircle className="w-3 h-3" />}
                          <span>{booking.status}</span>
                        </span>
                      </div>

                      <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-[#292B31]/80">
                        <span className="font-medium text-[#18191D]">
                          {isLearner
                            ? `Mentor: ${counterpart?.name ?? 'Unknown'}`
                            : `Learner: ${counterpart?.name ?? 'Unknown'}`}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono text-[#A8A9AF]">{booking.id}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums text-[#FF4D61] font-semibold">
                          {booking.creditCost} Credits
                        </span>
                      </div>

                      <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-[#292B31]/75 font-mono tabular-nums">
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-[#A8A9AF]" />
                          {formatLocalDate(booking.startTimeISO)}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-[#A8A9AF]" />
                          {formatLocalTime(booking.startTimeISO)} ({booking.durationMinutes}m)
                        </span>
                      </div>

                      {/* Display Cancellation Note */}
                      {booking.status === 'Cancelled' && booking.cancellationPolicyApplied && (
                        <p className="mt-2 text-xs text-[#292B31]/70">
                          {booking.cancellationPolicyApplied === 'full_refund_learner' &&
                            'Cancelled >2h before start · Full refund issued from escrow.'}
                          {booking.cancellationPolicyApplied === 'late_no_refund_mentor_comp' &&
                            'Late cancellation (within 2h) · Escrowed credits paid to mentor.'}
                          {booking.cancellationPolicyApplied === 'full_refund_mentor_cancel' &&
                            'Cancelled by mentor · Full refund returned to learner.'}
                        </p>
                      )}

                      {/* Display Submitted Review */}
                      {existingReview && (
                        <div className="mt-3 pt-3 border-t border-[#D9DADD]/70">
                          <div className="flex items-center gap-1.5">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star
                                key={star}
                                className={`w-3.5 h-3.5 ${
                                  star <= existingReview.rating
                                    ? 'fill-[#FF9B45] text-[#FF9B45]'
                                    : 'text-[#D9DADD]'
                                }`}
                              />
                            ))}
                            <span className="ml-1 font-mono text-xs text-[#292B31]">
                              {existingReview.rating}/5 Submitted
                            </span>
                          </div>
                          {existingReview.comment && (
                            <p className="mt-1 text-xs text-[#292B31]/80 italic">
                              “{existingReview.comment}”
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    {booking.status === 'Booked' && !isLearner && (
                      <button
                        type="button"
                        disabled={!hasStarted}
                        onClick={() => handleCompleteSession(booking.id)}
                        className="btn-coral px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0"
                        title={
                          hasStarted
                            ? 'Release escrow credits to your wallet'
                            : 'Available once scheduled start time has passed'
                        }
                      >
                        {hasStarted
                          ? 'Mark as Completed'
                          : `Starts ${formatLocalTime(booking.startTimeISO)}`}
                      </button>
                    )}

                    {booking.status === 'Booked' && (
                      <button
                        type="button"
                        onClick={() => setCancelTarget(booking)}
                        className="neu-btn px-4 py-2 rounded-xl text-xs font-semibold text-[#D92D45] whitespace-nowrap shrink-0"
                      >
                        Cancel Session
                      </button>
                    )}

                    {booking.status === 'Completed' && isLearner && !existingReview && (
                      <button
                        type="button"
                        onClick={() => onOpenReview(booking)}
                        className="btn-coral px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>Leave Review</span>
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* CANCELLATION POLICY CONFIRMATION MODAL */}
      {cancelTarget && cancelPreview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#18191D]/65 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cancel-modal-title"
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
                aria-label="Close cancellation dialog"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <h2 id="cancel-modal-title" className="mt-4 font-display text-xl font-bold">
              Confirm Session Cancellation
            </h2>
            <p className="mt-1 font-mono text-xs text-[#A8A9AF]">
              {cancelTarget.id} · {cancelTarget.skillTitle}
            </p>

            <div className="mt-4 neu-inset rounded-2xl p-4">
              <p className="text-xs font-semibold text-[#18191D]">{cancelPreview.title}</p>
              <p className="mt-1.5 text-xs text-[#292B31]/80 leading-relaxed">
                {cancelPreview.description}
              </p>

              <div className="mt-3 pt-3 border-t border-[#D9DADD] flex items-center justify-between text-xs font-mono">
                <span className="text-[#A8A9AF]">Escrow Settlement</span>
                <span
                  className={`font-bold ${
                    cancelPreview.refundToLearner > 0 ? 'text-emerald-600' : 'text-[#FF4D61]'
                  }`}
                >
                  {cancelPreview.refundToLearner > 0
                    ? `+${cancelPreview.refundToLearner} Credits Refunded to Learner`
                    : `${cancelPreview.compensationToMentor} Credits Paid to Mentor`}
                </span>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setCancelTarget(null)}
                className="neu-btn px-4 py-2.5 rounded-xl text-xs font-semibold text-[#18191D]"
              >
                Keep Session
              </button>
              <button
                type="button"
                onClick={onConfirmCancel}
                className="btn-coral px-5 py-2.5 rounded-xl text-xs font-semibold"
              >
                Confirm Cancellation
              </button>
            </div>
          </div>
        </div>
      )}

      {/* REVIEW MODAL */}
      {reviewTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#18191D]/65 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="review-modal-title"
        >
          <form
            onSubmit={onConfirmReview}
            className="w-full max-w-md rounded-3xl bg-[#F4F4F5] p-6 sm:p-7 shadow-2xl border border-white text-[#18191D]"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-wider text-[#A8A9AF]">
                  Session Review
                </p>
                <h2 id="review-modal-title" className="mt-1 font-display text-xl font-bold">
                  {reviewTarget.skillTitle}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setReviewTarget(null)}
                className="neu-circle w-8 h-8 rounded-full flex items-center justify-center"
                aria-label="Close review modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-5">
              <label className="block text-xs font-medium text-[#292B31] mb-2">
                Rating (1 to 5 Stars)
              </label>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setReviewRating(star)}
                    className="neu-circle w-10 h-10 rounded-full flex items-center justify-center transition-transform hover:scale-105"
                    aria-label={`Rate ${star} stars`}
                  >
                    <Star
                      className={`w-5 h-5 ${
                        star <= reviewRating
                          ? 'fill-[#FF9B45] text-[#FF9B45]'
                          : 'text-[#A8A9AF]'
                      }`}
                    />
                  </button>
                ))}
                <span className="ml-2 font-mono text-sm font-bold tabular-nums">
                  {reviewRating}.0
                </span>
              </div>
            </div>

            <div className="mt-5">
              <label
                htmlFor="review-comment"
                className="block text-xs font-medium text-[#292B31] mb-2"
              >
                Written Feedback (Optional)
              </label>
              <textarea
                id="review-comment"
                rows={3}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Share what helped you most during this session..."
                className="w-full neu-inset rounded-2xl p-3.5 text-sm text-[#18191D] placeholder:text-[#A8A9AF] resize-none"
              />
            </div>

            {reviewError && (
              <p className="mt-3 text-xs text-[#FF4D61] font-medium">{reviewError}</p>
            )}

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setReviewTarget(null)}
                className="neu-btn px-4 py-2.5 rounded-xl text-xs font-semibold text-[#18191D]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn-coral px-5 py-2.5 rounded-xl text-xs font-semibold"
              >
                Submit Review
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
