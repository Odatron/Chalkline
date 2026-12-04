import React, { useState } from 'react';
import { Loader2, ShieldCheck, X } from 'lucide-react';
import type { ConfirmActionConfig } from '../types';

interface ConfirmActionModalProps {
  config: ConfirmActionConfig | null;
  onClose: () => void;
}

export const ConfirmActionModal: React.FC<ConfirmActionModalProps> = ({
  config,
  onClose,
}) => {
  const [isRunning, setIsRunning] = useState(false);

  if (!config) return null;

  const handleConfirm = async () => {
    setIsRunning(true);
    try {
      await config.onConfirm();
      onClose();
    } catch {
      // Error feedback is handled by caller toast
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#0F172A]/45 p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-action-title"
    >
      <div className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-t-2xl border border-[#E2E8F0] bg-white p-5 shadow-xl pb-safe sm:rounded-xl sm:p-6">
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#CBD5E1] sm:hidden" aria-hidden="true" />
        <div className="flex items-start justify-between gap-4">
          <h2
            id="confirm-action-title"
            className="text-base font-semibold text-[#0F172A] sm:text-lg"
          >
            {config.title}
          </h2>
          <button
            type="button"
            disabled={isRunning}
            onClick={onClose}
            aria-label="Close confirmation dialog"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A] disabled:opacity-40 sm:h-8 sm:w-8"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-2 text-sm leading-relaxed text-[#475569]">
          {config.description}
        </p>

        {config.details.length > 0 && (
          <ul className="mt-4 space-y-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 text-xs text-[#334155]">
            {config.details.map((line, i) => (
              <li key={i} className="leading-relaxed">
                {line}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-[#CBE4D7] bg-[#EFF7F3] px-3.5 py-2.5 text-xs text-[#164232]">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#1E5641]" />
          <p className="leading-relaxed">{config.safetyNote}</p>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-end sm:gap-2.5">
          <button
            type="button"
            disabled={isRunning}
            onClick={onClose}
            className="inline-flex h-11 w-full items-center justify-center rounded-lg border border-[#CBD5E1] bg-white px-4 text-sm font-medium text-[#334155] transition-colors hover:bg-[#F8FAFC] disabled:opacity-50 whitespace-nowrap shrink-0 sm:h-10 sm:w-auto"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isRunning}
            onClick={() => void handleConfirm()}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#1E5641] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#164232] disabled:opacity-60 whitespace-nowrap shrink-0 sm:h-10 sm:w-auto"
          >
            {isRunning && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>{isRunning ? 'Working...' : config.confirmLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
