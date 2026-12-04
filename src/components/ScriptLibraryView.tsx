import React, { useState } from 'react';
import { Check, Code2, Copy, Download, Trash2 } from 'lucide-react';
import type { ActiveSection, GeneratedScript, ScriptCategory } from '../types';

interface ScriptLibraryViewProps {
  scripts: GeneratedScript[];
  onDeleteScript: (id: string) => void;
  onNavigate: (section: ActiveSection) => void;
}

type ScriptFilter = 'all' | 'quiz' | 'slides' | 'docs' | 'drive';

const CATEGORY_LABELS: Record<ScriptCategory, string> = {
  quiz: 'Google Forms Quiz',
  slides: 'Google Slides Deck',
  worksheet: 'Google Docs Worksheet',
  lesson: 'Google Docs Lesson Plan',
  drive: 'Google Drive Organizer',
};

export const ScriptLibraryView: React.FC<ScriptLibraryViewProps> = ({
  scripts,
  onDeleteScript,
  onNavigate,
}) => {
  const [filter, setFilter] = useState<ScriptFilter>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const visible = scripts.filter((s) => {
    if (filter === 'all') return true;
    if (filter === 'docs') return s.category === 'worksheet' || s.category === 'lesson';
    return s.category === filter;
  });

  const handleCopy = async (script: GeneratedScript) => {
    try {
      await navigator.clipboard.writeText(script.code);
      setCopiedId(script.id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleDownload = (script: GeneratedScript) => {
    const slug = script.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_|_$/g, '');
    const blob = new Blob([script.code], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${slug || 'chalkline'}_${script.category}.gs`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-5xl space-y-5 sm:space-y-6">
      <div className="flex flex-col gap-3 border-b border-[#E2E8F0] pb-4 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between sm:gap-4 sm:pb-5">
        <div>
          <p className="text-xs font-medium leading-relaxed text-[#64748B]">
            Stored locally in your browser · Zero cloud accounts or paid API keys
          </p>
          <h1 className="mt-1 text-xl font-bold tracking-tight text-[#0F172A] sm:text-2xl">
            Saved Google Apps Scripts
          </h1>
        </div>

        <div className="flex w-full items-center gap-1 overflow-x-auto rounded-lg bg-[#F1F5F9] p-1 sm:w-auto sm:overflow-visible">
          {(
            [
              ['all', `All (${scripts.length})`],
              ['quiz', 'Quizzes'],
              ['slides', 'Slides'],
              ['docs', 'Worksheets & Lessons'],
              ['drive', 'Drive'],
            ] as const
          ).map(([tab, label]) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`min-h-[36px] rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 sm:min-h-0 ${
                filter === tab
                  ? 'bg-white text-[#0F172A] shadow-xs'
                  : 'text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="rounded-xl border border-[#E2E8F0] bg-white px-5 py-10 text-center sm:px-6 sm:py-12">
          <Code2 className="mx-auto h-7 w-7 text-[#94A3B8]" />
          <h2 className="mt-3 text-base font-semibold text-[#0F172A]">
            No saved scripts yet
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-[#64748B]">
            Export any Quiz, Slide Deck, Worksheet, Lesson Plan, or Google Drive plan as a Google Apps Script (.gs) and click Save to Library to keep reusable copies here.
          </p>
          <div className="mt-5 flex flex-col items-stretch justify-center gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
            <button
              type="button"
              onClick={() => onNavigate('studio')}
              className="inline-flex h-11 items-center justify-center rounded-lg bg-[#1E5641] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#164232] sm:h-10"
            >
              Open Content Studio
            </button>
            <button
              type="button"
              onClick={() => onNavigate('drive')}
              className="inline-flex h-11 items-center justify-center rounded-lg border border-[#CBD5E1] bg-white px-4 text-xs font-semibold text-[#0F172A] transition-colors hover:bg-[#F8FAFC] sm:h-10"
            >
              Open Drive Organizer
            </button>
          </div>
        </div>
      ) : (
        <div className="divide-y divide-[#E2E8F0] rounded-xl border border-[#E2E8F0] bg-white">
          {visible.map((script) => {
            const expanded = expandedId === script.id;
            return (
              <div key={script.id} className="p-4 sm:p-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-start sm:justify-between sm:gap-4">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-[#64748B]">
                      {CATEGORY_LABELS[script.category] || 'Google Apps Script'}
                      <span aria-hidden="true"> · </span>
                      <span className="font-mono tabular-nums">
                        {new Date(script.createdAt).toLocaleDateString()}
                      </span>
                    </p>
                    <h2 className="mt-0.5 text-base font-semibold text-[#0F172A]">
                      {script.title}
                    </h2>
                    <p className="mt-1 text-xs text-[#475569]">{script.summary}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setExpandedId(expanded ? null : script.id)}
                      className="inline-flex h-10 flex-1 items-center justify-center rounded-lg border border-[#CBD5E1] bg-white px-3 text-xs font-semibold text-[#334155] hover:bg-[#F8FAFC] whitespace-nowrap shrink-0 sm:h-9 sm:flex-initial"
                    >
                      {expanded ? 'Hide Code' : 'View Code'}
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleCopy(script)}
                      className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#1E5641] px-3 text-xs font-semibold text-white hover:bg-[#164232] whitespace-nowrap shrink-0 sm:h-9 sm:flex-initial"
                    >
                      {copiedId === script.id ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      <span>{copiedId === script.id ? 'Copied' : 'Copy'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownload(script)}
                      aria-label="Download script"
                      className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#CBD5E1] bg-white text-[#334155] hover:bg-[#F8FAFC] sm:h-9 sm:w-9"
                    >
                      <Download className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteScript(script.id)}
                      aria-label="Delete saved script"
                      className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#64748B] hover:bg-[#FEF2F2] hover:text-[#DC2626] sm:h-9 sm:w-9"
                    >
                      <Trash2 className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
                    </button>
                  </div>
                </div>

                {expanded && (
                  <pre className="mt-4 max-h-80 overflow-auto rounded-lg bg-[#0F172A] p-4 font-mono text-xs leading-relaxed text-[#E2E8F0]">
                    {script.code}
                  </pre>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
