import React, { useEffect, useRef, useState } from 'react';
import {
  Presentation,
  Plus,
  Trash2,
  Copy,
  ChevronUp,
  ChevronDown,
  Code2,
  Send,
  Sparkles,
  Loader2,
  CheckCircle2,
  ExternalLink,
  FolderOpen,
  FileText,
  AlertCircle,
  RefreshCw,
  GraduationCap,
} from 'lucide-react';
import { FileDropzone } from './FileDropzone';
import { StudioStepBar } from './StudioStepBar';
import { generateSlidesAppsScript } from '../lib/appsScriptGenerator';
import {
  createGoogleSlidesDeck,
  importDriveFileContent,
  listDriveSourceFiles,
  SLIDE_THEMES,
  type DriveSourceFilter,
} from '../lib/googleWorkspace';
import type {
  ConfirmActionConfig,
  CreatedSlidesLink,
  DriveSourceFile,
  ParsedDocument,
  SlideDeckDraft,
  SlideItem,
  SlideLayout,
  SlideThemeId,
} from '../types';

interface SlidesBuilderViewProps {
  accessToken: string | null;
  onRequestSignIn: () => void;
  incomingDoc: ParsedDocument | null;
  onConsumeIncomingDoc: () => void;
  onOpenScript: (payload: {
    title: string;
    category: 'slides';
    summary: string;
    code: string;
  }) => void;
  onRequestConfirm: (config: ConfirmActionConfig) => void;
  onSlidesCreated: (link: CreatedSlidesLink) => void;
  onSendSlidesToClassroom: (link: CreatedSlidesLink) => void;
  onToast: (
    type: 'success' | 'error' | 'info',
    title: string,
    detail?: string,
    linkUrl?: string,
    linkLabel?: string
  ) => void;
}

const LAYOUT_LABELS: Record<SlideLayout, string> = {
  title: 'Title Cover',
  section: 'Section Divider',
  bullets: 'Key Points',
  two_column: 'Two-Column Compare',
  question: 'Check for Understanding',
  summary: 'Summary & Exit Ticket',
};

function friendlyDriveType(mime: string): string {
  const m = mime.toLowerCase();
  if (m.includes('document')) return 'Google Doc';
  if (m.includes('presentation')) return 'Google Slides';
  if (m.includes('pdf')) return 'PDF';
  if (m.includes('wordprocessingml')) return 'Word (.docx)';
  if (m.startsWith('image/')) return 'Image';
  return 'Text';
}

export const SlidesBuilderView: React.FC<SlidesBuilderViewProps> = ({
  accessToken,
  onRequestSignIn,
  incomingDoc,
  onConsumeIncomingDoc,
  onOpenScript,
  onRequestConfirm,
  onSlidesCreated,
  onSendSlidesToClassroom,
  onToast,
}) => {
  const [sourceTab, setSourceTab] = useState<'upload' | 'paste' | 'gdrive'>('upload');
  const [sourceName, setSourceName] = useState('');
  const [sourceText, setSourceText] = useState('');

  // Generation parameters
  const [slideCount, setSlideCount] = useState(8);
  const [gradeLevel, setGradeLevel] = useState('High School (9–12)');
  const [theme, setTheme] = useState<SlideThemeId>('parchment_sage');
  const [includeCheck, setIncludeCheck] = useState(true);
  const [customInstructions, setCustomInstructions] = useState('');
  const [isDrafting, setIsDrafting] = useState(false);
  const [draftError, setDraftError] = useState<string | null>(null);

  // Google Drive picker state
  const [driveFiles, setDriveFiles] = useState<DriveSourceFile[]>([]);
  const [driveSearch, setDriveSearch] = useState('');
  const [driveFilter, setDriveFilter] = useState<DriveSourceFilter>('all');
  const [isLoadingDrive, setIsLoadingDrive] = useState(false);
  const [driveError, setDriveError] = useState<string | null>(null);
  const [importingId, setImportingId] = useState<string | null>(null);

  // Editable slide deck state
  const [deck, setDeck] = useState<SlideDeckDraft | null>(null);
  const [selectedSlideIdx, setSelectedSlideIdx] = useState(0);
  const [syncStep, setSyncStep] = useState<string | null>(null);
  const [createdLink, setCreatedLink] = useState<CreatedSlidesLink | null>(null);
  const [scriptApproved, setScriptApproved] = useState(false);
  const reviewSectionRef = useRef<HTMLDivElement | null>(null);

  const handleGenerateDeck = async (override?: { text?: string; name?: string }) => {
    const activeText = override?.text ?? sourceText;
    const activeName = override?.name ?? sourceName;

    setDraftError(null);
    if (activeText.trim().length < 20) {
      setDraftError('Upload a file, import from Drive, or paste lesson notes first.');
      return;
    }

    setIsDrafting(true);
    setScriptApproved(false);
    try {
      const res = await fetch('/api/slides/draft', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sourceText: activeText,
          sourceName: activeName || 'Lesson Notes',
          slideCount,
          gradeLevel,
          theme,
          includeCheckForUnderstanding: includeCheck,
          customInstructions,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not draft slide presentation.');
      }
      setDeck(data as SlideDeckDraft);
      setSelectedSlideIdx(0);
      setCreatedLink(null);
      onToast(
        'success',
        'Slide deck ready for review',
        `${(data as SlideDeckDraft).slides.length} slides with speaker notes prepared. Review below and approve to build.`
      );
      setTimeout(() => {
        reviewSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    } catch (err) {
      setDraftError(err instanceof Error ? err.message : 'Unable to generate slides.');
    } finally {
      setIsDrafting(false);
    }
  };

  useEffect(() => {
    if (incomingDoc) {
      setSourceName(incomingDoc.fileName);
      setSourceText(incomingDoc.extractedText);
      setSourceTab('paste');
      onConsumeIncomingDoc();
      void handleGenerateDeck({
        text: incomingDoc.extractedText,
        name: incomingDoc.fileName,
      });
    }
  }, [incomingDoc, onConsumeIncomingDoc]);

  const loadDriveFiles = async (q = driveSearch, f = driveFilter) => {
    if (!accessToken) return;
    setIsLoadingDrive(true);
    setDriveError(null);
    try {
      const files = await listDriveSourceFiles(accessToken, q, f);
      setDriveFiles(files);
    } catch (err) {
      setDriveError(
        err instanceof Error ? err.message : 'Unable to list files from Google Drive.'
      );
    } finally {
      setIsLoadingDrive(false);
    }
  };

  useEffect(() => {
    if (sourceTab === 'gdrive' && accessToken) {
      void loadDriveFiles(driveSearch, driveFilter);
    }
  }, [sourceTab, accessToken, driveFilter]);

  const handleImportDriveFile = async (file: DriveSourceFile) => {
    if (!accessToken) return;
    setImportingId(file.id);
    setDriveError(null);
    try {
      const result = await importDriveFileContent(accessToken, file);
      if (!result.text) {
        throw new Error(`No readable text found inside "${file.name}".`);
      }
      setSourceName(result.title);
      setSourceText(result.text);
      setSourceTab('paste');
      onToast(
        'info',
        `Imported "${result.title}"`,
        'Automatically drafting lesson slides for your review...'
      );
      void handleGenerateDeck({ text: result.text, name: result.title });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to read file from Drive.';
      setDriveError(msg);
      onToast('error', 'Could not import Drive file', msg);
    } finally {
      setImportingId(null);
    }
  };

  const handleCreateBlankDeck = () => {
    setDeck({
      title: sourceName ? sourceName.replace(/\.[^.]+$/, '') : 'New Lesson Deck',
      subtitle: 'Classroom Presentation',
      sourceName: sourceName || 'Manual Draft',
      theme,
      slides: [
        {
          id: `slide_${Date.now()}_0`,
          layout: 'title',
          heading: 'Lesson Title',
          subheading: 'Learning Objective & Essential Question',
          bullets: [],
          rightColumnTitle: '',
          rightColumnBullets: [],
          speakerNotes: 'Welcome students and introduce today’s learning target.',
        },
        {
          id: `slide_${Date.now()}_1`,
          layout: 'bullets',
          heading: 'Core Concepts',
          subheading: 'Part 1',
          bullets: [
            'Introduce the primary vocabulary term and real-world context',
            'Walk through a guided example step by step',
            'Highlight common misconceptions to watch for',
          ],
          rightColumnTitle: '',
          rightColumnBullets: [],
          speakerNotes: 'Pause after the second bullet to check student questions.',
        },
      ],
    });
    setSelectedSlideIdx(0);
    setCreatedLink(null);
  };

  const activeSlide: SlideItem | null =
    deck && deck.slides[selectedSlideIdx]
      ? deck.slides[selectedSlideIdx]
      : deck?.slides[0] || null;

  const updateActiveSlide = (patch: Partial<SlideItem>) => {
    if (!deck || !activeSlide) return;
    setDeck({
      ...deck,
      slides: deck.slides.map((s) =>
        s.id === activeSlide.id ? { ...s, ...patch } : s
      ),
    });
  };

  const handleAddSlide = (layout: SlideLayout = 'bullets') => {
    if (!deck) return;
    const newSlide: SlideItem = {
      id: `slide_${Date.now()}_${deck.slides.length}`,
      layout,
      heading: layout === 'question' ? 'Check for Understanding' : 'New Slide',
      subheading: layout === 'two_column' ? 'Column A' : '',
      bullets:
        layout === 'title' || layout === 'section'
          ? []
          : ['Add key teaching point here'],
      rightColumnTitle: layout === 'two_column' ? 'Column B' : '',
      rightColumnBullets:
        layout === 'two_column' ? ['Add comparison point here'] : [],
      speakerNotes: '',
    };
    const nextSlides = [...deck.slides, newSlide];
    setDeck({ ...deck, slides: nextSlides });
    setSelectedSlideIdx(nextSlides.length - 1);
  };

  const handleMoveSlide = (idx: number, delta: -1 | 1) => {
    if (!deck) return;
    const target = idx + delta;
    if (target < 0 || target >= deck.slides.length) return;
    const next = [...deck.slides];
    const [moved] = next.splice(idx, 1);
    next.splice(target, 0, moved);
    setDeck({ ...deck, slides: next });
    setSelectedSlideIdx(target);
  };

  const handleDuplicateSlide = (idx: number) => {
    if (!deck) return;
    const orig = deck.slides[idx];
    const copy: SlideItem = {
      ...orig,
      id: `slide_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      bullets: [...orig.bullets],
      rightColumnBullets: orig.rightColumnBullets ? [...orig.rightColumnBullets] : [],
    };
    const next = [...deck.slides];
    next.splice(idx + 1, 0, copy);
    setDeck({ ...deck, slides: next });
    setSelectedSlideIdx(idx + 1);
  };

  const handleDeleteSlide = (idx: number) => {
    if (!deck || deck.slides.length <= 1) return;
    const next = deck.slides.filter((_, i) => i !== idx);
    setDeck({ ...deck, slides: next });
    setSelectedSlideIdx(Math.max(0, Math.min(idx, next.length - 1)));
  };

  const handleExportScript = () => {
    if (!deck) return;
    setScriptApproved(true);
    const code = generateSlidesAppsScript(deck);
    onOpenScript({
      title: deck.title || 'Google Slides Lesson Script',
      category: 'slides',
      summary: `${deck.slides.length} themed slides (${SLIDE_THEMES[deck.theme].label}) with teacher speaker notes.`,
      code,
    });
  };

  const handleSyncToGoogleSlides = () => {
    if (!deck) return;
    if (!accessToken) {
      onRequestSignIn();
      return;
    }

    onRequestConfirm({
      title: 'Create Presentation in Google Slides?',
      description: `This will create a new Google Slides deck titled "${deck.title || 'Untitled Lesson Presentation'}" in your Google Drive.`,
      details: [
        `${deck.slides.length} formatted slides using the "${SLIDE_THEMES[deck.theme].label}" theme`,
        'Includes all headings, bullet points, two-column comparisons, and teacher speaker notes',
        'Existing Drive files and presentations remain untouched',
      ],
      safetyNote:
        'Privacy guarantee: Only creates your teacher lesson deck; collects zero student information.',
      confirmLabel: 'Create Google Slides',
      onConfirm: async () => {
        try {
          const result = await createGoogleSlidesDeck(
            accessToken,
            deck,
            (step) => setSyncStep(step)
          );
          setSyncStep(null);
          const linkRecord: CreatedSlidesLink = {
            presentationId: result.presentationId,
            title: deck.title || 'Untitled Lesson Presentation',
            editUrl: result.editUrl,
            slideCount: result.slideCount,
            createdAt: new Date().toISOString(),
          };
          setCreatedLink(linkRecord);
          onSlidesCreated(linkRecord);
          onToast(
            'success',
            'Google Slides presentation created',
            `"${linkRecord.title}" (${linkRecord.slideCount} slides) is ready in Google Slides.`,
            linkRecord.editUrl,
            'Open in Google Slides'
          );
        } catch (err) {
          setSyncStep(null);
          onToast(
            'error',
            'Could not create Google Slides',
            err instanceof Error ? err.message : 'Google Slides API error.'
          );
          throw err;
        }
      },
    });
  };

  const activePalette = SLIDE_THEMES[deck?.theme || theme];

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E4DDD0] pb-5">
        <div>
          <p className="text-xs font-medium text-[#5A6570]">
            Google Slides Lesson Studio · Direct Sync or Apps Script (.gs)
          </p>
          <h1 className="mt-1 font-editorial text-3xl font-semibold text-[#1C242B]">
            Google Slides Builder
          </h1>
        </div>
        <div className="flex items-center gap-2.5">
          {!deck && (
            <button
              type="button"
              onClick={handleCreateBlankDeck}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#D7CFC1] bg-white px-4 text-xs font-semibold text-[#1C242B] hover:bg-[#F2EDE4] whitespace-nowrap shrink-0"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Start Blank Deck</span>
            </button>
          )}
          {deck && (
            <>
              <button
                type="button"
                onClick={handleExportScript}
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#2D6A54] px-4 text-xs font-semibold text-white hover:bg-[#235342] whitespace-nowrap shrink-0"
              >
                <Code2 className="h-4 w-4" />
                <span>Approve &amp; Build via Google Script (.gs)</span>
              </button>
              <button
                type="button"
                onClick={handleSyncToGoogleSlides}
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#D7CFC1] bg-white px-4 text-xs font-semibold text-[#1C242B] hover:bg-[#F2EDE4] whitespace-nowrap shrink-0"
              >
                <Send className="h-3.5 w-3.5 text-[#2D6A54]" />
                <span>
                  {accessToken ? 'Build Directly in Slides' : 'Sign in to Sync Slides'}
                </span>
              </button>
            </>
          )}
        </div>
      </div>

      <StudioStepBar
        currentStep={createdLink || scriptApproved ? 3 : deck ? 2 : 1}
        labels={['Insert File or Notes', 'Review & Edit Slides', 'Approve & Build']}
      />

      {syncStep && (
        <div className="flex items-center gap-3 rounded-xl border border-[#C6DFD1] bg-[#EBF3EF] px-5 py-3.5 text-xs font-semibold text-[#235342]">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span>{syncStep}</span>
        </div>
      )}

      {createdLink && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#C6DFD1] bg-[#EBF3EF] px-5 py-4">
          <div>
            <p className="text-xs font-semibold text-[#235342]">
              Google Slides Ready · {createdLink.slideCount} slides with speaker notes
            </p>
            <p className="mt-0.5 text-sm font-semibold text-[#1C242B]">
              {createdLink.title}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href={createdLink.editUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#2D6A54] px-3.5 text-xs font-semibold text-white hover:bg-[#235342] whitespace-nowrap shrink-0"
            >
              <span>Open in Google Slides</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <button
              type="button"
              onClick={() => onSendSlidesToClassroom(createdLink)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#BDD6C8] bg-white px-3.5 text-xs font-semibold text-[#235342] hover:bg-[#FAF8F4] whitespace-nowrap shrink-0"
            >
              <GraduationCap className="h-3.5 w-3.5" />
              <span>Attach in Classroom Builder</span>
            </button>
          </div>
        </div>
      )}

      {/* Step 1 & 2: Source Intake + Deck Configuration */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-[#E4DDD0] bg-white p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4DDD0] pb-4">
            <h2 className="font-editorial text-lg font-semibold text-[#1C242B]">
              1. Lesson Source Content
            </h2>

            <div className="flex items-center gap-1 rounded-lg bg-[#F2EDE4] p-1">
              <button
                type="button"
                onClick={() => setSourceTab('upload')}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  sourceTab === 'upload'
                    ? 'bg-white text-[#1C242B] shadow-xs'
                    : 'text-[#5A6570] hover:text-[#1C242B]'
                }`}
              >
                Upload File
              </button>
              <button
                type="button"
                onClick={() => setSourceTab('paste')}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  sourceTab === 'paste'
                    ? 'bg-white text-[#1C242B] shadow-xs'
                    : 'text-[#5A6570] hover:text-[#1C242B]'
                }`}
              >
                Notes / Preview
              </button>
              <button
                type="button"
                onClick={() => setSourceTab('gdrive')}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  sourceTab === 'gdrive'
                    ? 'bg-white text-[#1C242B] shadow-xs'
                    : 'text-[#5A6570] hover:text-[#1C242B]'
                }`}
              >
                Google Drive
              </button>
            </div>
          </div>

          <div className="mt-5">
            {sourceTab === 'upload' && (
              <FileDropzone
                compact
                title="Drop a PDF, image, Word doc, or lesson notes to auto-draft"
                subtitle="Supports PDF, images (PNG/JPG/WEBP), DOCX, TXT, Markdown, CSV, RTF, and HTML. Slides generate automatically."
                onDocumentParsed={(doc) => {
                  setSourceName(doc.fileName);
                  setSourceText(doc.extractedText);
                  setSourceTab('paste');
                  onToast(
                    'info',
                    `Loaded ${doc.fileName}`,
                    'Automatically drafting lesson slides for your review...'
                  );
                  void handleGenerateDeck({
                    text: doc.extractedText,
                    name: doc.fileName,
                  });
                }}
              />
            )}

            {sourceTab === 'paste' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <input
                    type="text"
                    value={sourceName}
                    onChange={(e) => setSourceName(e.target.value)}
                    placeholder="Lesson title (e.g., Unit 3: Causes of the Industrial Revolution)"
                    className="h-9 flex-1 rounded-lg border border-[#D7CFC1] bg-[#FAF8F4] px-3 text-sm text-[#1C242B] placeholder:text-[#8A949E] focus:border-[#2D6A54] focus:bg-white focus:outline-none"
                  />
                  {sourceText && (
                    <span className="font-mono text-xs text-[#5A6570] tabular-nums whitespace-nowrap shrink-0">
                      {sourceText.split(/\s+/).filter(Boolean).length} words
                    </span>
                  )}
                </div>
                <textarea
                  value={sourceText}
                  onChange={(e) => setSourceText(e.target.value)}
                  rows={8}
                  placeholder="Paste a lesson plan, chapter summary, reading passage, or outline to convert into a structured Google Slides deck with speaker notes..."
                  className="w-full rounded-lg border border-[#D7CFC1] bg-[#FAF8F4] p-3.5 text-sm leading-relaxed text-[#1C242B] placeholder:text-[#8A949E] focus:border-[#2D6A54] focus:bg-white focus:outline-none"
                />
              </div>
            )}

            {sourceTab === 'gdrive' && (
              <div className="space-y-3.5">
                {!accessToken ? (
                  <div className="rounded-lg border border-[#E4DDD0] bg-[#FAF8F4] p-6 text-center">
                    <FolderOpen className="mx-auto h-6 w-6 text-[#2D6A54]" />
                    <p className="mt-2 text-sm font-semibold text-[#1C242B]">
                      Connect Google Drive to import lesson files
                    </p>
                    <p className="mt-1 text-xs text-[#5A6570]">
                      Pull Google Docs, PDFs, Word files, or existing Slides straight from Drive.
                    </p>
                    <button
                      type="button"
                      onClick={onRequestSignIn}
                      className="mt-4 inline-flex h-9 items-center rounded-lg bg-[#2D6A54] px-4 text-xs font-semibold text-white hover:bg-[#235342]"
                    >
                      Sign in with Google
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="text"
                        value={driveSearch}
                        onChange={(e) => setDriveSearch(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') void loadDriveFiles(driveSearch, driveFilter);
                        }}
                        placeholder="Search Docs, PDFs, Word docs, or Slides..."
                        className="h-9 min-w-[180px] flex-1 rounded-lg border border-[#D7CFC1] bg-[#FAF8F4] px-3 text-sm text-[#1C242B] focus:border-[#2D6A54] focus:bg-white focus:outline-none"
                      />
                      <select
                        value={driveFilter}
                        onChange={(e) => setDriveFilter(e.target.value as DriveSourceFilter)}
                        className="h-9 rounded-lg border border-[#D7CFC1] bg-white px-2.5 text-xs font-semibold text-[#1C242B] focus:border-[#2D6A54] focus:outline-none"
                      >
                        <option value="all">All Formats</option>
                        <option value="docs">Google Docs</option>
                        <option value="pdf_docx">PDF &amp; Word</option>
                        <option value="slides">Google Slides</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => void loadDriveFiles(driveSearch, driveFilter)}
                        disabled={isLoadingDrive}
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#D7CFC1] bg-white px-3 text-xs font-semibold text-[#1C242B] hover:bg-[#F2EDE4] whitespace-nowrap shrink-0"
                      >
                        <RefreshCw className={`h-3.5 w-3.5 ${isLoadingDrive ? 'animate-spin' : ''}`} />
                        <span>Fetch</span>
                      </button>
                    </div>

                    {driveError && (
                      <div
                        role="alert"
                        className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#EBCBCB] bg-[#FDF5F5] px-3.5 py-2.5 text-xs text-[#992626]"
                      >
                        <span className="flex items-center gap-2">
                          <AlertCircle className="h-4 w-4 shrink-0" />
                          <span>{driveError}</span>
                        </span>
                        <button
                          type="button"
                          onClick={onRequestSignIn}
                          className="font-semibold underline hover:text-[#7A1C1C]"
                        >
                          Reconnect Google
                        </button>
                      </div>
                    )}

                    {isLoadingDrive ? (
                      <div className="space-y-2 py-2">
                        {[1, 2, 3].map((n) => (
                          <div key={n} className="h-11 animate-pulse rounded-lg bg-[#F2EDE4]" />
                        ))}
                      </div>
                    ) : driveFiles.length === 0 ? (
                      <p className="py-6 text-center text-xs text-[#5A6570]">
                        No matching files found in Drive. Try clearing the search filter or
                        dropping a file in the Upload tab.
                      </p>
                    ) : (
                      <div className="max-h-56 divide-y divide-[#E4DDD0] overflow-y-auto rounded-lg border border-[#E4DDD0]">
                        {driveFiles.map((file) => (
                          <div
                            key={file.id}
                            className="flex items-center justify-between gap-3 px-3.5 py-2.5 hover:bg-[#FAF8F4]"
                          >
                            <div className="flex min-w-0 items-center gap-2.5">
                              <FileText className="h-4 w-4 shrink-0 text-[#2D6A54]" />
                              <div className="min-w-0">
                                <p className="truncate text-sm font-medium text-[#1C242B]">
                                  {file.name}
                                </p>
                                <p className="text-[11px] text-[#5A6570]">
                                  {friendlyDriveType(file.mimeType)}
                                  {file.modifiedTime
                                    ? ` · Updated ${new Date(file.modifiedTime).toLocaleDateString()}`
                                    : ''}
                                </p>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => void handleImportDriveFile(file)}
                              disabled={importingId === file.id}
                              className="h-8 rounded-md border border-[#D7CFC1] bg-white px-3 text-xs font-semibold text-[#2D6A54] hover:border-[#2D6A54] hover:bg-[#EBF3EF] disabled:opacity-50 whitespace-nowrap shrink-0"
                            >
                              {importingId === file.id ? 'Reading...' : 'Import'}
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Deck Configuration */}
        <div className="flex flex-col justify-between rounded-xl border border-[#E4DDD0] bg-white p-6 lg:col-span-5">
          <div className="space-y-4">
            <div className="border-b border-[#E4DDD0] pb-4">
              <h2 className="font-editorial text-lg font-semibold text-[#1C242B]">
                2. Deck Structure &amp; Theme
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="slides-count"
                  className="block text-xs font-semibold text-[#1C242B]"
                >
                  Target Slides
                </label>
                <input
                  id="slides-count"
                  type="number"
                  min={4}
                  max={20}
                  value={slideCount}
                  onChange={(e) => setSlideCount(Number(e.target.value) || 8)}
                  className="mt-1.5 h-9 w-full rounded-lg border border-[#D7CFC1] bg-[#FAF8F4] px-3 font-mono text-sm text-[#1C242B] tabular-nums focus:border-[#2D6A54] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="slides-grade"
                  className="block text-xs font-semibold text-[#1C242B]"
                >
                  Audience Level
                </label>
                <select
                  id="slides-grade"
                  value={gradeLevel}
                  onChange={(e) => setGradeLevel(e.target.value)}
                  className="mt-1.5 h-9 w-full rounded-lg border border-[#D7CFC1] bg-[#FAF8F4] px-2.5 text-sm text-[#1C242B] focus:border-[#2D6A54] focus:bg-white focus:outline-none"
                >
                  <option value="Elementary (K–5)">Elementary (K–5)</option>
                  <option value="Middle School (6–8)">Middle School (6–8)</option>
                  <option value="High School (9–12)">High School (9–12)</option>
                  <option value="AP / College">AP / College</option>
                </select>
              </div>
            </div>

            <div>
              <span className="block text-xs font-semibold text-[#1C242B]">
                Slide Visual Theme
              </span>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {(Object.keys(SLIDE_THEMES) as SlideThemeId[]).map((tid) => {
                  const t = SLIDE_THEMES[tid];
                  const active = (deck?.theme || theme) === tid;
                  return (
                    <button
                      key={tid}
                      type="button"
                      onClick={() => {
                        setTheme(tid);
                        if (deck) setDeck({ ...deck, theme: tid });
                      }}
                      className={`flex items-center gap-2.5 rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors ${
                        active
                          ? 'border-[#2D6A54] bg-[#EBF3EF] text-[#235342]'
                          : 'border-[#E4DDD0] bg-[#FAF8F4] text-[#1C242B] hover:border-[#CFC6B6]'
                      }`}
                    >
                      <span
                        className="flex h-5 w-5 shrink-0 overflow-hidden rounded border border-black/15"
                        aria-hidden="true"
                      >
                        <span className="w-1/2" style={{ backgroundColor: t.titleBgHex }} />
                        <span className="w-1/2" style={{ backgroundColor: t.bgHex }} />
                      </span>
                      <span className="truncate">{t.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <label className="flex cursor-pointer items-center gap-2 text-xs text-[#1C242B]">
              <input
                type="checkbox"
                checked={includeCheck}
                onChange={(e) => setIncludeCheck(e.target.checked)}
                className="h-3.5 w-3.5 rounded accent-[#2D6A54]"
              />
              <span>Include Check-for-Understanding &amp; Exit Ticket slides</span>
            </label>

            <div>
              <label
                htmlFor="slides-notes"
                className="block text-xs font-semibold text-[#1C242B]"
              >
                Optional Pacing Notes
              </label>
              <input
                id="slides-notes"
                type="text"
                value={customInstructions}
                onChange={(e) => setCustomInstructions(e.target.value)}
                placeholder="e.g., Include a Think-Pair-Share prompt and vocabulary comparison"
                className="mt-1.5 h-9 w-full rounded-lg border border-[#D7CFC1] bg-[#FAF8F4] px-3 text-sm text-[#1C242B] placeholder:text-[#8A949E] focus:border-[#2D6A54] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-6 space-y-3 border-t border-[#E4DDD0] pt-4">
            {draftError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-[#EBCBCB] bg-[#FDF5F5] px-3 py-2.5 text-xs text-[#992626]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{draftError}</span>
              </div>
            )}

            <button
              type="button"
              onClick={() => void handleGenerateDeck()}
              disabled={isDrafting}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#2D6A54] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#235342] disabled:opacity-60"
            >
              {isDrafting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              <span>{isDrafting ? 'Drafting Lesson Deck...' : 'Generate Slide Deck'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Auto-Drafting Banner */}
      <div ref={reviewSectionRef} />
      {isDrafting && (
        <div className="flex items-center gap-3 rounded-xl border border-[#C6DFD1] bg-[#EBF3EF] px-5 py-4 text-sm text-[#235342]">
          <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
          <div>
            <p className="font-semibold">
              Drafting lesson slides from {sourceName || 'your content'} for review...
            </p>
            <p className="text-xs text-[#235342]/80">
              You can edit every slide, bullet point, and speaker note before approving the Google Script.
            </p>
          </div>
        </div>
      )}

      {/* Step 2 & 3: Interactive Slide Studio Review & Approval */}
      {deck && activeSlide && (
        <section className="space-y-5">
          {/* Teacher Approval Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#C6DFD1] bg-[#EBF3EF] px-5 py-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#2D6A54]" />
              <div>
                <p className="text-sm font-semibold text-[#1C242B]">
                  Review Your Generated Slide Deck
                </p>
                <p className="mt-0.5 text-xs text-[#235342]">
                  Click any slide to refine headings, bullets, or speaker notes. When you&apos;re happy with it, approve to build via Google Apps Script or directly in Google Slides.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => void handleGenerateDeck()}
                disabled={isDrafting}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#BDD6C8] bg-white px-3 text-xs font-semibold text-[#1C242B] transition-colors hover:bg-[#FAF8F4] disabled:opacity-50 whitespace-nowrap shrink-0"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${isDrafting ? 'animate-spin' : ''}`} />
                <span>Regenerate</span>
              </button>
              <button
                type="button"
                onClick={handleExportScript}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#2D6A54] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#235342] whitespace-nowrap shrink-0"
              >
                <Code2 className="h-3.5 w-3.5" />
                <span>Approve &amp; Build with Google Script (.gs)</span>
              </button>
              <button
                type="button"
                onClick={handleSyncToGoogleSlides}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#BDD6C8] bg-white px-3.5 text-xs font-semibold text-[#235342] transition-colors hover:bg-[#FAF8F4] whitespace-nowrap shrink-0"
              >
                <Send className="h-3.5 w-3.5" />
                <span>{accessToken ? 'Build in Google Slides' : 'Sync to Google Slides'}</span>
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-[#E4DDD0] bg-white p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E4DDD0] pb-4">
            <div className="min-w-0 flex-1">
              <input
                type="text"
                value={deck.title}
                onChange={(e) => setDeck({ ...deck, title: e.target.value })}
                className="w-full font-editorial text-2xl font-semibold text-[#1C242B] focus:outline-none"
              />
              <p className="mt-0.5 text-xs text-[#5A6570]">
                <span className="font-mono tabular-nums">{deck.slides.length} slides</span> ·{' '}
                {SLIDE_THEMES[deck.theme].label} · Live speaker notes included
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleAddSlide('bullets')}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#D7CFC1] bg-[#FAF8F4] px-3 text-xs font-semibold text-[#1C242B] hover:border-[#2D6A54] hover:bg-white whitespace-nowrap shrink-0"
              >
                <Plus className="h-3.5 w-3.5 text-[#2D6A54]" />
                <span>Add Slide</span>
              </button>
              <button
                type="button"
                onClick={() => handleAddSlide('two_column')}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#D7CFC1] bg-[#FAF8F4] px-3 text-xs font-semibold text-[#1C242B] hover:border-[#2D6A54] hover:bg-white whitespace-nowrap shrink-0"
              >
                <Plus className="h-3.5 w-3.5 text-[#2D6A54]" />
                <span>Two-Column</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left Slide Filmstrip Rail */}
            <div className="max-h-[580px] space-y-2.5 overflow-y-auto pr-1 lg:col-span-4">
              {deck.slides.map((s, idx) => {
                const isSelected = idx === selectedSlideIdx;
                const isDark = s.layout === 'title' || s.layout === 'section';
                return (
                  <div
                    key={s.id}
                    onClick={() => setSelectedSlideIdx(idx)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedSlideIdx(idx);
                      }
                    }}
                    className={`cursor-pointer rounded-lg border p-3 transition-colors ${
                      isSelected
                        ? 'border-[#2D6A54] bg-[#EBF3EF]/60'
                        : 'border-[#E4DDD0] bg-[#FAF8F4] hover:border-[#CFC6B6]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-medium text-[#5A6570] tabular-nums">
                        {String(idx + 1).padStart(2, '0')} · {LAYOUT_LABELS[s.layout]}
                      </span>
                      <div
                        className="flex items-center gap-0.5"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => handleMoveSlide(idx, -1)}
                          disabled={idx === 0}
                          aria-label="Move slide up"
                          className="p-1 text-[#5A6570] hover:text-[#1C242B] disabled:opacity-30"
                        >
                          <ChevronUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMoveSlide(idx, 1)}
                          disabled={idx === deck.slides.length - 1}
                          aria-label="Move slide down"
                          className="p-1 text-[#5A6570] hover:text-[#1C242B] disabled:opacity-30"
                        >
                          <ChevronDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDuplicateSlide(idx)}
                          aria-label="Duplicate slide"
                          className="p-1 text-[#5A6570] hover:text-[#1C242B]"
                        >
                          <Copy className="h-3 w-3" />
                        </button>
                        {deck.slides.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleDeleteSlide(idx)}
                            aria-label="Delete slide"
                            className="p-1 text-[#5A6570] hover:text-[#B83232]"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Mini Live Aspect Preview */}
                    <div
                      className="mt-2 aspect-video rounded border border-black/10 p-3 flex flex-col justify-center overflow-hidden"
                      style={{
                        backgroundColor: isDark
                          ? activePalette.titleBgHex
                          : activePalette.bgHex,
                        color: isDark
                          ? activePalette.titleTextHex
                          : activePalette.textHex,
                      }}
                    >
                      <p className="line-clamp-2 font-editorial text-xs font-semibold leading-snug">
                        {s.heading || 'Untitled Slide'}
                      </p>
                      {s.bullets.length > 0 && (
                        <p
                          className="mt-1 line-clamp-2 text-[10px] leading-tight"
                          style={{
                            color: isDark
                              ? activePalette.titleMutedHex
                              : activePalette.mutedHex,
                          }}
                        >
                          • {s.bullets[0]}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Right Focused Slide Canvas & Inline Editor */}
            <div className="space-y-5 lg:col-span-8">
              {/* Live 16:9 Visual Preview */}
              <div
                className="aspect-video w-full overflow-hidden rounded-xl border border-[#D7CFC1] p-8 flex flex-col justify-between shadow-xs"
                style={{
                  backgroundColor:
                    activeSlide.layout === 'title' || activeSlide.layout === 'section'
                      ? activePalette.titleBgHex
                      : activePalette.bgHex,
                  color:
                    activeSlide.layout === 'title' || activeSlide.layout === 'section'
                      ? activePalette.titleTextHex
                      : activePalette.textHex,
                }}
              >
                {activeSlide.layout === 'title' || activeSlide.layout === 'section' ? (
                  <div className="my-auto space-y-3">
                    <p
                      className="text-xs font-semibold tracking-wide"
                      style={{ color: activePalette.titleMutedHex }}
                    >
                      {activeSlide.layout === 'title'
                        ? deck.sourceName || 'Classroom Presentation'
                        : `Section ${String(selectedSlideIdx).padStart(2, '0')}`}
                    </p>
                    <h3 className="font-editorial text-2xl font-semibold leading-tight sm:text-3xl">
                      {activeSlide.heading}
                    </h3>
                    {activeSlide.subheading && (
                      <p
                        className="max-w-xl text-sm leading-relaxed"
                        style={{ color: activePalette.titleMutedHex }}
                      >
                        {activeSlide.subheading}
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="flex h-full flex-col">
                    {(activeSlide.subheading ||
                      activeSlide.layout === 'question' ||
                      activeSlide.layout === 'summary') && (
                      <p
                        className="text-xs font-semibold"
                        style={{ color: activePalette.accentHex }}
                      >
                        {activeSlide.layout === 'question'
                          ? 'Check for Understanding'
                          : activeSlide.layout === 'summary'
                          ? 'Key Takeaways'
                          : activeSlide.subheading}
                      </p>
                    )}
                    <h3 className="mt-1 font-editorial text-xl font-semibold sm:text-2xl">
                      {activeSlide.heading}
                    </h3>

                    {activeSlide.layout === 'two_column' ? (
                      <div className="mt-4 grid flex-1 grid-cols-2 gap-6 overflow-hidden">
                        <div>
                          {activeSlide.subheading && (
                            <p
                              className="text-xs font-semibold"
                              style={{ color: activePalette.accentHex }}
                            >
                              {activeSlide.subheading}
                            </p>
                          )}
                          <ul className="mt-2 space-y-1.5 text-xs leading-relaxed list-disc pl-4">
                            {activeSlide.bullets.map((b, i) => (
                              <li key={i}>{b}</li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          {activeSlide.rightColumnTitle && (
                            <p
                              className="text-xs font-semibold"
                              style={{ color: activePalette.accentHex }}
                            >
                              {activeSlide.rightColumnTitle}
                            </p>
                          )}
                          <ul className="mt-2 space-y-1.5 text-xs leading-relaxed list-disc pl-4">
                            {(activeSlide.rightColumnBullets || []).map((b, i) => (
                              <li key={i}>{b}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    ) : (
                      <ul className="mt-4 space-y-2 text-sm leading-relaxed list-disc pl-5 overflow-hidden">
                        {activeSlide.bullets.map((b, i) => (
                          <li key={i}>{b}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}

                <div
                  className="flex items-center justify-between text-[11px] font-mono tabular-nums"
                  style={{
                    color:
                      activeSlide.layout === 'title' || activeSlide.layout === 'section'
                        ? activePalette.titleMutedHex
                        : activePalette.mutedHex,
                  }}
                >
                  <span>{deck.title}</span>
                  <span>
                    {selectedSlideIdx + 1} / {deck.slides.length}
                  </span>
                </div>
              </div>

              {/* Inline Slide Fields Editor */}
              <div className="space-y-4 rounded-xl border border-[#E4DDD0] bg-[#FAF8F4] p-5">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#1C242B]">
                      Slide Layout
                    </label>
                    <select
                      value={activeSlide.layout}
                      onChange={(e) =>
                        updateActiveSlide({ layout: e.target.value as SlideLayout })
                      }
                      className="mt-1 h-9 w-full rounded-lg border border-[#D7CFC1] bg-white px-2.5 text-xs font-semibold text-[#1C242B] focus:border-[#2D6A54] focus:outline-none"
                    >
                      {(Object.keys(LAYOUT_LABELS) as SlideLayout[]).map((l) => (
                        <option key={l} value={l}>
                          {LAYOUT_LABELS[l]}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-[#1C242B]">
                      Slide Heading
                    </label>
                    <input
                      type="text"
                      value={activeSlide.heading}
                      onChange={(e) => updateActiveSlide({ heading: e.target.value })}
                      className="mt-1 h-9 w-full rounded-lg border border-[#D7CFC1] bg-white px-3 text-sm font-medium text-[#1C242B] focus:border-[#2D6A54] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#1C242B]">
                    {activeSlide.layout === 'two_column'
                      ? 'Left Column Heading'
                      : 'Subtitle / Eyebrow Label'}
                  </label>
                  <input
                    type="text"
                    value={activeSlide.subheading}
                    onChange={(e) => updateActiveSlide({ subheading: e.target.value })}
                    className="mt-1 h-9 w-full rounded-lg border border-[#D7CFC1] bg-white px-3 text-sm text-[#1C242B] focus:border-[#2D6A54] focus:outline-none"
                  />
                </div>

                {activeSlide.layout !== 'title' && activeSlide.layout !== 'section' && (
                  <div
                    className={
                      activeSlide.layout === 'two_column'
                        ? 'grid grid-cols-1 gap-4 sm:grid-cols-2'
                        : ''
                    }
                  >
                    <div>
                      <label className="block text-xs font-semibold text-[#1C242B]">
                        {activeSlide.layout === 'two_column'
                          ? 'Left Column Bullets (one per line)'
                          : 'Slide Bullet Points (one per line)'}
                      </label>
                      <textarea
                        rows={4}
                        value={activeSlide.bullets.join('\n')}
                        onChange={(e) =>
                          updateActiveSlide({
                            bullets: e.target.value.split('\n'),
                          })
                        }
                        className="mt-1 w-full rounded-lg border border-[#D7CFC1] bg-white p-2.5 text-sm leading-relaxed text-[#1C242B] focus:border-[#2D6A54] focus:outline-none"
                      />
                    </div>

                    {activeSlide.layout === 'two_column' && (
                      <div className="space-y-2">
                        <div>
                          <label className="block text-xs font-semibold text-[#1C242B]">
                            Right Column Heading
                          </label>
                          <input
                            type="text"
                            value={activeSlide.rightColumnTitle || ''}
                            onChange={(e) =>
                              updateActiveSlide({ rightColumnTitle: e.target.value })
                            }
                            className="mt-1 h-8 w-full rounded-lg border border-[#D7CFC1] bg-white px-2.5 text-xs text-[#1C242B] focus:border-[#2D6A54] focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-[#1C242B]">
                            Right Column Bullets (one per line)
                          </label>
                          <textarea
                            rows={3}
                            value={(activeSlide.rightColumnBullets || []).join('\n')}
                            onChange={(e) =>
                              updateActiveSlide({
                                rightColumnBullets: e.target.value.split('\n'),
                              })
                            }
                            className="mt-1 w-full rounded-lg border border-[#D7CFC1] bg-white p-2.5 text-sm leading-relaxed text-[#1C242B] focus:border-[#2D6A54] focus:outline-none"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-[#1C242B]">
                    Teacher Speaker Notes
                  </label>
                  <textarea
                    rows={2}
                    value={activeSlide.speakerNotes}
                    onChange={(e) => updateActiveSlide({ speakerNotes: e.target.value })}
                    placeholder="Talking points, pacing tips, or discussion prompts shown only in Presenter View..."
                    className="mt-1 w-full rounded-lg border border-[#D7CFC1] bg-white p-2.5 text-xs leading-relaxed text-[#1C242B] focus:border-[#2D6A54] focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-[#E4DDD0] pt-4">
            <button
              type="button"
              onClick={handleExportScript}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#2D6A54] px-5 text-xs font-semibold text-white hover:bg-[#235342] whitespace-nowrap shrink-0"
            >
              <Code2 className="h-4 w-4" />
              <span>Approve &amp; Build via Google Script (.gs)</span>
            </button>
            <button
              type="button"
              onClick={handleSyncToGoogleSlides}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#D7CFC1] bg-white px-4 text-xs font-semibold text-[#1C242B] hover:bg-[#F2EDE4] whitespace-nowrap shrink-0"
            >
              <Presentation className="h-4 w-4 text-[#2D6A54]" />
              <span>
                {accessToken ? 'Build Directly in Google Slides' : 'Sign in to Sync Slides'}
              </span>
            </button>
          </div>
          </div>
        </section>
      )}
    </div>
  );
};
