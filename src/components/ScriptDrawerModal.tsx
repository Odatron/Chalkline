import React, { useEffect, useState } from 'react';
import { Check, Copy, Download, BookmarkPlus, X, ExternalLink } from 'lucide-react';

interface ScriptDrawerModalProps {
  isOpen: boolean;
  title: string;
  category: 'quiz' | 'slides' | 'drive' | 'classroom';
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

  useEffect(() => {
    setCopied(false);
    setSaved(false);
  }, [code, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const el = document.createElement('textarea');
      el.value = code;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownload = () => {
    const slug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_|_$/g, '') || 'chalkline_script';
    const blob = new Blob([code], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${slug}.gs`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSave = () => {
    onSaveToLibrary();
    setSaved(true);
    setTimeout(() => setSaved(false), 2200);
  };

  const categoryLabel =
    category === 'quiz'
      ? 'Google Forms Quiz'
      : category === 'slides'
      ? 'Google Slides Deck'
      : category === 'drive'
      ? 'Non-Destructive Drive'
      : 'Google Classroom';

  const stepNote =
    category === 'classroom'
      ? 'In Apps Script, click "+" beside Services on the left panel, add "Google Classroom API", paste this code, save, and run buildGoogleClassroom.'
      : category === 'drive'
      ? 'Open script.google.com, create a new project, paste this code, save, and run organizeDriveNonDestructively. Run undoOrganization anytime to restore all moved files.'
      : category === 'slides'
      ? 'Open script.google.com, create a new project, paste this code, save, and run buildGoogleSlidesDeck. Check the Execution Log to open your themed Google Slides presentation.'
      : 'Open script.google.com, create a new project, paste this code, save, and run buildGoogleQuiz. Check the Execution Log for your new Quiz Edit and Share URLs.';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-end bg-[#1C242B]/40 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="script-drawer-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex h-full w-full max-w-3xl flex-col border-l border-[#E4DDD0] bg-[#FAF8F4] shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-[#E4DDD0] bg-white px-6 py-5">
          <div>
            <p className="text-xs font-medium text-[#5A6570]">
              Google Apps Script (.gs) · {categoryLabel}
            </p>
            <h2
              id="script-drawer-title"
              className="mt-1 font-editorial text-xl font-semibold text-[#1C242B]"
            >
              {title}
            </h2>
            <p className="mt-1 text-sm text-[#5A6570]">{summary}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Apps Script viewer"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#5A6570] transition-colors hover:bg-[#F2EDE4] hover:text-[#1C242B]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4DDD0] bg-[#F2EDE4]/60 px-6 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#2D6A54] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#235342] whitespace-nowrap shrink-0"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? 'Copied Code' : 'Copy Script'}</span>
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#D7CFC1] bg-white px-3.5 text-xs font-semibold text-[#1C242B] transition-colors hover:bg-[#F2EDE4] whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download .gs</span>
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#D7CFC1] bg-white px-3.5 text-xs font-semibold text-[#1C242B] transition-colors hover:bg-[#F2EDE4] whitespace-nowrap shrink-0"
            >
              {saved ? <Check className="h-3.5 w-3.5 text-[#1F7A4C]" /> : <BookmarkPlus className="h-3.5 w-3.5" />}
              <span>{saved ? 'Saved to Library' : 'Save to Library'}</span>
            </button>
          </div>

          <a
            href="https://script.google.com/home/start"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2D6A54] underline-offset-4 hover:underline whitespace-nowrap shrink-0"
          >
            <span>Open script.google.com</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        <div className="border-b border-[#E4DDD0] bg-white px-6 py-3.5 text-xs leading-relaxed text-[#5A6570]">
          <span className="font-semibold text-[#1C242B]">How to run: </span>
          {stepNote}
        </div>

        <div className="flex-1 overflow-auto bg-[#1B2228] p-5">
          <pre className="font-mono text-xs leading-6 text-[#ECE7DD] whitespace-pre">
            <code>{code}</code>
          </pre>
        </div>
      </div>
    </div>
  );
};
