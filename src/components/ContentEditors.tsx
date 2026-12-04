import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Code2,
  Download,
  Eye,
  EyeOff,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  generateLessonAppsScript,
  generateSlidesAppsScript,
  generateWorksheetAppsScript,
} from '../lib/appsScriptGenerator';
import {
  buildPrintableLessonHtml,
  buildPrintableSlidesHtml,
  buildPrintableWorksheetHtml,
} from '../lib/contentParsers';
import type {
  LessonPhase,
  LessonPlanDraft,
  ScriptCategory,
  SlideDeckDraft,
  SlideItem,
  WorksheetDraft,
  WorksheetSection,
} from '../types';

function downloadHtmlFile(html: string, filenameBase: string) {
  const slug = (filenameBase || 'chalkline_handout')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '');
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${slug || 'chalkline'}.html`;
  a.click();
  URL.revokeObjectURL(url);
}

interface EditorExportCallbacks {
  onOpenScript: (payload: {
    title: string;
    category: ScriptCategory;
    summary: string;
    code: string;
  }) => void;
  onToast: (type: 'success' | 'error' | 'info', title: string, detail?: string) => void;
}

// ============================================================================
// SLIDE DECK EDITOR
// ============================================================================

interface SlidesEditorPanelProps extends EditorExportCallbacks {
  deck: SlideDeckDraft;
  onChange: (next: SlideDeckDraft) => void;
  onClear: () => void;
}

export const SlidesEditorPanel: React.FC<SlidesEditorPanelProps> = ({
  deck,
  onChange,
  onClear,
  onOpenScript,
  onToast,
}) => {
  const updateSlide = (id: string, updater: (s: SlideItem) => SlideItem) => {
    onChange({
      ...deck,
      slides: deck.slides.map((s) => (s.id === id ? updater(s) : s)),
    });
  };

  const moveSlide = (idx: number, delta: -1 | 1) => {
    const target = idx + delta;
    if (target < 0 || target >= deck.slides.length) return;
    const next = [...deck.slides];
    const [item] = next.splice(idx, 1);
    next.splice(target, 0, item);
    onChange({ ...deck, slides: next });
  };

  const addSlide = () => {
    onChange({
      ...deck,
      slides: [
        ...deck.slides,
        {
          id: `slide_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          title: `Slide ${deck.slides.length + 1}`,
          bullets: ['Key concept or discussion prompt'],
          speakerNotes: '',
        },
      ],
    });
  };

  const handleExportSlidesScript = () => {
    if (deck.slides.length === 0) {
      onToast('error', 'Add at least one slide before exporting.');
      return;
    }
    const code = generateSlidesAppsScript(deck);
    onOpenScript({
      title: deck.title || 'Google Slides Deck Script',
      category: 'slides',
      summary: `${deck.slides.length + 1} slides (Title + ${deck.slides.length} content slides) with speaker notes · Creates a native Google Slides presentation.`,
      code,
    });
  };

  const handleDownloadPrintable = () => {
    const html = buildPrintableSlidesHtml(deck);
    downloadHtmlFile(html, `${deck.title || 'slides'}_handout`);
    onToast(
      'success',
      'Printable slide handout downloaded',
      'Open the HTML file and press Print → Save as PDF or print directly.'
    );
  };

  return (
    <section className="rounded-xl border border-[#E2E8F0] bg-white p-4 sm:p-6">
      <div className="flex flex-col gap-4 border-b border-[#E2E8F0] pb-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0 flex-1 space-y-1.5">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-[#1E5641]">
            Step 4 · Review, Edit &amp; Export Slide Deck
          </p>
          <input
            type="text"
            value={deck.title}
            onChange={(e) => onChange({ ...deck, title: e.target.value })}
            placeholder="Presentation Title"
            className="w-full text-lg font-bold tracking-tight text-[#0F172A] focus:outline-none sm:text-xl"
          />
          <input
            type="text"
            value={deck.subtitle}
            onChange={(e) => onChange({ ...deck, subtitle: e.target.value })}
            placeholder="Subtitle (course, grade, or unit)"
            className="w-full text-sm text-[#475569] focus:outline-none"
          />
        </div>

        <div className="flex w-full flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center lg:w-auto lg:shrink-0">
          <button
            type="button"
            onClick={handleDownloadPrintable}
            className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3.5 text-xs font-semibold text-[#0F172A] transition-colors hover:bg-[#F8FAFC] whitespace-nowrap shrink-0 sm:h-9 sm:w-auto"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Printable Handout (.html)</span>
          </button>
          <button
            type="button"
            onClick={handleExportSlidesScript}
            className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-lg bg-[#1E5641] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#164232] whitespace-nowrap shrink-0 sm:h-9 sm:w-auto"
          >
            <Code2 className="h-3.5 w-3.5" />
            <span>Google Slides Script (.gs)</span>
          </button>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between text-xs text-[#64748B]">
        <span className="font-mono tabular-nums">
          Title Slide + {deck.slides.length} Content Slide{deck.slides.length === 1 ? '' : 's'}
        </span>
        <button
          type="button"
          onClick={onClear}
          className="py-1 font-medium text-[#64748B] hover:text-[#DC2626] sm:py-0"
        >
          Clear Draft
        </button>
      </div>

      <div className="mt-4 space-y-4">
        {deck.slides.map((slide, idx) => (
          <div
            key={slide.id}
            className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 sm:p-4"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="font-mono text-xs font-semibold text-[#1E5641] tabular-nums">
                SLIDE {String(idx + 1).padStart(2, '0')}
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => moveSlide(idx, -1)}
                  disabled={idx === 0}
                  aria-label="Move slide up"
                  className="flex h-9 w-9 items-center justify-center rounded-md text-[#64748B] hover:bg-white hover:text-[#0F172A] disabled:opacity-30 sm:h-7 sm:w-7"
                >
                  <ChevronUp className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => moveSlide(idx, 1)}
                  disabled={idx === deck.slides.length - 1}
                  aria-label="Move slide down"
                  className="flex h-9 w-9 items-center justify-center rounded-md text-[#64748B] hover:bg-white hover:text-[#0F172A] disabled:opacity-30 sm:h-7 sm:w-7"
                >
                  <ChevronDown className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...deck,
                      slides: deck.slides.filter((s) => s.id !== slide.id),
                    })
                  }
                  aria-label="Delete slide"
                  className="flex h-9 w-9 items-center justify-center rounded-md text-[#64748B] hover:bg-[#FEF2F2] hover:text-[#DC2626] sm:h-7 sm:w-7"
                >
                  <Trash2 className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
                </button>
              </div>
            </div>

            <input
              type="text"
              value={slide.title}
              onChange={(e) =>
                updateSlide(slide.id, (prev) => ({ ...prev, title: e.target.value }))
              }
              placeholder="Slide title"
              className="mt-2 h-9 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-sm font-semibold text-[#0F172A] focus:border-[#1E5641] focus:outline-none"
            />

            <div className="mt-3">
              <label className="block text-[11px] font-medium text-[#64748B]">
                Slide Bullets (one bullet per line)
              </label>
              <textarea
                value={slide.bullets.join('\n')}
                onChange={(e) =>
                  updateSlide(slide.id, (prev) => ({
                    ...prev,
                    bullets: e.target.value.split('\n'),
                  }))
                }
                rows={Math.max(3, Math.min(7, slide.bullets.length + 1))}
                className="mt-1 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm leading-relaxed text-[#0F172A] focus:border-[#1E5641] focus:outline-none"
              />
            </div>

            <div className="mt-3">
              <label className="block text-[11px] font-medium text-[#64748B]">
                Teacher Speaker Notes (optional — imported into Google Slides presenter notes)
              </label>
              <textarea
                value={slide.speakerNotes}
                onChange={(e) =>
                  updateSlide(slide.id, (prev) => ({ ...prev, speakerNotes: e.target.value }))
                }
                rows={2}
                placeholder="Talking points, pacing reminders, or follow-up questions..."
                className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs leading-relaxed text-[#334155] focus:border-[#1E5641] focus:outline-none"
              />
            </div>
          </div>
        ))}
      </div>

      <div className="mt-5 flex flex-col gap-2.5 border-t border-[#E2E8F0] pt-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={addSlide}
          className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-3.5 text-xs font-semibold text-[#0F172A] hover:border-[#1E5641] hover:bg-white whitespace-nowrap shrink-0 sm:h-9 sm:w-auto"
        >
          <Plus className="h-3.5 w-3.5 text-[#1E5641]" />
          <span>Add Slide</span>
        </button>

        <button
          type="button"
          onClick={handleExportSlidesScript}
          className="inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-lg bg-[#1E5641] px-4 text-xs font-semibold text-white hover:bg-[#164232] whitespace-nowrap shrink-0 sm:h-9 sm:w-auto"
        >
          <Code2 className="h-3.5 w-3.5" />
          <span>Google Slides Script (.gs)</span>
        </button>
      </div>
    </section>
  );
};

// ============================================================================
// WORKSHEET & ANSWER KEY EDITOR
// ============================================================================

interface WorksheetEditorPanelProps extends EditorExportCallbacks {
  sheet: WorksheetDraft;
  onChange: (next: WorksheetDraft) => void;
  onClear: () => void;
}

export const WorksheetEditorPanel: React.FC<WorksheetEditorPanelProps> = ({
  sheet,
  onChange,
  onClear,
  onOpenScript,
  onToast,
}) => {
  const [showTeacherKey, setShowTeacherKey] = useState(true);
  const [includeKeyInPrint, setIncludeKeyInPrint] = useState(true);

  const totalItems = sheet.sections.reduce((acc, s) => acc + s.items.length, 0);

  const updateSection = (secId: string, updater: (s: WorksheetSection) => WorksheetSection) => {
    onChange({
      ...sheet,
      sections: sheet.sections.map((s) => (s.id === secId ? updater(s) : s)),
    });
  };

  const addSection = () => {
    onChange({
      ...sheet,
      sections: [
        ...sheet.sections,
        {
          id: `sec_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          heading: `Part ${String.fromCharCode(65 + sheet.sections.length)} — Practice`,
          instructions: 'Answer each question clearly.',
          items: [
            {
              id: `item_${Date.now()}`,
              prompt: '',
              answer: '',
            },
          ],
        },
      ],
    });
  };

  const handleExportDocsScript = () => {
    if (totalItems === 0) {
      onToast('error', 'Add at least one worksheet item before exporting.');
      return;
    }
    const code = generateWorksheetAppsScript(sheet);
    onOpenScript({
      title: sheet.title || 'Google Docs Worksheet Script',
      category: 'worksheet',
      summary: `${sheet.sections.length} section(s) · ${totalItems} items · Creates a formatted Student Worksheet + separate Teacher Answer Key page in Google Docs.`,
      code,
    });
  };

  const handleDownloadPrintable = () => {
    const html = buildPrintableWorksheetHtml(sheet, includeKeyInPrint);
    downloadHtmlFile(
      html,
      `${sheet.title || 'worksheet'}_${includeKeyInPrint ? 'with_key' : 'student'}`
    );
    onToast(
      'success',
      'Printable worksheet downloaded',
      includeKeyInPrint
        ? 'Includes student pages followed by a separate Teacher Answer Key page.'
        : 'Student handout only (no answer key included).'
    );
  };

  let runningNumber = 0;

  return (
    <section className="rounded-xl border border-[#E2E8F0] bg-white p-4 sm:p-6">
      <div className="flex flex-col gap-4 border-b border-[#E2E8F0] pb-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0 flex-1 space-y-1.5">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-[#1E5641]">
            Step 4 · Review, Edit &amp; Export Printable Worksheet
          </p>
          <input
            type="text"
            value={sheet.title}
            onChange={(e) => onChange({ ...sheet, title: e.target.value })}
            placeholder="Worksheet Title"
            className="w-full text-lg font-bold tracking-tight text-[#0F172A] focus:outline-none sm:text-xl"
          />
          <input
            type="text"
            value={sheet.directions}
            onChange={(e) => onChange({ ...sheet, directions: e.target.value })}
            placeholder="Student directions"
            className="w-full text-sm text-[#475569] focus:outline-none"
          />
        </div>

        <div className="flex w-full flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center lg:w-auto lg:shrink-0">
          <button
            type="button"
            onClick={handleDownloadPrintable}
            className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3.5 text-xs font-semibold text-[#0F172A] hover:bg-[#F8FAFC] whitespace-nowrap shrink-0 sm:h-9 sm:w-auto"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Printable Worksheet (.html)</span>
          </button>
          <button
            type="button"
            onClick={handleExportDocsScript}
            className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-lg bg-[#1E5641] px-3.5 text-xs font-semibold text-white hover:bg-[#164232] whitespace-nowrap shrink-0 sm:h-9 sm:w-auto"
          >
            <Code2 className="h-3.5 w-3.5" />
            <span>Google Docs Script (.gs)</span>
          </button>
        </div>
      </div>

      {/* Controls Bar */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#F1F5F9] pb-4 text-xs">
        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={() => setShowTeacherKey((prev) => !prev)}
            className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 font-semibold transition-colors ${
              showTeacherKey
                ? 'border-[#B7D7C7] bg-[#EFF7F3] text-[#164232]'
                : 'border-[#CBD5E1] bg-white text-[#475569]'
            }`}
          >
            {showTeacherKey ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            <span>{showTeacherKey ? 'Teacher Key Visible' : 'Student View'}</span>
          </button>

          <label className="inline-flex cursor-pointer items-center gap-1.5 text-[#475569]">
            <input
              type="checkbox"
              checked={includeKeyInPrint}
              onChange={(e) => setIncludeKeyInPrint(e.target.checked)}
              className="h-3.5 w-3.5 rounded accent-[#1E5641]"
            />
            <span>Include Answer Key page in HTML printout</span>
          </label>
        </div>

        <div className="flex items-center gap-3">
          <span className="font-mono text-[#64748B] tabular-nums">{totalItems} items</span>
          <button
            type="button"
            onClick={onClear}
            className="font-medium text-[#64748B] hover:text-[#DC2626]"
          >
            Clear Draft
          </button>
        </div>
      </div>

      {/* Word Bank */}
      <div className="mt-4">
        <label className="block text-[11px] font-medium text-[#64748B]">
          Word Bank (comma-separated, leave blank if not needed)
        </label>
        <input
          type="text"
          value={sheet.wordBank.join(', ')}
          onChange={(e) =>
            onChange({
              ...sheet,
              wordBank: e.target.value
                .split(',')
                .map((w) => w.replace(/^\s+/, '')),
            })
          }
          onBlur={() =>
            onChange({
              ...sheet,
              wordBank: sheet.wordBank.map((w) => w.trim()).filter(Boolean),
            })
          }
          placeholder="e.g., Adaptation, Niche, Symbiosis, Variation"
          className="mt-1 h-9 w-full rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-3 text-sm text-[#0F172A] focus:border-[#1E5641] focus:bg-white focus:outline-none"
        />
      </div>

      {/* Sections */}
      <div className="mt-5 space-y-5">
        {sheet.sections.map((sec) => (
          <div key={sec.id} className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1 space-y-1.5">
                <input
                  type="text"
                  value={sec.heading}
                  onChange={(e) =>
                    updateSection(sec.id, (prev) => ({ ...prev, heading: e.target.value }))
                  }
                  placeholder="Section Heading"
                  className="w-full bg-transparent text-sm font-bold text-[#0F172A] focus:outline-none"
                />
                <input
                  type="text"
                  value={sec.instructions}
                  onChange={(e) =>
                    updateSection(sec.id, (prev) => ({ ...prev, instructions: e.target.value }))
                  }
                  placeholder="Section instructions (optional)"
                  className="w-full bg-transparent text-xs text-[#64748B] focus:outline-none"
                />
              </div>
              {sheet.sections.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...sheet,
                      sections: sheet.sections.filter((s) => s.id !== sec.id),
                    })
                  }
                  aria-label="Delete section"
                  className="flex h-7 w-7 items-center justify-center rounded-md text-[#64748B] hover:bg-[#FEF2F2] hover:text-[#DC2626]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="mt-3 space-y-3">
              {sec.items.map((item) => {
                runningNumber += 1;
                return (
                  <div key={item.id} className="rounded-lg border border-[#E2E8F0] bg-white p-3">
                    <div className="flex items-start gap-2.5">
                      <span className="mt-2 font-mono text-xs font-semibold text-[#64748B] tabular-nums">
                        {runningNumber}.
                      </span>
                      <div className="min-w-0 flex-1 space-y-2">
                        <textarea
                          value={item.prompt}
                          onChange={(e) =>
                            updateSection(sec.id, (prev) => ({
                              ...prev,
                              items: prev.items.map((it) =>
                                it.id === item.id ? { ...it, prompt: e.target.value } : it
                              ),
                            }))
                          }
                          rows={2}
                          placeholder="Worksheet prompt..."
                          className="w-full rounded-md border border-[#CBD5E1] bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A] focus:border-[#1E5641] focus:bg-white focus:outline-none"
                        />
                        {showTeacherKey && (
                          <input
                            type="text"
                            value={item.answer}
                            onChange={(e) =>
                              updateSection(sec.id, (prev) => ({
                                ...prev,
                                items: prev.items.map((it) =>
                                  it.id === item.id ? { ...it, answer: e.target.value } : it
                                ),
                              }))
                            }
                            placeholder="Teacher Answer Key..."
                            className="h-8 w-full rounded-md border border-[#B7D7C7] bg-[#EFF7F3] px-3 text-xs font-medium text-[#164232] placeholder:text-[#475569] focus:border-[#1E5641] focus:outline-none"
                          />
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          updateSection(sec.id, (prev) => ({
                            ...prev,
                            items: prev.items.filter((it) => it.id !== item.id),
                          }))
                        }
                        aria-label="Delete item"
                        className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[#64748B] hover:bg-[#FEF2F2] hover:text-[#DC2626]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() =>
                updateSection(sec.id, (prev) => ({
                  ...prev,
                  items: [
                    ...prev.items,
                    {
                      id: `item_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
                      prompt: '',
                      answer: '',
                    },
                  ],
                }))
              }
              className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#1E5641] hover:underline"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add item to section</span>
            </button>
          </div>
        ))}
      </div>

      <div className="mt-5 flex flex-col gap-2.5 border-t border-[#E2E8F0] pt-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={addSection}
          className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-3.5 text-xs font-semibold text-[#0F172A] hover:border-[#1E5641] hover:bg-white whitespace-nowrap shrink-0 sm:h-9 sm:w-auto"
        >
          <Plus className="h-3.5 w-3.5 text-[#1E5641]" />
          <span>Add Section</span>
        </button>

        <button
          type="button"
          onClick={handleExportDocsScript}
          className="inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-lg bg-[#1E5641] px-4 text-xs font-semibold text-white hover:bg-[#164232] whitespace-nowrap shrink-0 sm:h-9 sm:w-auto"
        >
          <Code2 className="h-3.5 w-3.5" />
          <span>Google Docs Script (.gs)</span>
        </button>
      </div>
    </section>
  );
};

// ============================================================================
// LESSON PLAN TIMELINE EDITOR
// ============================================================================

interface LessonPlanEditorPanelProps extends EditorExportCallbacks {
  plan: LessonPlanDraft;
  onChange: (next: LessonPlanDraft) => void;
  onClear: () => void;
}

export const LessonPlanEditorPanel: React.FC<LessonPlanEditorPanelProps> = ({
  plan,
  onChange,
  onClear,
  onOpenScript,
  onToast,
}) => {
  const totalMinutes = plan.phases.reduce((sum, p) => sum + (Number(p.minutes) || 0), 0);

  const updatePhase = (id: string, updater: (p: LessonPhase) => LessonPhase) => {
    const nextPhases = plan.phases.map((p) => (p.id === id ? updater(p) : p));
    const nextTotal = nextPhases.reduce((sum, p) => sum + (Number(p.minutes) || 0), 0);
    onChange({
      ...plan,
      phases: nextPhases,
      durationMinutes: nextTotal || plan.durationMinutes,
    });
  };

  const addPhase = () => {
    const nextPhases: LessonPhase[] = [
      ...plan.phases,
      {
        id: `phase_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        name: 'New Activity Phase',
        minutes: 10,
        teacherActions: '',
        studentActions: '',
      },
    ];
    onChange({
      ...plan,
      phases: nextPhases,
      durationMinutes: nextPhases.reduce((s, p) => s + (Number(p.minutes) || 0), 0),
    });
  };

  const handleExportDocsScript = () => {
    if (plan.phases.length === 0) {
      onToast('error', 'Add at least one lesson phase before exporting.');
      return;
    }
    const code = generateLessonAppsScript(plan);
    onOpenScript({
      title: plan.title || 'Google Docs Lesson Plan Script',
      category: 'lesson',
      summary: `${plan.phases.length} timed phases (${totalMinutes} min total) · Creates a formatted Lesson Plan table in Google Docs.`,
      code,
    });
  };

  const handleDownloadPrintable = () => {
    const html = buildPrintableLessonHtml({
      ...plan,
      durationMinutes: totalMinutes || plan.durationMinutes,
    });
    downloadHtmlFile(html, `${plan.title || 'lesson_plan'}`);
    onToast(
      'success',
      'Printable lesson plan downloaded',
      'Open the HTML file and press Print → Save as PDF or print for your binder.'
    );
  };

  return (
    <section className="rounded-xl border border-[#E2E8F0] bg-white p-4 sm:p-6">
      <div className="flex flex-col gap-4 border-b border-[#E2E8F0] pb-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0 flex-1 space-y-1.5">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-[#1E5641]">
            Step 4 · Review, Edit &amp; Export Lesson Plan
          </p>
          <input
            type="text"
            value={plan.title}
            onChange={(e) => onChange({ ...plan, title: e.target.value })}
            placeholder="Lesson Title"
            className="w-full text-lg font-bold tracking-tight text-[#0F172A] focus:outline-none sm:text-xl"
          />
          <input
            type="text"
            value={plan.courseUnit}
            onChange={(e) => onChange({ ...plan, courseUnit: e.target.value })}
            placeholder="Course & Unit"
            className="w-full text-sm text-[#475569] focus:outline-none"
          />
        </div>

        <div className="flex w-full flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center lg:w-auto lg:shrink-0">
          <button
            type="button"
            onClick={handleDownloadPrintable}
            className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3.5 text-xs font-semibold text-[#0F172A] hover:bg-[#F8FAFC] whitespace-nowrap shrink-0 sm:h-9 sm:w-auto"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Printable Plan (.html)</span>
          </button>
          <button
            type="button"
            onClick={handleExportDocsScript}
            className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-lg bg-[#1E5641] px-3.5 text-xs font-semibold text-white hover:bg-[#164232] whitespace-nowrap shrink-0 sm:h-9 sm:w-auto"
          >
            <Code2 className="h-3.5 w-3.5" />
            <span>Google Docs Script (.gs)</span>
          </button>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between text-xs text-[#64748B]">
        <span className="font-mono font-medium text-[#0F172A] tabular-nums">
          {plan.phases.length} Phases · {totalMinutes} min total
        </span>
        <button
          type="button"
          onClick={onClear}
          className="font-medium text-[#64748B] hover:text-[#DC2626]"
        >
          Clear Draft
        </button>
      </div>

      {/* Objectives & Materials */}
      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#475569]">
            Learning Objectives (one per line)
          </label>
          <textarea
            value={plan.objectives.join('\n')}
            onChange={(e) =>
              onChange({ ...plan, objectives: e.target.value.split('\n') })
            }
            rows={4}
            className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] p-3 text-xs leading-relaxed text-[#0F172A] focus:border-[#1E5641] focus:bg-white focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#475569]">
            Materials &amp; Prep (one per line)
          </label>
          <textarea
            value={plan.materials.join('\n')}
            onChange={(e) =>
              onChange({ ...plan, materials: e.target.value.split('\n') })
            }
            rows={4}
            className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] p-3 text-xs leading-relaxed text-[#0F172A] focus:border-[#1E5641] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {/* Lesson Phases */}
      <div className="mt-5 space-y-3">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-[#475569]">
          Lesson Sequence &amp; Pacing
        </p>
        {plan.phases.map((phase, idx) => (
          <div
            key={phase.id}
            className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex min-w-0 flex-1 items-center gap-2.5">
                <span className="font-mono text-xs font-semibold text-[#1E5641] tabular-nums">
                  {String(idx + 1).padStart(2, '0')}.
                </span>
                <input
                  type="text"
                  value={phase.name}
                  onChange={(e) =>
                    updatePhase(phase.id, (prev) => ({ ...prev, name: e.target.value }))
                  }
                  placeholder="Phase name"
                  className="h-8 flex-1 rounded-md border border-[#CBD5E1] bg-white px-2.5 text-sm font-semibold text-[#0F172A] focus:border-[#1E5641] focus:outline-none"
                />
              </div>
              <div className="flex items-center gap-2">
                <label className="inline-flex items-center gap-1.5 text-xs text-[#475569]">
                  <input
                    type="number"
                    min={1}
                    max={180}
                    value={phase.minutes}
                    onChange={(e) =>
                      updatePhase(phase.id, (prev) => ({
                        ...prev,
                        minutes: Math.max(1, Number(e.target.value) || 5),
                      }))
                    }
                    className="h-8 w-16 rounded-md border border-[#CBD5E1] bg-white px-2 font-mono text-xs text-[#0F172A] tabular-nums focus:border-[#1E5641] focus:outline-none"
                  />
                  <span>min</span>
                </label>
                <button
                  type="button"
                  onClick={() => {
                    const nextPhases = plan.phases.filter((p) => p.id !== phase.id);
                    onChange({
                      ...plan,
                      phases: nextPhases,
                      durationMinutes: nextPhases.reduce((s, p) => s + (Number(p.minutes) || 0), 0),
                    });
                  }}
                  aria-label="Delete phase"
                  className="flex h-8 w-8 items-center justify-center rounded-md text-[#64748B] hover:bg-[#FEF2F2] hover:text-[#DC2626]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
              <div>
                <label className="block text-[11px] font-medium text-[#64748B]">
                  Teacher Actions
                </label>
                <textarea
                  value={phase.teacherActions}
                  onChange={(e) =>
                    updatePhase(phase.id, (prev) => ({
                      ...prev,
                      teacherActions: e.target.value,
                    }))
                  }
                  rows={2}
                  className="mt-1 w-full rounded-md border border-[#CBD5E1] bg-white p-2.5 text-xs leading-relaxed text-[#0F172A] focus:border-[#1E5641] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#64748B]">
                  Student Actions
                </label>
                <textarea
                  value={phase.studentActions}
                  onChange={(e) =>
                    updatePhase(phase.id, (prev) => ({
                      ...prev,
                      studentActions: e.target.value,
                    }))
                  }
                  rows={2}
                  className="mt-1 w-full rounded-md border border-[#CBD5E1] bg-white p-2.5 text-xs leading-relaxed text-[#0F172A] focus:border-[#1E5641] focus:outline-none"
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Assessment & Differentiation */}
      <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#475569]">
            Formative Assessment / Exit Check
          </label>
          <textarea
            value={plan.assessment}
            onChange={(e) => onChange({ ...plan, assessment: e.target.value })}
            rows={3}
            className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] p-3 text-xs leading-relaxed text-[#0F172A] focus:border-[#1E5641] focus:bg-white focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#475569]">
            Differentiation &amp; ELL Support
          </label>
          <textarea
            value={plan.differentiation}
            onChange={(e) => onChange({ ...plan, differentiation: e.target.value })}
            rows={3}
            className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] p-3 text-xs leading-relaxed text-[#0F172A] focus:border-[#1E5641] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      <div className="mt-5 flex flex-col gap-2.5 border-t border-[#E2E8F0] pt-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={addPhase}
          className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-3.5 text-xs font-semibold text-[#0F172A] hover:border-[#1E5641] hover:bg-white whitespace-nowrap shrink-0 sm:h-9 sm:w-auto"
        >
          <Plus className="h-3.5 w-3.5 text-[#1E5641]" />
          <span>Add Phase</span>
        </button>

        <button
          type="button"
          onClick={handleExportDocsScript}
          className="inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-lg bg-[#1E5641] px-4 text-xs font-semibold text-white hover:bg-[#164232] whitespace-nowrap shrink-0 sm:h-9 sm:w-auto"
        >
          <Code2 className="h-3.5 w-3.5" />
          <span>Google Docs Script (.gs)</span>
        </button>
      </div>
    </section>
  );
};
