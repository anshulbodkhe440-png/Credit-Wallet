import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  ActiveModule,
  ActionResult,
  Booking,
  Member,
  Review,
  SkillOffer,
  SkillSwapState,
} from '../types/skillswap';
import {
  bookSession,
  calculateMemberBalance,
  CancellationPreview,
  cancelSession,
  completeSession,
  CreateOfferInput,
  createSkillOffer,
  getMemberWalletMetrics,
  loadPersistedState,
  resetPersistedState,
  savePersistedState,
  submitSessionReview,
  verifySystemCreditIntegrity,
  WalletMetrics,
} from '../utils/skillswapEngine';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  message?: string;
}

interface SkillSwapContextValue {
  state: SkillSwapState;
  activeModule: ActiveModule;
  setActiveModule: (mod: ActiveModule) => void;
  currentMember: Member;
  currentBalance: number;
  walletMetrics: WalletMetrics;
  integrityReport: ReturnType<typeof verifySystemCreditIntegrity>;
  selectMember: (memberId: string) => void;
  getMemberById: (memberId: string) => Member | undefined;
  getMemberBalance: (memberId: string) => number;
  handleBookSession: (offerId: string, slotId: string) => ActionResult<Booking>;
  handleCancelSession: (bookingId: string) => ActionResult<CancellationPreview>;
  handleCompleteSession: (bookingId: string) => ActionResult<Booking>;
  handleSubmitReview: (
    bookingId: string,
    rating: number,
    comment: string
  ) => ActionResult<Review>;
  handleCreateOffer: (input: CreateOfferInput) => ActionResult<SkillOffer>;
  handleResetDemoData: () => void;
  toasts: ToastMessage[];
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
  preselectedOfferId: string | null;
  setPreselectedOfferId: (id: string | null) => void;
}

const SkillSwapContext = createContext<SkillSwapContextValue | null>(null);

export const SkillSwapProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<SkillSwapState>(() => loadPersistedState());
  const [activeModule, setActiveModuleState] = useState<ActiveModule>('landing');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [preselectedOfferId, setPreselectedOfferId] = useState<string | null>(null);

  useEffect(() => {
    savePersistedState(state);
  }, [state]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (toast: Omit<ToastMessage, 'id'>) => {
      const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
      window.setTimeout(() => {
        dismissToast(id);
      }, 4500);
    },
    [dismissToast]
  );

  const setActiveModule = useCallback((mod: ActiveModule) => {
    setActiveModuleState(mod);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const currentMember = useMemo(() => {
    return state.members.find((m) => m.id === state.selectedMemberId) || state.members[0];
  }, [state.members, state.selectedMemberId]);

  const getMemberById = useCallback(
    (memberId: string) => state.members.find((m) => m.id === memberId),
    [state.members]
  );

  const getMemberBalance = useCallback(
    (memberId: string) => calculateMemberBalance(memberId, state.transactions),
    [state.transactions]
  );

  const currentBalance = useMemo(
    () => calculateMemberBalance(currentMember.id, state.transactions),
    [currentMember.id, state.transactions]
  );

  const walletMetrics = useMemo(
    () => getMemberWalletMetrics(currentMember.id, state.transactions),
    [currentMember.id, state.transactions]
  );

  const integrityReport = useMemo(() => verifySystemCreditIntegrity(state), [state]);

  const selectMember = useCallback(
    (memberId: string) => {
      const member = state.members.find((m) => m.id === memberId);
      if (!member || member.id === state.selectedMemberId) return;
      const bal = calculateMemberBalance(member.id, state.transactions);
      setState((prev) => ({ ...prev, selectedMemberId: member.id }));
      pushToast({
        type: 'info',
        title: `Switched to ${member.name}`,
        message: `Active wallet balance: ${bal} credits`,
      });
    },
    [state.members, state.selectedMemberId, state.transactions, pushToast]
  );

  const handleBookSession = useCallback(
    (offerId: string, slotId: string): ActionResult<Booking> => {
      const res = bookSession(state, currentMember.id, offerId, slotId);
      if (!res.ok || !res.nextState) {
        pushToast({
          type: 'error',
          title: 'Booking Failed',
          message: res.error || 'Unable to complete booking.',
        });
        return res;
      }
      setState(res.nextState);
      pushToast({
        type: 'success',
        title: 'Session Confirmed',
        message: `${res.data?.id} · ${res.data?.creditCost} credits placed in escrow.`,
      });
      return res;
    },
    [state, currentMember.id, pushToast]
  );

  const handleCancelSession = useCallback(
    (bookingId: string): ActionResult<CancellationPreview> => {
      const res = cancelSession(state, currentMember.id, bookingId);
      if (!res.ok || !res.nextState) {
        pushToast({
          type: 'error',
          title: 'Cancellation Failed',
          message: res.error || 'Unable to cancel session.',
        });
        return res;
      }
      setState(res.nextState);
      const refundMsg =
        res.data && res.data.refundToLearner > 0
          ? `${res.data.refundToLearner} credits refunded from escrow.`
          : `Late cancellation: ${res.data?.compensationToMentor ?? 0} credits transferred to mentor.`;
      pushToast({
        type: 'info',
        title: 'Session Cancelled',
        message: refundMsg,
      });
      return res;
    },
    [state, currentMember.id, pushToast]
  );

  const handleCompleteSession = useCallback(
    (bookingId: string): ActionResult<Booking> => {
      const res = completeSession(state, currentMember.id, bookingId);
      if (!res.ok || !res.nextState) {
        pushToast({
          type: 'error',
          title: 'Cannot Complete Session',
          message: res.error || 'Session completion requirements not met.',
        });
        return res;
      }
      setState(res.nextState);
      pushToast({
        type: 'success',
        title: 'Session Completed',
        message: `+${res.data?.creditCost ?? 0} credits released from escrow to your wallet.`,
      });
      return res;
    },
    [state, currentMember.id, pushToast]
  );

  const handleSubmitReview = useCallback(
    (bookingId: string, rating: number, comment: string): ActionResult<Review> => {
      const res = submitSessionReview(state, currentMember.id, bookingId, rating, comment);
      if (!res.ok || !res.nextState) {
        pushToast({
          type: 'error',
          title: 'Review Error',
          message: res.error || 'Unable to submit review.',
        });
        return res;
      }
      setState(res.nextState);
      pushToast({
        type: 'success',
        title: 'Review Published',
        message: 'Offer rating and review count updated.',
      });
      return res;
    },
    [state, currentMember.id, pushToast]
  );

  const handleCreateOffer = useCallback(
    (input: CreateOfferInput): ActionResult<SkillOffer> => {
      const res = createSkillOffer(state, currentMember.id, input);
      if (!res.ok || !res.nextState) {
        pushToast({
          type: 'error',
          title: 'Offer Validation Error',
          message: res.error || 'Please check the form fields.',
        });
        return res;
      }
      setState(res.nextState);
      pushToast({
        type: 'success',
        title: 'Offer Published',
        message: `${res.data?.title} is now live in the Marketplace.`,
      });
      return res;
    },
    [state, currentMember.id, pushToast]
  );

  const handleResetDemoData = useCallback(() => {
    const fresh = resetPersistedState();
    setState(fresh);
    pushToast({
      type: 'info',
      title: 'Demo Data Reset',
      message: 'All wallets, escrow, offers, and sessions restored to initial state.',
    });
  }, [pushToast]);

  return (
    <SkillSwapContext.Provider
      value={{
        state,
        activeModule,
        setActiveModule,
        currentMember,
        currentBalance,
        walletMetrics,
        integrityReport,
        selectMember,
        getMemberById,
        getMemberBalance,
        handleBookSession,
        handleCancelSession,
        handleCompleteSession,
        handleSubmitReview,
        handleCreateOffer,
        handleResetDemoData,
        toasts,
        pushToast,
        dismissToast,
        preselectedOfferId,
        setPreselectedOfferId,
      }}
    >
      {children}
    </SkillSwapContext.Provider>
  );
};

export function useSkillSwap(): SkillSwapContextValue {
  const ctx = useContext(SkillSwapContext);
  if (!ctx) {
    throw new Error('useSkillSwap must be used within a SkillSwapProvider');
  }
  return ctx;
}
