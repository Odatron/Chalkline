import React, { useState } from 'react';
import { BookmarkPlus, Check, Copy, Download, ExternalLink, X } from 'lucide-react';
import type { ScriptCategory } from '../types';

interface ScriptDrawerModalProps {
  isOpen: boolean;
  title: string;
  category: ScriptCategory;
  summary: string;
  code: string;
  onClose: () => void;
  onSaveToLibrary: () => void;
}

export const ScriptDrawerModal: React.FC<ScriptDrawerModalProps> = ({
  isOpen,
  title,
  category,
  summary,
  code,
  onClose,
  onSaveToLibrary,
}) => {
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);

  if (!isOpen) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleDownload = () => {
    const slug = (title || 'chalkline_script')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_|_$/g, '');
    const blob = new Blob([code], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${slug || 'chalkline'}_${category}.gs`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleSave = () => {
    onSaveToLibrary();
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-end bg-[#0F172A]/45 sm:items-stretch"
      role="dialog"
      aria-modal="true"
      aria-labelledby="script-drawer-title"
    >
      <div className="flex h-[92dvh] w-full max-w-2xl flex-col rounded-t-2xl border-t border-[#E2E8F0] bg-white shadow-2xl pb-safe sm:h-full sm:rounded-none sm:border-t-0 sm:border-l">
        <div className="mx-auto mt-2.5 h-1 w-10 rounded-full bg-[#CBD5E1] sm:hidden" aria-hidden="true" />
        <div className="flex items-start justify-between gap-3 border-b border-[#E2E8F0] px-4 py-4 sm:gap-4 sm:px-6 sm:py-5">
          <div className="min-w-0">
            <p className="text-xs font-medium text-[#64748B]">
              Google Apps Script (.gs) · Runs free in your own Google account
            </p>
            <h2
              id="script-drawer-title"
              className="mt-1 truncate text-base font-semibold text-[#0F172A] sm:text-lg"
            >
              {title}
            </h2>
            <p className="mt-1 text-xs text-[#475569]">{summary}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close script drawer"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A] sm:h-9 sm:w-9"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 sm:px-6">
          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
            <button
              type="button"
              onClick={() => void handleCopy()}
              className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#1E5641] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#164232] whitespace-nowrap shrink-0 sm:h-9 sm:flex-initial"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? 'Copied' : 'Copy Code'}</span>
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3.5 text-xs font-semibold text-[#0F172A] transition-colors hover:bg-[#F1F5F9] whitespace-nowrap shrink-0 sm:h-9 sm:flex-initial"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download .gs</span>
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3.5 text-xs font-semibold text-[#0F172A] transition-colors hover:bg-[#F1F5F9] whitespace-nowrap shrink-0 sm:h-9 sm:w-auto"
            >
              {saved ? <Check className="h-3.5 w-3.5 text-[#1E5641]" /> : <BookmarkPlus className="h-3.5 w-3.5" />}
              <span>{saved ? 'Saved' : 'Save to Library'}</span>
            </button>
          </div>
          <a
            href="https://script.google.com/home/projects/create"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[36px] items-center gap-1 text-xs font-semibold text-[#1E5641] hover:underline whitespace-nowrap shrink-0 sm:min-h-0"
          >
            <span>Open Apps Script</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        <div className="border-b border-[#E2E8F0] px-4 py-3 text-xs text-[#475569] sm:px-6">
          <ol className="flex flex-wrap gap-x-5 gap-y-1">
            <li>1. Open script.google.com &rarr; New project</li>
            <li>2. Replace Code.gs with this script &amp; Save</li>
            <li>3. Click Run &amp; view Execution Log</li>
          </ol>
        </div>

        <div className="min-h-0 flex-1 overflow-auto bg-[#0F172A] p-4 sm:p-5">
          <pre className="font-mono text-xs leading-relaxed text-[#E2E8F0] whitespace-pre-wrap break-words">
            {code}
          </pre>
        </div>
      </div>
    </div>
  );
};
