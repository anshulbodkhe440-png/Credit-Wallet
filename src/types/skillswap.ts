export type ActiveModule = 'landing' | 'marketplace' | 'wallet' | 'sessions' | 'mentor';

export type SkillCategory =
  | 'Programming'
  | 'Design'
  | 'Data & AI'
  | 'Communication'
  | 'Media';

export type DifficultyLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type TransactionType = 'Initial Credit' | 'Booking' | 'Refund' | 'Earning';

export type BookingStatus = 'Booked' | 'Completed' | 'Cancelled';

export interface Member {
  id: string;
  name: string;
  role: string;
  rollNo?: string;
  avatarUrl: string;
  initials: string;
  skills: string[];
  initialCredits: number;
}

export interface TimeSlot {
  id: string;
  offerId: string;
  startTimeISO: string;
  durationMinutes: number;
  isBooked: boolean;
  isLocked?: boolean;
  bookedByBookingId: string | null;
}

export interface SkillOffer {
  id: string;
  mentorId: string;
  title: string;
  category: SkillCategory;
  description: string;
  difficulty: DifficultyLevel;
  creditCost: number; // strictly 1 to 5
  durationMinutes: number;
  iconKey: string;
  createdAtISO: string;
}

export interface Booking {
  id: string; // e.g., SS-2026-001
  offerId: string;
  slotId: string;
  learnerId: string;
  mentorId: string;
  skillTitle: string;
  startTimeISO: string;
  durationMinutes: number;
  creditCost: number;
  status: BookingStatus;
  createdAtISO: string;
  completedAtISO?: string;
  cancelledAtISO?: string;
  cancelledBy?: 'learner' | 'mentor';
  cancellationPolicyApplied?: 'full_refund_learner' | 'late_no_refund_mentor_comp' | 'full_refund_mentor_cancel';
  escrowSettled: boolean;
}

export interface LedgerTransaction {
  id: string; // e.g., TX-2026-0001
  memberId: string;
  timestampISO: string;
  type: TransactionType;
  amount: number; // positive for Initial Credit / Refund / Earning, negative for Booking
  description: string;
  sessionId: string; // Booking ID or SYSTEM-INIT
  status: 'Completed';
}

export interface Review {
  id: string;
  bookingId: string;
  offerId: string;
  learnerId: string;
  mentorId: string;
  rating: number; // 1 to 5
  comment: string;
  createdAtISO: string;
}

export interface SkillSwapState {
  version: number;
  selectedMemberId: string;
  members: Member[];
  offers: SkillOffer[];
  slots: TimeSlot[];
  bookings: Booking[];
  transactions: LedgerTransaction[];
  reviews: Review[];
  escrowBalance: number;
  initialSystemCredits: number;
  nextBookingSeq: number;
  nextTxSeq: number;
  nextOfferSeq: number;
}

export interface ActionResult<T = undefined> {
  ok: boolean;
  error?: string;
  data?: T;
  nextState?: SkillSwapState;
}
