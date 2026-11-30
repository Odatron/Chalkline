import React from 'react';
import {
  ArrowRight,
  FileQuestion,
  Presentation,
  FolderTree,
  GraduationCap,
  Code2,
  ShieldCheck,
  RotateCcw,
  FolderOpen,
  FileCheck2,
  Wand2,
} from 'lucide-react';
import type {
  ActiveSection,
  CreatedQuizLink,
  CreatedSlidesLink,
  DriveUndoRun,
  GeneratedScript,
} from '../types';

interface OverviewViewProps {
  isConnected: boolean;
  onNavigate: (section: ActiveSection) => void;
  draftBadges: Partial<Record<'quiz' | 'slides' | 'drive' | 'classroom', string | null>>;
  undoRuns: DriveUndoRun[];
  scripts: GeneratedScript[];
  createdQuizzes: CreatedQuizLink[];
  createdSlides: CreatedSlidesLink[];
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  isConnected,
  onNavigate,
  draftBadges,
  undoRuns,
  scripts,
  createdQuizzes,
  createdSlides,
}) => {
  const activeUndoRuns = undoRuns.filter((r) => r.status === 'applied');
  const totalMovedFiles = undoRuns.reduce((acc, r) => acc + r.moves.length, 0);

  return (
    <div className="mx-auto max-w-6xl space-y-10">
      {/* Studio Introduction */}
      <section className="rounded-xl border border-[#E4DDD0] bg-white p-7 sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <p className="text-xs font-medium text-[#5A6570]">
              Teacher Prep Studio · Zero Student Data Collection
            </p>
            <h1 className="mt-2 font-editorial text-3xl font-semibold tracking-tight text-[#1C242B] sm:text-4xl">
              How Chalkline Works
            </h1>
            <p className="mt-3 text-[15px] leading-relaxed text-[#5A6570]">
              Chalkline turns your everyday teaching files—uploaded from your computer or
              grabbed straight from Google Drive—into ready-to-review Google Quizzes,
              Google Slides decks, Classroom unit structures, and tidy Drive folders. Nothing
              is ever published or modified until you review and approve it.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('quiz')}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#2D6A54] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#235342] whitespace-nowrap shrink-0"
            >
              <span>Open Quiz Builder</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('slides')}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#D7CFC1] bg-[#FAF8F4] px-4 text-xs font-semibold text-[#1C242B] transition-colors hover:border-[#2D6A54] hover:bg-white whitespace-nowrap shrink-0"
            >
              <span>Open Slides Builder</span>
            </button>
          </div>
        </div>

        {/* Three-Step Walkthrough */}
        <div className="mt-7 grid grid-cols-1 gap-5 border-t border-[#E4DDD0] pt-7 md:grid-cols-3">
          <div className="rounded-lg border border-[#E4DDD0] bg-[#FAF8F4] p-5">
            <div className="flex items-center justify-between">
              <FolderOpen className="h-5 w-5 text-[#2D6A54]" />
              <span className="font-mono text-xs font-medium text-[#5A6570] tabular-nums">
                STEP 01
              </span>
            </div>
            <h2 className="mt-3.5 text-base font-semibold text-[#1C242B]">
              Upload or Grab From Drive
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[#5A6570]">
              Pick any builder below, then drop a local file (PDF, photo, Word, PowerPoint,
              Excel, audio, video, or notes) or pull files directly from your Google Drive.
            </p>
          </div>

          <div className="rounded-lg border border-[#E4DDD0] bg-[#FAF8F4] p-5">
            <div className="flex items-center justify-between">
              <Wand2 className="h-5 w-5 text-[#2D6A54]" />
              <span className="font-mono text-xs font-medium text-[#5A6570] tabular-nums">
                STEP 02
              </span>
            </div>
            <h2 className="mt-3.5 text-base font-semibold text-[#1C242B]">
              Review &amp; Refine the Draft
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[#5A6570]">
              AI reads your source material and generates an editable preview—questions and
              answer keys, themed slides with speaker notes, or course topics. Your drafts
              stay saved even when you switch tools.
            </p>
          </div>

          <div className="rounded-lg border border-[#E4DDD0] bg-[#FAF8F4] p-5">
            <div className="flex items-center justify-between">
              <FileCheck2 className="h-5 w-5 text-[#2D6A54]" />
              <span className="font-mono text-xs font-medium text-[#5A6570] tabular-nums">
                STEP 03
              </span>
            </div>
            <h2 className="mt-3.5 text-base font-semibold text-[#1C242B]">
              Approve &amp; Build in Google
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[#5A6570]">
              When you&apos;re happy with your draft, approve it to export a ready-to-run
              Google Apps Script (.gs) or sync directly into Google Forms, Slides, Drive,
              or Classroom.
            </p>
          </div>
        </div>

        {/* Privacy Guarantee Footer */}
        <div className="mt-6 flex flex-wrap items-start justify-between gap-4 border-t border-[#E4DDD0] pt-5 text-xs text-[#5A6570]">
          <div className="flex items-start gap-2.5 max-w-2xl leading-relaxed">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#2D6A54]" />
            <p>
              <span className="font-semibold text-[#1C242B]">Privacy &amp; safety by design:</span>{' '}
              Chalkline never requests student rosters, quiz responses, or student emails,
              never deletes or trashes Google Drive files, and keeps a one-click Undo Log for
              every Drive organization run.
            </p>
          </div>
          <span className="font-mono text-[11px] text-[#5A6570] whitespace-nowrap">
            {isConnected ? 'Google Workspace connected' : 'Offline .gs export ready'}
          </span>
        </div>
      </section>

      {/* Four Core Educator Workflows */}
      <section className="space-y-4">
        <div className="flex items-baseline justify-between border-b border-[#E4DDD0] pb-3">
          <h2 className="font-editorial text-xl font-semibold text-[#1C242B]">
            Choose a Workspace Tool
          </h2>
          <span className="text-xs text-[#5A6570]">
            All studios support local uploads, Google Drive files, and pasted notes
          </span>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <button
            type="button"
            onClick={() => onNavigate('quiz')}
            className="group flex flex-col justify-between rounded-xl border border-[#E4DDD0] bg-white p-5 text-left transition-colors hover:border-[#2D6A54]"
          >
            <div>
              <div className="flex items-center justify-between">
                <FileQuestion className="h-5 w-5 text-[#2D6A54]" />
                <span className="font-mono text-xs text-[#5A6570] tabular-nums">01</span>
              </div>
              <h3 className="mt-4 text-base font-semibold text-[#1C242B]">
                Quiz Builder
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#5A6570]">
                Extract existing questions or generate auto-graded Google Forms Quizzes from
                uploads or Google Drive files.
              </p>
            </div>
            <div className="mt-5 flex items-center justify-between border-t border-[#E4DDD0] pt-3 text-xs font-semibold text-[#2D6A54]">
              <span>
                {draftBadges.quiz ? `Resume Draft (${draftBadges.quiz})` : 'Open Quiz Studio'}
              </span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('slides')}
            className="group flex flex-col justify-between rounded-xl border border-[#E4DDD0] bg-white p-5 text-left transition-colors hover:border-[#2D6A54]"
          >
            <div>
              <div className="flex items-center justify-between">
                <Presentation className="h-5 w-5 text-[#2D6A54]" />
                <span className="font-mono text-xs text-[#5A6570] tabular-nums">02</span>
              </div>
              <h3 className="mt-4 text-base font-semibold text-[#1C242B]">
                Slides Builder
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#5A6570]">
                Turn lesson plans, readings, or Drive docs into themed Google Slides decks
                complete with speaker notes.
              </p>
            </div>
            <div className="mt-5 flex items-center justify-between border-t border-[#E4DDD0] pt-3 text-xs font-semibold text-[#2D6A54]">
              <span>
                {draftBadges.slides
                  ? `Resume Draft (${draftBadges.slides})`
                  : 'Open Slides Studio'}
              </span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('drive')}
            className="group flex flex-col justify-between rounded-xl border border-[#E4DDD0] bg-white p-5 text-left transition-colors hover:border-[#2D6A54]"
          >
            <div>
              <div className="flex items-center justify-between">
                <FolderTree className="h-5 w-5 text-[#2D6A54]" />
                <span className="font-mono text-xs text-[#5A6570] tabular-nums">03</span>
              </div>
              <h3 className="mt-4 text-base font-semibold text-[#1C242B]">
                Drive Organizer
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#5A6570]">
                Sweep loose files in Google Drive into clean, sensible folders with zero
                deletions and a full rollback Undo Log.
              </p>
            </div>
            <div className="mt-5 flex items-center justify-between border-t border-[#E4DDD0] pt-3 text-xs font-semibold text-[#2D6A54]">
              <span>
                {draftBadges.drive
                  ? `Resume Plan (${draftBadges.drive})`
                  : 'Sweep Loose Files'}
              </span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('classroom')}
            className="group flex flex-col justify-between rounded-xl border border-[#E4DDD0] bg-white p-5 text-left transition-colors hover:border-[#2D6A54]"
          >
            <div>
              <div className="flex items-center justify-between">
                <GraduationCap className="h-5 w-5 text-[#2D6A54]" />
                <span className="font-mono text-xs text-[#5A6570] tabular-nums">04</span>
              </div>
              <h3 className="mt-4 text-base font-semibold text-[#1C242B]">
                Classroom Builder
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#5A6570]">
                Turn a local or Drive syllabus into an unpublished draft Google Classroom with
                ordered topics and materials.
              </p>
            </div>
            <div className="mt-5 flex items-center justify-between border-t border-[#E4DDD0] pt-3 text-xs font-semibold text-[#2D6A54]">
              <span>
                {draftBadges.classroom
                  ? `Resume Draft (${draftBadges.classroom})`
                  : 'Build Classroom'}
              </span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </div>
          </button>
        </div>
      </section>

      {/* Real Local Session Activity Strip */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-[#E4DDD0] bg-white p-6 lg:col-span-7">
          <div className="flex items-center justify-between border-b border-[#E4DDD0] pb-3">
            <h2 className="font-editorial text-lg font-semibold text-[#1C242B]">
              Recent Workspace Activity
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('scripts')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2D6A54] hover:underline whitespace-nowrap shrink-0"
            >
              <Code2 className="h-3.5 w-3.5" />
              <span>View Script Library ({scripts.length})</span>
            </button>
          </div>

          {createdQuizzes.length === 0 &&
          createdSlides.length === 0 &&
          scripts.length === 0 &&
          undoRuns.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-sm font-medium text-[#1C242B]">No completed builds yet</p>
              <p className="mt-1 text-xs text-[#5A6570]">
                Open any tool above to generate your first quiz, slide deck, Drive sweep, or
                Classroom blueprint.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#E4DDD0]">
              {createdSlides.slice(0, 2).map((s) => (
                <div
                  key={s.presentationId}
                  className="flex items-center justify-between gap-4 py-3 text-sm"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-[#1C242B]">{s.title}</p>
                    <p className="text-xs text-[#5A6570]">
                      Google Slides created · {s.slideCount} slides ·{' '}
                      <span className="font-mono tabular-nums">
                        {new Date(s.createdAt).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </p>
                  </div>
                  <a
                    href={s.editUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-semibold text-[#2D6A54] hover:underline whitespace-nowrap shrink-0"
                  >
                    Open in Slides
                  </a>
                </div>
              ))}

              {createdQuizzes.slice(0, 2).map((q) => (
                <div
                  key={q.formId}
                  className="flex items-center justify-between gap-4 py-3 text-sm"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-[#1C242B]">{q.title}</p>
                    <p className="text-xs text-[#5A6570]">
                      Google Quiz created ·{' '}
                      <span className="font-mono tabular-nums">
                        {new Date(q.createdAt).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </p>
                  </div>
                  <a
                    href={q.editUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-semibold text-[#2D6A54] hover:underline whitespace-nowrap shrink-0"
                  >
                    Open in Forms
                  </a>
                </div>
              ))}

              {scripts.slice(0, 2).map((s) => (
                <div
                  key={s.id}
                  className="flex items-center justify-between gap-4 py-3 text-sm"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-[#1C242B]">{s.title}</p>
                    <p className="text-xs text-[#5A6570]">
                      Saved Apps Script (.gs) · {s.category} ·{' '}
                      <span className="font-mono tabular-nums">
                        {new Date(s.createdAt).toLocaleDateString()}
                      </span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('scripts')}
                    className="text-xs font-semibold text-[#2D6A54] hover:underline whitespace-nowrap shrink-0"
                  >
                    Inspect
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-[#E4DDD0] bg-white p-6 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between border-b border-[#E4DDD0] pb-3">
              <h2 className="font-editorial text-lg font-semibold text-[#1C242B]">
                Drive Undo Safeguard
              </h2>
              <RotateCcw className="h-4 w-4 text-[#2D6A54]" />
            </div>

            <div className="mt-4 grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-[#5A6570]">Active Reversible Runs</p>
                <p className="mt-1 font-mono text-2xl font-medium text-[#1C242B] tabular-nums">
                  {activeUndoRuns.length}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#5A6570]">Files Safely Organized</p>
                <p className="mt-1 font-mono text-2xl font-medium text-[#1C242B] tabular-nums">
                  {totalMovedFiles}
                </p>
              </div>
            </div>

            <p className="mt-4 text-xs leading-relaxed text-[#5A6570]">
              Every folder sweep records each file&apos;s exact original folder locally so
              you can revert an entire organization run in one click.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('drive')}
            className="mt-5 inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-[#D7CFC1] bg-[#FAF8F4] px-4 text-xs font-semibold text-[#1C242B] transition-colors hover:border-[#2D6A54] hover:bg-white"
          >
            <span>Open Drive Organizer &amp; Undo Log</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </section>
    </div>
  );
};
