import {
  Booking,
  LedgerTransaction,
  Member,
  Review,
  SkillOffer,
  SkillSwapState,
  TimeSlot,
} from '../types/skillswap';

export const STORAGE_KEY = 'skillswap_app_state_v1';
export const STORAGE_VERSION = 1;

function roundTo5Mins(ms: number): Date {
  const step = 5 * 60 * 1000;
  return new Date(Math.ceil(ms / step) * step);
}

function makeFutureDaySlot(daysAhead: number, hour: number, minute: number): Date {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  d.setHours(hour, minute, 0, 0);
  return d;
}

export function createInitialState(): SkillSwapState {
  const now = Date.now();

  const members: Member[] = [
    {
      id: 'mem_khushi',
      name: 'Khushi',
      role: 'Student',
      rollNo: '2601040013',
      avatarUrl: '/src/assets/images/avatar_khushi_1797238780769.jpg',
      initials: 'KH',
      skills: ['Public Speaking', 'Video Editing'],
      initialCredits: 10,
    },
    {
      id: 'mem_aarav',
      name: 'Aarav',
      role: 'Student',
      avatarUrl: '/src/assets/images/avatar_aarav_1797238759918.jpg',
      initials: 'AA',
      skills: ['Python Programming', 'Java Fundamentals'],
      initialCredits: 10,
    },
    {
      id: 'mem_ananya',
      name: 'Ananya',
      role: 'Student',
      avatarUrl: '/src/assets/images/avatar_ananya_1797238755258.jpg',
      initials: 'AN',
      skills: ['UI/UX Design', 'Canva & Graphic Design', 'Figma for Beginners'],
      initialCredits: 10,
    },
    {
      id: 'mem_rohan',
      name: 'Rohan',
      role: 'Student',
      avatarUrl: '/src/assets/images/avatar_rohan_1797238847719.jpg',
      initials: 'RO',
      skills: ['Machine Learning Basics', 'Excel & Data Analysis'],
      initialCredits: 10,
    },
    {
      id: 'mem_kabir',
      name: 'Kabir',
      role: 'Student',
      avatarUrl: '',
      initials: 'KB',
      skills: ['C Programming'],
      initialCredits: 10,
    },
  ];

  const offers: SkillOffer[] = [
    {
      id: 'offer_01',
      mentorId: 'mem_aarav',
      title: 'Python Programming',
      category: 'Programming',
      description:
        'Master Python fundamentals, data structures, clean functions, and practical scripting with live debugging.',
      difficulty: 'Beginner',
      creditCost: 3,
      durationMinutes: 60,
      iconKey: 'python',
      createdAtISO: new Date(now - 6 * 86400000).toISOString(),
    },
    {
      id: 'offer_02',
      mentorId: 'mem_aarav',
      title: 'Java Fundamentals',
      category: 'Programming',
      description:
        'Object-oriented programming, classes, interfaces, collections, and interview-ready problem solving in Java.',
      difficulty: 'Intermediate',
      creditCost: 2,
      durationMinutes: 60,
      iconKey: 'java',
      createdAtISO: new Date(now - 5 * 86400000).toISOString(),
    },
    {
      id: 'offer_03',
      mentorId: 'mem_ananya',
      title: 'UI/UX Design',
      category: 'Design',
      description:
        'Design systems, visual hierarchy, user flows, wireframing, and critique of real student product interfaces.',
      difficulty: 'Intermediate',
      creditCost: 4,
      durationMinutes: 60,
      iconKey: 'uiux',
      createdAtISO: new Date(now - 4 * 86400000).toISOString(),
    },
    {
      id: 'offer_04',
      mentorId: 'mem_ananya',
      title: 'Canva & Graphic Design',
      category: 'Design',
      description:
        'Create crisp presentation decks, hackathon pitch slides, and social visuals using clean grid systems.',
      difficulty: 'Beginner',
      creditCost: 2,
      durationMinutes: 60,
      iconKey: 'canva',
      createdAtISO: new Date(now - 4 * 86400000 + 3600000).toISOString(),
    },
    {
      id: 'offer_05',
      mentorId: 'mem_khushi',
      title: 'Public Speaking',
      category: 'Communication',
      description:
        'Structure compelling 3-minute hackathon demos, handle Q&A with poise, and eliminate filler habits.',
      difficulty: 'Beginner',
      creditCost: 3,
      durationMinutes: 60,
      iconKey: 'speaking',
      createdAtISO: new Date(now - 3 * 86400000).toISOString(),
    },
    {
      id: 'offer_06',
      mentorId: 'mem_rohan',
      title: 'Machine Learning Basics',
      category: 'Data & AI',
      description:
        'Supervised learning intuition, scikit-learn pipelines, feature evaluation, and avoiding overfitting.',
      difficulty: 'Advanced',
      creditCost: 5,
      durationMinutes: 60,
      iconKey: 'ml',
      createdAtISO: new Date(now - 2 * 86400000).toISOString(),
    },
    {
      id: 'offer_07',
      mentorId: 'mem_rohan',
      title: 'Excel & Data Analysis',
      category: 'Data & AI',
      description:
        'Pivot tables, XLOOKUP, conditional formatting, and turning raw datasets into decision-ready charts.',
      difficulty: 'Beginner',
      creditCost: 2,
      durationMinutes: 60,
      iconKey: 'excel',
      createdAtISO: new Date(now - 2 * 86400000 + 7200000).toISOString(),
    },
    {
      id: 'offer_08',
      mentorId: 'mem_khushi',
      title: 'Video Editing',
      category: 'Media',
      description:
        'Pacing, B-roll cuts, audio leveling, and clean motion titles for product walkthroughs and reels.',
      difficulty: 'Intermediate',
      creditCost: 3,
      durationMinutes: 60,
      iconKey: 'video',
      createdAtISO: new Date(now - 86400000).toISOString(),
    },
    {
      id: 'offer_09',
      mentorId: 'mem_kabir',
      title: 'C Programming',
      category: 'Programming',
      description:
        'Pointers, memory layout, dynamic allocation, structs, and debugging segmentation faults cleanly.',
      difficulty: 'Intermediate',
      creditCost: 2,
      durationMinutes: 60,
      iconKey: 'cprog',
      createdAtISO: new Date(now - 43200000).toISOString(),
    },
    {
      id: 'offer_10',
      mentorId: 'mem_ananya',
      title: 'Figma for Beginners',
      category: 'Design',
      description:
        'Auto-layout, reusable components, variants, and interactive prototyping from scratch.',
      difficulty: 'Beginner',
      creditCost: 3,
      durationMinutes: 60,
      iconKey: 'figma',
      createdAtISO: new Date(now - 21600000).toISOString(),
    },
  ];

  // Build staggered future slots relative to current real time so:
  // - Slot A is within 2 hours (35-95 mins ahead) to allow testing <2h late cancellation
  // - Slot B is >2 hours ahead (4-15 hrs ahead) to allow testing >2h full refund cancellation
  // - Slot C & D are tomorrow and day after tomorrow
  const slots: TimeSlot[] = [];
  offers.forEach((offer, idx) => {
    const within2hOffsets = [45, 75, 55, 85, 40, 65, 95, 70, 50, 80];
    const slotA = roundTo5Mins(now + within2hOffsets[idx] * 60 * 1000);
    const slotB = roundTo5Mins(now + (4 + idx * 1.25) * 60 * 60 * 1000);
    const slotC = makeFutureDaySlot(1, 10 + (idx % 6), (idx % 2) * 30);
    const slotD = makeFutureDaySlot(2, 14 + (idx % 5), (idx % 2) * 30);

    [slotA, slotB, slotC, slotD].forEach((dt, sIdx) => {
      slots.push({
        id: `slot_${offer.id}_${sIdx + 1}`,
        offerId: offer.id,
        startTimeISO: dt.toISOString(),
        durationMinutes: offer.durationMinutes,
        isBooked: false,
        bookedByBookingId: null,
      });
    });
  });

  // Add 1 past-due active booking for Kabir -> Aarav (Java Fundamentals, 2 credits)
  // Started 75 minutes ago so Aarav can immediately test "Mark as Completed" in Mentor Desk!
  const pastDueStart = roundTo5Mins(now - 75 * 60 * 1000);
  const pastDueSlotId = 'slot_offer_02_past_demo';
  const preBookingId = 'SS-2026-001';

  slots.unshift({
    id: pastDueSlotId,
    offerId: 'offer_02',
    startTimeISO: pastDueStart.toISOString(),
    durationMinutes: 60,
    isBooked: true,
    bookedByBookingId: preBookingId,
  });

  const bookings: Booking[] = [
    {
      id: preBookingId,
      offerId: 'offer_02',
      slotId: pastDueSlotId,
      learnerId: 'mem_kabir',
      mentorId: 'mem_aarav',
      skillTitle: 'Java Fundamentals',
      startTimeISO: pastDueStart.toISOString(),
      durationMinutes: 60,
      creditCost: 2,
      status: 'Booked',
      createdAtISO: new Date(now - 6 * 3600 * 1000).toISOString(),
      escrowSettled: false,
    },
  ];

  // Initial Ledger Transactions:
  // Every member starts with +10 Initial Credit.
  // Kabir has -2 Booking for SS-2026-001, matching escrowBalance = 2.
  // Total system credits = 50 (10+10+10+10+8 + 2 escrow = 50).
  const transactions: LedgerTransaction[] = [
    {
      id: 'TX-2026-0001',
      memberId: 'mem_khushi',
      timestampISO: new Date(now - 7 * 86400000).toISOString(),
      type: 'Initial Credit',
      amount: 10,
      description: 'Welcome peer-exchange starting balance',
      sessionId: 'SYSTEM-INIT',
      status: 'Completed',
    },
    {
      id: 'TX-2026-0002',
      memberId: 'mem_aarav',
      timestampISO: new Date(now - 7 * 86400000 + 60000).toISOString(),
      type: 'Initial Credit',
      amount: 10,
      description: 'Welcome peer-exchange starting balance',
      sessionId: 'SYSTEM-INIT',
      status: 'Completed',
    },
    {
      id: 'TX-2026-0003',
      memberId: 'mem_ananya',
      timestampISO: new Date(now - 7 * 86400000 + 120000).toISOString(),
      type: 'Initial Credit',
      amount: 10,
      description: 'Welcome peer-exchange starting balance',
      sessionId: 'SYSTEM-INIT',
      status: 'Completed',
    },
    {
      id: 'TX-2026-0004',
      memberId: 'mem_rohan',
      timestampISO: new Date(now - 7 * 86400000 + 180000).toISOString(),
      type: 'Initial Credit',
      amount: 10,
      description: 'Welcome peer-exchange starting balance',
      sessionId: 'SYSTEM-INIT',
      status: 'Completed',
    },
    {
      id: 'TX-2026-0005',
      memberId: 'mem_kabir',
      timestampISO: new Date(now - 7 * 86400000 + 240000).toISOString(),
      type: 'Initial Credit',
      amount: 10,
      description: 'Welcome peer-exchange starting balance',
      sessionId: 'SYSTEM-INIT',
      status: 'Completed',
    },
    {
      id: 'TX-2026-0006',
      memberId: 'mem_kabir',
      timestampISO: new Date(now - 6 * 3600 * 1000).toISOString(),
      type: 'Booking',
      amount: -2,
      description: 'Escrow hold for Java Fundamentals with Aarav',
      sessionId: preBookingId,
      status: 'Completed',
    },
  ];

  // Realistic baseline reviews so Marketplace ratings & review counts are grounded in real review records
  const reviews: Review[] = [
    {
      id: 'rev_01',
      bookingId: 'HIST-001',
      offerId: 'offer_01',
      learnerId: 'mem_khushi',
      mentorId: 'mem_aarav',
      rating: 5,
      comment: 'Crystal clear explanation of Python lists, dicts, and debugging workflow.',
      createdAtISO: new Date(now - 5 * 86400000).toISOString(),
    },
    {
      id: 'rev_02',
      bookingId: 'HIST-002',
      offerId: 'offer_01',
      learnerId: 'mem_ananya',
      mentorId: 'mem_aarav',
      rating: 5,
      comment: 'Patient pacing and practical exercises we built live.',
      createdAtISO: new Date(now - 4 * 86400000).toISOString(),
    },
    {
      id: 'rev_03',
      bookingId: 'HIST-003',
      offerId: 'offer_02',
      learnerId: 'mem_rohan',
      mentorId: 'mem_aarav',
      rating: 4,
      comment: 'Solid OOP walkthrough with helpful memory diagrams.',
      createdAtISO: new Date(now - 3 * 86400000).toISOString(),
    },
    {
      id: 'rev_04',
      bookingId: 'HIST-004',
      offerId: 'offer_03',
      learnerId: 'mem_khushi',
      mentorId: 'mem_ananya',
      rating: 5,
      comment: 'Transformed our hackathon UI layout and spacing system in one hour.',
      createdAtISO: new Date(now - 3 * 86400000).toISOString(),
    },
    {
      id: 'rev_05',
      bookingId: 'HIST-005',
      offerId: 'offer_04',
      learnerId: 'mem_kabir',
      mentorId: 'mem_ananya',
      rating: 5,
      comment: 'Fast, practical Canva shortcuts for pitch decks.',
      createdAtISO: new Date(now - 2 * 86400000).toISOString(),
    },
    {
      id: 'rev_06',
      bookingId: 'HIST-006',
      offerId: 'offer_05',
      learnerId: 'mem_aarav',
      mentorId: 'mem_khushi',
      rating: 5,
      comment: 'Helped me structure our demo pitch cleanly with zero rambling.',
      createdAtISO: new Date(now - 2 * 86400000).toISOString(),
    },
    {
      id: 'rev_07',
      bookingId: 'HIST-007',
      offerId: 'offer_06',
      learnerId: 'mem_aarav',
      mentorId: 'mem_rohan',
      rating: 5,
      comment: 'Best intuitive breakdown of gradient descent and cross-validation.',
      createdAtISO: new Date(now - 86400000).toISOString(),
    },
    {
      id: 'rev_08',
      bookingId: 'HIST-008',
      offerId: 'offer_07',
      learnerId: 'mem_ananya',
      mentorId: 'mem_rohan',
      rating: 4,
      comment: 'Learned pivot tables and XLOOKUP in under 45 minutes.',
      createdAtISO: new Date(now - 86400000).toISOString(),
    },
    {
      id: 'rev_09',
      bookingId: 'HIST-009',
      offerId: 'offer_08',
      learnerId: 'mem_rohan',
      mentorId: 'mem_khushi',
      rating: 5,
      comment: 'Great tips on pacing and clean transitions for product demos.',
      createdAtISO: new Date(now - 43200000).toISOString(),
    },
    {
      id: 'rev_10',
      bookingId: 'HIST-010',
      offerId: 'offer_09',
      learnerId: 'mem_aarav',
      mentorId: 'mem_kabir',
      rating: 4,
      comment: 'Finally understood pointer arithmetic and heap allocation.',
      createdAtISO: new Date(now - 28800000).toISOString(),
    },
    {
      id: 'rev_11',
      bookingId: 'HIST-011',
      offerId: 'offer_10',
      learnerId: 'mem_khushi',
      mentorId: 'mem_ananya',
      rating: 5,
      comment: 'Auto-layout clicked immediately. Built a responsive card component live.',
      createdAtISO: new Date(now - 18000000).toISOString(),
    },
  ];

  return {
    version: STORAGE_VERSION,
    selectedMemberId: 'mem_khushi',
    members,
    offers,
    slots,
    bookings,
    transactions,
    reviews,
    escrowBalance: 2,
    initialSystemCredits: 50,
    nextBookingSeq: 2,
    nextTxSeq: 7,
    nextOfferSeq: 11,
  };
}
