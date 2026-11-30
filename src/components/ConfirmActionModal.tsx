import React, { useEffect, useState } from 'react';
import { ShieldCheck, X, Loader2 } from 'lucide-react';
import type { ConfirmActionConfig } from '../types';

interface ConfirmActionModalProps {
  config: ConfirmActionConfig | null;
  onClose: () => void;
}

export const ConfirmActionModal: React.FC<ConfirmActionModalProps> = ({
  config,
  onClose,
}) => {
  const [isExecuting, setIsExecuting] = useState(false);

  useEffect(() => {
    if (!config) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isExecuting) onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [config, isExecuting, onClose]);

  if (!config) return null;

  const handleConfirm = async () => {
    setIsExecuting(true);
    try {
      await config.onConfirm();
      onClose();
    } catch {
      // Error surfaced via toast/state in caller
    } finally {
      setIsExecuting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C242B]/45 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isExecuting) onClose();
      }}
    >
      <div className="w-full max-w-lg rounded-xl border border-[#E4DDD0] bg-white shadow-xl">
        <div className="flex items-start justify-between gap-4 border-b border-[#E4DDD0] px-6 py-5">
          <div>
            <h2
              id="confirm-modal-title"
              className="font-editorial text-xl font-semibold text-[#1C242B]"
            >
              {config.title}
            </h2>
            <p className="mt-1 text-sm text-[#5A6570]">{config.description}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isExecuting}
            aria-label="Close confirmation dialog"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#5A6570] transition-colors hover:bg-[#F2EDE4] hover:text-[#1C242B] disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 px-6 py-5">
          {config.details.length > 0 && (
            <div className="max-h-52 overflow-y-auto rounded-lg border border-[#E4DDD0] bg-[#FAF8F4] px-4 py-3">
              <ul className="space-y-2 text-sm text-[#1C242B]">
                {config.details.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#2D6A54]" />
                    <span className="leading-snug">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex items-start gap-3 rounded-lg border border-[#D4E5DC] bg-[#EBF3EF] px-4 py-3 text-xs leading-relaxed text-[#235342]">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{config.safetyNote}</span>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-[#E4DDD0] px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            disabled={isExecuting}
            className="h-10 rounded-lg border border-[#D7CFC1] bg-white px-4 text-sm font-medium text-[#1C242B] transition-colors hover:bg-[#F2EDE4] disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={isExecuting}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#2D6A54] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#235342] disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            {isExecuting && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>{isExecuting ? 'Applying...' : config.confirmLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
