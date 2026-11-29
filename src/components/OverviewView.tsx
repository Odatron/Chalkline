import React, { useState } from 'react';
import {
  ArrowRight,
  FileQuestion,
  Presentation,
  FolderTree,
  GraduationCap,
  Code2,
  ShieldCheck,
  RotateCcw,
} from 'lucide-react';
import { FileDropzone } from './FileDropzone';
import type {
  ActiveSection,
  CreatedQuizLink,
  CreatedSlidesLink,
  DriveUndoRun,
  GeneratedScript,
  ParsedDocument,
} from '../types';

interface OverviewViewProps {
  isConnected: boolean;
  onNavigate: (section: ActiveSection) => void;
  onRouteDocument: (
    doc: ParsedDocument,
    target: 'quiz' | 'slides' | 'classroom'
  ) => void;
  lastUploadedDoc: ParsedDocument | null;
  undoRuns: DriveUndoRun[];
  scripts: GeneratedScript[];
  createdQuizzes: CreatedQuizLink[];
  createdSlides: CreatedSlidesLink[];
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  isConnected,
  onNavigate,
  onRouteDocument,
  lastUploadedDoc,
  undoRuns,
  scripts,
  createdQuizzes,
  createdSlides,
}) => {
  const [targetPreference, setTargetPreference] = useState<
    'auto' | 'quiz' | 'slides' | 'classroom'
  >('auto');

  const activeUndoRuns = undoRuns.filter((r) => r.status === 'applied');
  const totalMovedFiles = undoRuns.reduce((acc, r) => acc + r.moves.length, 0);

  const handleUniversalUpload = (doc: ParsedDocument) => {
    const chosenTarget =
      targetPreference === 'auto' ? doc.suggestedWorkflow : targetPreference;
    onRouteDocument(doc, chosenTarget);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-10">
      {/* Studio Lead Section */}
      <section className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
        <div className="flex flex-col justify-between lg:col-span-5">
          <div>
            <p className="text-xs font-medium text-[#5A6570]">
              Teacher Prep Studio · Zero Student Data Collection
            </p>
            <h1 className="mt-2 font-editorial text-3xl font-semibold tracking-tight text-[#1C242B] sm:text-4xl">
              Automate weekly prep without risking a single file.
            </h1>
            <p className="mt-4 text-[15px] leading-relaxed text-[#5A6570]">
              Insert any PDF, photo, Word doc, or lesson notes to generate draft Quizzes,
              Google Slides, or Classroom units for your review. When you&apos;re happy with a
              draft, approve it to build out automatically with Google Apps Script or direct
              Google Workspace sync.
            </p>
          </div>

          <div className="mt-6 border-t border-[#E4DDD0] pt-5">
            <div className="flex items-start gap-3 text-xs leading-relaxed text-[#5A6570]">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#2D6A54]" />
              <p>
                <span className="font-semibold text-[#1C242B]">Privacy by design:</span>{' '}
                Chalkline never requests student rosters, quiz responses, or guardian records,
                and never calls Google Drive delete or trash actions.
              </p>
            </div>
          </div>
        </div>

        {/* Focal Anchor: Universal Upload -> AI Interpret -> Auto-Draft */}
        <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#E4DDD0] bg-white p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#1C242B]">
              What should AI create?
            </span>
            <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#F2EDE4] p-1">
              {(
                [
                  { id: 'auto', label: 'Auto-Detect' },
                  { id: 'quiz', label: 'Quiz' },
                  { id: 'slides', label: 'Slides' },
                  { id: 'classroom', label: 'Classroom' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setTargetPreference(opt.id)}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    targetPreference === opt.id
                      ? 'bg-white text-[#1C242B] shadow-xs'
                      : 'text-[#5A6570] hover:text-[#1C242B]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <FileDropzone
            onDocumentParsed={handleUniversalUpload}
            title="Upload anything — AI interprets and drafts it for your review"
            subtitle="Drop a PDF, photo, whiteboard scan, Word/PowerPoint/Excel file, voice memo, video, or notes. AI picks the best output and generates a draft to approve."
          />

          {lastUploadedDoc && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E4DDD0] pt-3.5 text-xs">
              <div className="min-w-0">
                <p className="truncate font-semibold text-[#1C242B]">
                  Last uploaded: {lastUploadedDoc.fileName}
                </p>
                <p className="truncate text-[#5A6570]">{lastUploadedDoc.summary}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onRouteDocument(lastUploadedDoc, 'quiz')}
                  className="font-semibold text-[#2D6A54] hover:underline whitespace-nowrap"
                >
                  Quiz
                </button>
                <span className="text-[#D7CFC1]" aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => onRouteDocument(lastUploadedDoc, 'slides')}
                  className="font-semibold text-[#2D6A54] hover:underline whitespace-nowrap"
                >
                  Slides
                </button>
                <span className="text-[#D7CFC1]" aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => onRouteDocument(lastUploadedDoc, 'classroom')}
                  className="font-semibold text-[#2D6A54] hover:underline whitespace-nowrap"
                >
                  Classroom
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Four Core Educator Workflows */}
      <section className="space-y-4">
        <div className="flex items-baseline justify-between border-b border-[#E4DDD0] pb-3">
          <h2 className="font-editorial text-xl font-semibold text-[#1C242B]">
            Workspace Tools
          </h2>
          <span className="text-xs text-[#5A6570]">
            {isConnected
              ? 'Google Workspace connected · Direct sync and .gs export enabled'
              : 'Works offline with .gs export · Sign in anytime for one-click sync'}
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
                Extract questions or generate auto-graded Google Quizzes from local files or
                Google Drive.
              </p>
            </div>
            <div className="mt-5 flex items-center justify-between border-t border-[#E4DDD0] pt-3 text-xs font-semibold text-[#2D6A54]">
              <span>Open Quiz Studio</span>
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
                Turn lesson plans or readings into themed Google Slides decks complete with
                speaker notes.
              </p>
            </div>
            <div className="mt-5 flex items-center justify-between border-t border-[#E4DDD0] pt-3 text-xs font-semibold text-[#2D6A54]">
              <span>Open Slides Studio</span>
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
                Sweep all loose Drive files into sensible folders with zero deletions and
                one-click undo.
              </p>
            </div>
            <div className="mt-5 flex items-center justify-between border-t border-[#E4DDD0] pt-3 text-xs font-semibold text-[#2D6A54]">
              <span>Sweep Loose Files</span>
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
                Turn a syllabus into a draft Google Classroom with ordered topics and
                materials.
              </p>
            </div>
            <div className="mt-5 flex items-center justify-between border-t border-[#E4DDD0] pt-3 text-xs font-semibold text-[#2D6A54]">
              <span>Build Classroom</span>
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
              <p className="text-sm font-medium text-[#1C242B]">No studio runs yet</p>
              <p className="mt-1 text-xs text-[#5A6570]">
                Drop a file above or open any tool to build your first quiz, slide deck,
                Drive sweep, or Classroom blueprint.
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
