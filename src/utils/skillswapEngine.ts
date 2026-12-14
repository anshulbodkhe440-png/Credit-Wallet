import {
  ActionResult,
  Booking,
  DifficultyLevel,
  LedgerTransaction,
  Review,
  SkillCategory,
  SkillOffer,
  SkillSwapState,
  TimeSlot,
} from '../types/skillswap';
import { createInitialState, STORAGE_KEY, STORAGE_VERSION } from './seedData';

const TWO_HOURS_MS = 2 * 60 * 60 * 1000;

export function loadPersistedState(): SkillSwapState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const fresh = createInitialState();
      savePersistedState(fresh);
      return fresh;
    }
    const parsed = JSON.parse(raw) as SkillSwapState;
    if (
      !parsed ||
      parsed.version !== STORAGE_VERSION ||
      !Array.isArray(parsed.members) ||
      !Array.isArray(parsed.offers) ||
      !Array.isArray(parsed.slots) ||
      !Array.isArray(parsed.bookings) ||
      !Array.isArray(parsed.transactions) ||
      !Array.isArray(parsed.reviews) ||
      typeof parsed.escrowBalance !== 'number'
    ) {
      const fresh = createInitialState();
      savePersistedState(fresh);
      return fresh;
    }
    return parsed;
  } catch {
    const fresh = createInitialState();
    savePersistedState(fresh);
    return fresh;
  }
}

export function savePersistedState(state: SkillSwapState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage quota or private mode guard
  }
}

export function resetPersistedState(): SkillSwapState {
  const fresh = createInitialState();
  savePersistedState(fresh);
  return fresh;
}

/**
 * Wallet Balance = Sum of all ledger entries for the member
 * (where Initial Credit is recorded as +10).
 */
export function calculateMemberBalance(
  memberId: string,
  transactions: LedgerTransaction[]
): number {
  return transactions
    .filter((tx) => tx.memberId === memberId)
    .reduce((sum, tx) => sum + tx.amount, 0);
}

export interface WalletMetrics {
  currentBalance: number;
  startingCredits: number;
  totalEarned: number;
  totalSpent: number;
  totalRefunds: number;
  transactionCount: number;
}

export function getMemberWalletMetrics(
  memberId: string,
  transactions: LedgerTransaction[]
): WalletMetrics {
  const memberTxs = transactions.filter((tx) => tx.memberId === memberId);
  let startingCredits = 0;
  let totalEarned = 0;
  let totalSpent = 0;
  let totalRefunds = 0;

  for (const tx of memberTxs) {
    if (tx.type === 'Initial Credit') startingCredits += tx.amount;
    if (tx.type === 'Earning') totalEarned += tx.amount;
    if (tx.type === 'Booking') totalSpent += Math.abs(tx.amount);
    if (tx.type === 'Refund') totalRefunds += tx.amount;
  }

  const currentBalance = memberTxs.reduce((acc, tx) => acc + tx.amount, 0);

  return {
    currentBalance,
    startingCredits,
    totalEarned,
    totalSpent,
    totalRefunds,
    transactionCount: memberTxs.length,
  };
}

export function verifySystemCreditIntegrity(state: SkillSwapState): {
  totalMemberWallets: number;
  escrowBalance: number;
  combinedTotal: number;
  expectedTotal: number;
  isBalanced: boolean;
} {
  const totalMemberWallets = state.members.reduce(
    (sum, m) => sum + calculateMemberBalance(m.id, state.transactions),
    0
  );
  const combinedTotal = totalMemberWallets + state.escrowBalance;
  return {
    totalMemberWallets,
    escrowBalance: state.escrowBalance,
    combinedTotal,
    expectedTotal: state.initialSystemCredits,
    isBalanced: combinedTotal === state.initialSystemCredits,
  };
}

export function getOfferRatingStats(
  offerId: string,
  reviews: Review[]
): { averageRating: number; reviewCount: number; offerReviews: Review[] } {
  const offerReviews = reviews.filter((r) => r.offerId === offerId);
  if (offerReviews.length === 0) {
    return { averageRating: 0, reviewCount: 0, offerReviews: [] };
  }
  const sum = offerReviews.reduce((acc, r) => acc + r.rating, 0);
  return {
    averageRating: Number((sum / offerReviews.length).toFixed(1)),
    reviewCount: offerReviews.length,
    offerReviews,
  };
}

export function intervalsOverlap(
  startAISO: string,
  durationAMins: number,
  startBISO: string,
  durationBMins: number
): boolean {
  const startA = new Date(startAISO).getTime();
  const endA = startA + durationAMins * 60 * 1000;
  const startB = new Date(startBISO).getTime();
  const endB = startB + durationBMins * 60 * 1000;
  return startA < endB && startB < endA;
}

export function isSlotAvailableForBooking(slot: TimeSlot, nowMs: number = Date.now()): boolean {
  if (slot.isBooked || slot.isLocked || slot.bookedByBookingId) return false;
  return new Date(slot.startTimeISO).getTime() > nowMs;
}

function formatBookingId(seq: number): string {
  return `SS-2026-${String(seq).padStart(3, '0')}`;
}

function formatTxId(seq: number): string {
  return `TX-2026-${String(seq).padStart(4, '0')}`;
}

/**
 * Atomic booking transaction with all 10 booking rules enforced.
 */
export function bookSession(
  state: SkillSwapState,
  learnerId: string,
  offerId: string,
  slotId: string
): ActionResult<Booking> {
  const nowMs = Date.now();

  const offer = state.offers.find((o) => o.id === offerId);
  if (!offer) {
    return { ok: false, error: 'Offer is unavailable.' };
  }

  if (offer.creditCost < 1 || offer.creditCost > 5) {
    return { ok: false, error: 'Offer credit cost must be between 1 and 5 credits.' };
  }

  if (offer.mentorId === learnerId) {
    return { ok: false, error: 'Cannot book your own offer.' };
  }

  const learner = state.members.find((m) => m.id === learnerId);
  const mentor = state.members.find((m) => m.id === offer.mentorId);
  if (!learner || !mentor) {
    return { ok: false, error: 'Member profile could not be verified.' };
  }

  const slot = state.slots.find((s) => s.id === slotId && s.offerId === offerId);
  if (!slot) {
    return { ok: false, error: 'Invalid time slot.' };
  }

  if (slot.isBooked || slot.isLocked || slot.bookedByBookingId) {
    return { ok: false, error: 'Slot already booked or no longer available.' };
  }

  const alreadyBookedByRecord = state.bookings.some(
    (b) => b.slotId === slot.id && b.status === 'Booked'
  );
  if (alreadyBookedByRecord) {
    return { ok: false, error: 'Slot already booked.' };
  }

  const slotStartMs = new Date(slot.startTimeISO).getTime();
  if (Number.isNaN(slotStartMs) || slotStartMs <= nowMs) {
    return { ok: false, error: 'Invalid time slot: past time slots cannot be booked.' };
  }

  const learnerBalance = calculateMemberBalance(learnerId, state.transactions);
  if (learnerBalance < offer.creditCost) {
    return {
      ok: false,
      error: `Insufficient credits. You have ${learnerBalance} credits, but this session requires ${offer.creditCost}.`,
    };
  }

  // Check learner overlapping active sessions (as learner or mentor)
  const learnerConflict = state.bookings.find(
    (b) =>
      b.status === 'Booked' &&
      (b.learnerId === learnerId || b.mentorId === learnerId) &&
      intervalsOverlap(slot.startTimeISO, slot.durationMinutes, b.startTimeISO, b.durationMinutes)
  );
  if (learnerConflict) {
    return {
      ok: false,
      error: `Booking overlaps with another session (${learnerConflict.skillTitle} · ${learnerConflict.id}).`,
    };
  }

  // Check mentor overlapping active sessions (as mentor or learner)
  const mentorConflict = state.bookings.find(
    (b) =>
      b.status === 'Booked' &&
      (b.mentorId === offer.mentorId || b.learnerId === offer.mentorId) &&
      intervalsOverlap(slot.startTimeISO, slot.durationMinutes, b.startTimeISO, b.durationMinutes)
  );
  if (mentorConflict) {
    return {
      ok: false,
      error: `${mentor.name} already has an overlapping booking at this time.`,
    };
  }

  const bookingId = formatBookingId(state.nextBookingSeq);
  const txId = formatTxId(state.nextTxSeq);
  const nowISO = new Date(nowMs).toISOString();

  const newBooking: Booking = {
    id: bookingId,
    offerId: offer.id,
    slotId: slot.id,
    learnerId,
    mentorId: offer.mentorId,
    skillTitle: offer.title,
    startTimeISO: slot.startTimeISO,
    durationMinutes: slot.durationMinutes,
    creditCost: offer.creditCost,
    status: 'Booked',
    createdAtISO: nowISO,
    escrowSettled: false,
  };

  const newTx: LedgerTransaction = {
    id: txId,
    memberId: learnerId,
    timestampISO: nowISO,
    type: 'Booking',
    amount: -offer.creditCost,
    description: `Escrow hold for ${offer.title} with ${mentor.name}`,
    sessionId: bookingId,
    status: 'Completed',
  };

  const nextState: SkillSwapState = {
    ...state,
    slots: state.slots.map((s) =>
      s.id === slot.id ? { ...s, isBooked: true, bookedByBookingId: bookingId } : s
    ),
    bookings: [newBooking, ...state.bookings],
    transactions: [newTx, ...state.transactions],
    escrowBalance: state.escrowBalance + offer.creditCost,
    nextBookingSeq: state.nextBookingSeq + 1,
    nextTxSeq: state.nextTxSeq + 1,
  };

  return { ok: true, data: newBooking, nextState };
}

export interface CancellationPreview {
  policyCode: 'full_refund_learner' | 'late_no_refund_mentor_comp' | 'full_refund_mentor_cancel';
  title: string;
  description: string;
  refundToLearner: number;
  compensationToMentor: number;
  releasesSlot: boolean;
}

export function getCancellationPreview(
  booking: Booking,
  actorId: string,
  nowMs: number = Date.now()
): CancellationPreview {
  if (actorId === booking.mentorId) {
    return {
      policyCode: 'full_refund_mentor_cancel',
      title: 'Mentor Cancellation Policy',
      description: `Full refund of ${booking.creditCost} credits will be returned from escrow to the learner regardless of timing, and the slot will be released.`,
      refundToLearner: booking.creditCost,
      compensationToMentor: 0,
      releasesSlot: true,
    };
  }

  const startMs = new Date(booking.startTimeISO).getTime();
  const timeRemainingMs = startMs - nowMs;

  if (timeRemainingMs > TWO_HOURS_MS) {
    return {
      policyCode: 'full_refund_learner',
      title: 'Standard Cancellation (> 2 Hours Before Start)',
      description: `You are cancelling more than 2 hours before the session starts. You will receive a full refund of ${booking.creditCost} credits from escrow and the slot will be released.`,
      refundToLearner: booking.creditCost,
      compensationToMentor: 0,
      releasesSlot: true,
    };
  }

  return {
    policyCode: 'late_no_refund_mentor_comp',
    title: 'Late Cancellation Policy (Within 2 Hours)',
    description: `This session starts within 2 hours (or has already passed). No refund will be issued; ${booking.creditCost} escrowed credits will be transferred to the mentor for their reserved time.`,
    refundToLearner: 0,
    compensationToMentor: booking.creditCost,
    releasesSlot: false,
  };
}

export function cancelSession(
  state: SkillSwapState,
  actorId: string,
  bookingId: string
): ActionResult<CancellationPreview> {
  const nowMs = Date.now();
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { ok: false, error: 'Booking record not found.' };
  }
  if (booking.status !== 'Booked' || booking.escrowSettled) {
    return { ok: false, error: `Cannot cancel a session with status "${booking.status}".` };
  }
  if (actorId !== booking.learnerId && actorId !== booking.mentorId) {
    return { ok: false, error: 'You are not authorized to cancel this session.' };
  }
  if (state.escrowBalance < booking.creditCost) {
    return { ok: false, error: 'Escrow balance mismatch detected. Action aborted.' };
  }

  const preview = getCancellationPreview(booking, actorId, nowMs);
  const mentor = state.members.find((m) => m.id === booking.mentorId);
  const learner = state.members.find((m) => m.id === booking.learnerId);
  const nowISO = new Date(nowMs).toISOString();
  const txId = formatTxId(state.nextTxSeq);

  let newTx: LedgerTransaction;
  if (preview.refundToLearner > 0) {
    newTx = {
      id: txId,
      memberId: booking.learnerId,
      timestampISO: nowISO,
      type: 'Refund',
      amount: booking.creditCost,
      description:
        actorId === booking.mentorId
          ? `Full refund for ${booking.skillTitle} (cancelled by mentor ${mentor?.name ?? ''})`
          : `Full refund for ${booking.skillTitle} (cancelled >2h before start)`,
      sessionId: booking.id,
      status: 'Completed',
    };
  } else {
    newTx = {
      id: txId,
      memberId: booking.mentorId,
      timestampISO: nowISO,
      type: 'Earning',
      amount: booking.creditCost,
      description: `Late cancellation compensation for ${booking.skillTitle} (learner ${learner?.name ?? ''})`,
      sessionId: booking.id,
      status: 'Completed',
    };
  }

  const isSlotFuture = new Date(booking.startTimeISO).getTime() > nowMs;

  const nextState: SkillSwapState = {
    ...state,
    escrowBalance: state.escrowBalance - booking.creditCost,
    transactions: [newTx, ...state.transactions],
    nextTxSeq: state.nextTxSeq + 1,
    bookings: state.bookings.map((b) =>
      b.id === booking.id
        ? {
            ...b,
            status: 'Cancelled',
            cancelledAtISO: nowISO,
            cancelledBy: actorId === booking.mentorId ? 'mentor' : 'learner',
            cancellationPolicyApplied: preview.policyCode,
            escrowSettled: true,
          }
        : b
    ),
    slots: state.slots.map((s) => {
      if (s.id !== booking.slotId) return s;
      if (preview.releasesSlot && isSlotFuture) {
        return { ...s, isBooked: false, isLocked: false, bookedByBookingId: null };
      }
      return { ...s, isBooked: true, isLocked: true };
    }),
  };

  return { ok: true, data: preview, nextState };
}

export function completeSession(
  state: SkillSwapState,
  mentorId: string,
  bookingId: string
): ActionResult<Booking> {
  const nowMs = Date.now();
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { ok: false, error: 'Booking record not found.' };
  }
  if (booking.mentorId !== mentorId) {
    return { ok: false, error: 'Only the mentor for this session can mark it completed.' };
  }
  if (booking.status !== 'Booked' || booking.escrowSettled) {
    return { ok: false, error: `Session is already ${booking.status.toLowerCase()}.` };
  }

  const startMs = new Date(booking.startTimeISO).getTime();
  if (nowMs < startMs) {
    return {
      ok: false,
      error: 'Session cannot be completed before its scheduled start time.',
    };
  }

  if (state.escrowBalance < booking.creditCost) {
    return { ok: false, error: 'Escrow balance insufficient to settle this session.' };
  }

  const learner = state.members.find((m) => m.id === booking.learnerId);
  const nowISO = new Date(nowMs).toISOString();
  const txId = formatTxId(state.nextTxSeq);

  const earningTx: LedgerTransaction = {
    id: txId,
    memberId: mentorId,
    timestampISO: nowISO,
    type: 'Earning',
    amount: booking.creditCost,
    description: `Teaching payout for ${booking.skillTitle} (learner ${learner?.name ?? ''})`,
    sessionId: booking.id,
    status: 'Completed',
  };

  const completedBooking: Booking = {
    ...booking,
    status: 'Completed',
    completedAtISO: nowISO,
    escrowSettled: true,
  };

  const nextState: SkillSwapState = {
    ...state,
    escrowBalance: state.escrowBalance - booking.creditCost,
    transactions: [earningTx, ...state.transactions],
    nextTxSeq: state.nextTxSeq + 1,
    bookings: state.bookings.map((b) => (b.id === booking.id ? completedBooking : b)),
    slots: state.slots.map((s) =>
      s.id === booking.slotId ? { ...s, isBooked: true, isLocked: true } : s
    ),
  };

  return { ok: true, data: completedBooking, nextState };
}

export function submitSessionReview(
  state: SkillSwapState,
  learnerId: string,
  bookingId: string,
  rating: number,
  comment: string
): ActionResult<Review> {
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { ok: false, error: 'Booking record not found.' };
  }
  if (booking.learnerId !== learnerId) {
    return { ok: false, error: 'Only the learner who attended can submit a review.' };
  }
  if (booking.status !== 'Completed') {
    return { ok: false, error: 'Only completed sessions can be reviewed.' };
  }
  const existing = state.reviews.find((r) => r.bookingId === bookingId);
  if (existing) {
    return { ok: false, error: 'A review has already been submitted for this session.' };
  }
  if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
    return { ok: false, error: 'Please select a star rating between 1 and 5.' };
  }

  const newReview: Review = {
    id: `rev_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    bookingId: booking.id,
    offerId: booking.offerId,
    learnerId,
    mentorId: booking.mentorId,
    rating: Math.round(rating),
    comment: comment.trim(),
    createdAtISO: new Date().toISOString(),
  };

  const nextState: SkillSwapState = {
    ...state,
    reviews: [newReview, ...state.reviews],
  };

  return { ok: true, data: newReview, nextState };
}

export interface CreateOfferInput {
  title: string;
  category: SkillCategory;
  description: string;
  difficulty: DifficultyLevel;
  creditCost: number;
  durationMinutes: number;
  slotStartISOs: string[];
}

export function createSkillOffer(
  state: SkillSwapState,
  mentorId: string,
  input: CreateOfferInput
): ActionResult<SkillOffer> {
  const nowMs = Date.now();
  const title = input.title.trim();
  const description = input.description.trim();

  if (!title || !description) {
    return { ok: false, error: 'Please fill in all required offer details.' };
  }
  if (input.creditCost < 1 || input.creditCost > 5) {
    return { ok: false, error: 'Credit cost must be between 1 and 5 credits.' };
  }
  if (input.durationMinutes < 15 || input.durationMinutes > 180) {
    return { ok: false, error: 'Session duration must be between 15 and 180 minutes.' };
  }
  if (!input.slotStartISOs || input.slotStartISOs.length === 0) {
    return { ok: false, error: 'Please add at least one future available time slot.' };
  }

  // Validate all slots are in the future and don't overlap each other or mentor's existing slots
  const parsedSlots = input.slotStartISOs.map((iso) => new Date(iso));
  for (const dt of parsedSlots) {
    if (Number.isNaN(dt.getTime()) || dt.getTime() <= nowMs) {
      return { ok: false, error: 'All availability slots must be in the future.' };
    }
  }

  for (let i = 0; i < parsedSlots.length; i++) {
    for (let j = i + 1; j < parsedSlots.length; j++) {
      if (
        intervalsOverlap(
          parsedSlots[i].toISOString(),
          input.durationMinutes,
          parsedSlots[j].toISOString(),
          input.durationMinutes
        )
      ) {
        return { ok: false, error: 'New offer time slots cannot duplicate or overlap each other.' };
      }
    }
  }

  // Check overlap against mentor's existing open or booked slots
  const mentorOfferIds = new Set(
    state.offers.filter((o) => o.mentorId === mentorId).map((o) => o.id)
  );
  const mentorExistingSlots = state.slots.filter((s) => mentorOfferIds.has(s.offerId) && !s.isLocked);
  for (const dt of parsedSlots) {
    const newISO = dt.toISOString();
    const conflict = mentorExistingSlots.find((existing) =>
      intervalsOverlap(newISO, input.durationMinutes, existing.startTimeISO, existing.durationMinutes)
    );
    if (conflict) {
      return {
        ok: false,
        error: 'One or more slots overlap with your existing teaching availability.',
      };
    }
  }

  const offerId = `offer_${String(state.nextOfferSeq).padStart(2, '0')}`;
  const iconMap: Record<SkillCategory, string> = {
    Programming: 'code',
    Design: 'design',
    'Data & AI': 'data',
    Communication: 'speaking',
    Media: 'video',
  };

  const newOffer: SkillOffer = {
    id: offerId,
    mentorId,
    title,
    category: input.category,
    description,
    difficulty: input.difficulty,
    creditCost: input.creditCost,
    durationMinutes: input.durationMinutes,
    iconKey: iconMap[input.category] || 'code',
    createdAtISO: new Date(nowMs).toISOString(),
  };

  const newSlots: TimeSlot[] = parsedSlots.map((dt, idx) => ({
    id: `slot_${offerId}_${idx + 1}_${nowMs}`,
    offerId,
    startTimeISO: dt.toISOString(),
    durationMinutes: input.durationMinutes,
    isBooked: false,
    bookedByBookingId: null,
  }));

  const nextState: SkillSwapState = {
    ...state,
    offers: [newOffer, ...state.offers],
    slots: [...state.slots, ...newSlots],
    members: state.members.map((m) =>
      m.id === mentorId && !m.skills.includes(title)
        ? { ...m, skills: [...m.skills, title] }
        : m
    ),
    nextOfferSeq: state.nextOfferSeq + 1,
  };

  return { ok: true, data: newOffer, nextState };
}

export function formatLocalDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatLocalTime(iso: string): string {
  return new Date(iso).toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatLocalDateTime(iso: string): string {
  return `${formatLocalDate(iso)} · ${formatLocalTime(iso)}`;
}
