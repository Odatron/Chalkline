import React, { useMemo, useState } from 'react';
import {
  Code2,
  Copy,
  Check,
  Download,
  Trash2,
  Search,
  ExternalLink,
} from 'lucide-react';
import type { ActiveSection, GeneratedScript } from '../types';

interface ScriptLibraryViewProps {
  scripts: GeneratedScript[];
  onDeleteScript: (id: string) => void;
  onNavigate: (section: ActiveSection) => void;
}

export const ScriptLibraryView: React.FC<ScriptLibraryViewProps> = ({
  scripts,
  onDeleteScript,
  onNavigate,
}) => {
  const [filter, setFilter] = useState<'all' | 'quiz' | 'slides' | 'drive' | 'classroom'>('all');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(scripts[0]?.id ?? null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return scripts.filter((s) => {
      if (filter !== 'all' && s.category !== filter) return false;
      if (!q) return true;
      return (
        s.title.toLowerCase().includes(q) || s.summary.toLowerCase().includes(q)
      );
    });
  }, [scripts, filter, query]);

  const activeScript =
    filtered.find((s) => s.id === selectedId) || filtered[0] || null;

  const handleCopy = async (script: GeneratedScript) => {
    try {
      await navigator.clipboard.writeText(script.code);
      setCopiedId(script.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      const el = document.createElement('textarea');
      el.value = script.code;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      setCopiedId(script.id);
      setTimeout(() => setCopiedId(null), 2000);
    }
  };

  const handleDownload = (script: GeneratedScript) => {
    const slug =
      script.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_|_$/g, '') || 'chalkline_script';
    const blob = new Blob([script.code], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${slug}.gs`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E4DDD0] pb-5">
        <div>
          <p className="text-xs font-medium text-[#5A6570]">
            Standalone Google Apps Script (.gs) Archive · Saved Locally in Browser
          </p>
          <h1 className="mt-1 font-editorial text-3xl font-semibold text-[#1C242B]">
            Script Library
          </h1>
        </div>
        <a
          href="https://script.google.com/home/start"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#D7CFC1] bg-white px-4 text-xs font-semibold text-[#1C242B] hover:bg-[#F2EDE4] whitespace-nowrap shrink-0"
        >
          <span>Open script.google.com</span>
          <ExternalLink className="h-3.5 w-3.5 text-[#2D6A54]" />
        </a>
      </div>

      {/* Concise 3-Step Runner Guide */}
      <div className="grid grid-cols-1 gap-4 rounded-xl border border-[#E4DDD0] bg-white p-5 md:grid-cols-3">
        <div>
          <p className="font-mono text-xs text-[#2D6A54]">Step 01</p>
          <h2 className="mt-1 text-sm font-semibold text-[#1C242B]">
            Create a Google Apps Script Project
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-[#5A6570]">
            Visit script.google.com with your school Google account and select New Project.
          </p>
        </div>
        <div>
          <p className="font-mono text-xs text-[#2D6A54]">Step 02</p>
          <h2 className="mt-1 text-sm font-semibold text-[#1C242B]">
            Paste &amp; Enable Classroom Service (If Needed)
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-[#5A6570]">
            Paste any `.gs` script below and save. For Classroom scripts, click &ldquo;+&rdquo;
            beside Services and add Google Classroom API.
          </p>
        </div>
        <div>
          <p className="font-mono text-xs text-[#2D6A54]">Step 03</p>
          <h2 className="mt-1 text-sm font-semibold text-[#1C242B]">
            Run &amp; Check Execution Log
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-[#5A6570]">
            Click Run once, approve your own script permissions, and copy your new Quiz or
            Classroom links from the Execution Log.
          </p>
        </div>
      </div>

      {scripts.length === 0 ? (
        <div className="rounded-xl border border-[#E4DDD0] bg-white px-6 py-14 text-center">
          <Code2 className="mx-auto h-7 w-7 text-[#2D6A54]" />
          <h2 className="mt-3 font-editorial text-lg font-semibold text-[#1C242B]">
            Your Script Library is empty
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-[#5A6570]">
            Export a script from the Quiz Builder, Drive Organizer, or Classroom Builder and
            click &ldquo;Save to Library&rdquo; to keep reusable templates here.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('quiz')}
              className="h-9 rounded-lg bg-[#2D6A54] px-4 text-xs font-semibold text-white hover:bg-[#235342]"
            >
              Open Quiz Builder
            </button>
            <button
              type="button"
              onClick={() => onNavigate('drive')}
              className="h-9 rounded-lg border border-[#D7CFC1] bg-white px-4 text-xs font-semibold text-[#1C242B] hover:bg-[#F2EDE4]"
            >
              Open Drive Organizer
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1 rounded-lg bg-[#F2EDE4] p-1">
                {(['all', 'quiz', 'slides', 'drive', 'classroom'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setFilter(tab)}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold capitalize transition-colors ${
                      filter === tab
                        ? 'bg-white text-[#1C242B] shadow-xs'
                        : 'text-[#5A6570] hover:text-[#1C242B]'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
              <div className="relative flex-1 min-w-[140px]">
                <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#5A6570]" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search scripts..."
                  className="h-8 w-full rounded-lg border border-[#D7CFC1] bg-white pl-8 pr-2.5 text-xs text-[#1C242B] focus:border-[#2D6A54] focus:outline-none"
                />
              </div>
            </div>

            <div className="divide-y divide-[#E4DDD0] rounded-xl border border-[#E4DDD0] bg-white">
              {filtered.length === 0 ? (
                <p className="px-4 py-8 text-center text-xs text-[#5A6570]">
                  No saved scripts match your current filter or search.
                </p>
              ) : (
                filtered.map((script) => {
                  const isSelected = activeScript?.id === script.id;
                  return (
                    <button
                      key={script.id}
                      type="button"
                      onClick={() => setSelectedId(script.id)}
                      className={`block w-full px-4 py-3.5 text-left transition-colors ${
                        isSelected ? 'bg-[#EBF3EF]' : 'hover:bg-[#FAF8F4]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-medium capitalize text-[#2D6A54]">
                          {script.category}
                        </span>
                        <span className="font-mono text-[11px] text-[#5A6570] tabular-nums">
                          {new Date(script.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="mt-1 truncate text-sm font-semibold text-[#1C242B]">
                        {script.title}
                      </p>
                      <p className="mt-0.5 line-clamp-2 text-xs text-[#5A6570]">
                        {script.summary}
                      </p>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          <div className="lg:col-span-7">
            {activeScript && (
              <div className="overflow-hidden rounded-xl border border-[#E4DDD0] bg-white">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4DDD0] px-5 py-4">
                  <div className="min-w-0">
                    <h3 className="truncate font-editorial text-lg font-semibold text-[#1C242B]">
                      {activeScript.title}
                    </h3>
                    <p className="text-xs text-[#5A6570]">{activeScript.summary}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void handleCopy(activeScript)}
                      className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[#2D6A54] px-3 text-xs font-semibold text-white hover:bg-[#235342] whitespace-nowrap shrink-0"
                    >
                      {copiedId === activeScript.id ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      <span>{copiedId === activeScript.id ? 'Copied' : 'Copy'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownload(activeScript)}
                      className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#D7CFC1] bg-white px-3 text-xs font-semibold text-[#1C242B] hover:bg-[#F2EDE4] whitespace-nowrap shrink-0"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>.gs</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteScript(activeScript.id)}
                      aria-label="Delete saved script"
                      className="flex h-8 w-8 items-center justify-center rounded-md text-[#5A6570] hover:bg-[#FDF5F5] hover:text-[#B83232]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <div className="max-h-[520px] overflow-auto bg-[#1B2228] p-5">
                  <pre className="font-mono text-xs leading-6 text-[#ECE7DD] whitespace-pre">
                    <code>{activeScript.code}</code>
                  </pre>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
