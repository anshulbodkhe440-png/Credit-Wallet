import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useSkillSwap } from '../context/SkillSwapContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useSkillSwap();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2.5rem)] pointer-events-none"
      aria-live="polite"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="pointer-events-auto rounded-2xl bg-[#18191D]/92 backdrop-blur-xl border border-white/15 text-white px-4 py-3.5 shadow-2xl flex items-start gap-3 transition-all duration-200"
        >
          <div className="mt-0.5 shrink-0">
            {toast.type === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
            {toast.type === 'error' && <AlertCircle className="w-4 h-4 text-[#FF4D61]" />}
            {toast.type === 'info' && <Info className="w-4 h-4 text-[#FF9B45]" />}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white leading-snug">{toast.title}</p>
            {toast.message && (
              <p className="text-xs text-[#D9DADD]/80 mt-0.5 leading-relaxed">{toast.message}</p>
            )}
          </div>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            className="text-[#A8A9AF] hover:text-white transition-colors p-0.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4D61]"
            aria-label="Dismiss notification"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
};
