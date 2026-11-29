import React, { useEffect, useRef, useState } from 'react';
import {
  Plus,
  Trash2,
  Copy,
  ChevronUp,
  ChevronDown,
  Code2,
  Send,
  FileText,
  Sparkles,
  Loader2,
  Check,
  CheckCircle2,
  ExternalLink,
  FolderOpen,
  AlertCircle,
  GraduationCap,
  RefreshCw,
} from 'lucide-react';
import { FileDropzone } from './FileDropzone';
import { StudioStepBar } from './StudioStepBar';
import { generateQuizAppsScript } from '../lib/appsScriptGenerator';
import {
  createGoogleQuiz,
  importDriveFileContent,
  listDriveSourceFiles,
  type DriveSourceFilter,
} from '../lib/googleWorkspace';
import type {
  ConfirmActionConfig,
  CreatedQuizLink,
  DriveSourceFile,
  ParsedDocument,
  QuestionType,
  QuizDraft,
  QuizMode,
  QuizQuestion,
} from '../types';

interface QuizBuilderViewProps {
  accessToken: string | null;
  onRequestSignIn: () => void;
  incomingDoc: ParsedDocument | null;
  onConsumeIncomingDoc: () => void;
  onOpenScript: (payload: {
    title: string;
    category: 'quiz';
    summary: string;
    code: string;
  }) => void;
  onRequestConfirm: (config: ConfirmActionConfig) => void;
  onQuizCreated: (link: CreatedQuizLink) => void;
  onSendQuizToClassroom: (quizLink: CreatedQuizLink) => void;
  onToast: (
    type: 'success' | 'error' | 'info',
    title: string,
    detail?: string,
    linkUrl?: string,
    linkLabel?: string
  ) => void;
}

const QUESTION_TYPE_LABELS: Record<QuestionType, string> = {
  multiple_choice: 'Multiple Choice',
  checkbox: 'Checkboxes (Multi-Select)',
  short_answer: 'Short Answer',
  paragraph: 'Paragraph Response',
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

export const QuizBuilderView: React.FC<QuizBuilderViewProps> = ({
  accessToken,
  onRequestSignIn,
  incomingDoc,
  onConsumeIncomingDoc,
  onOpenScript,
  onRequestConfirm,
  onQuizCreated,
  onSendQuizToClassroom,
  onToast,
}) => {
  const [sourceTab, setSourceTab] = useState<'upload' | 'paste' | 'gdocs'>('upload');
  const [sourceName, setSourceName] = useState('');
  const [sourceText, setSourceText] = useState('');
  const [mode, setMode] = useState<QuizMode>('extract');
  const [questionCount, setQuestionCount] = useState(8);
  const [difficulty, setDifficulty] = useState('grade-appropriate');
  const [selectedTypes, setSelectedTypes] = useState<QuestionType[]>([
    'multiple_choice',
    'checkbox',
    'short_answer',
  ]);
  const [customInstructions, setCustomInstructions] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [buildError, setBuildError] = useState<string | null>(null);

  // Upgraded multi-format Google Drive picker state
  const [driveFiles, setDriveFiles] = useState<DriveSourceFile[]>([]);
  const [docSearch, setDocSearch] = useState('');
  const [driveFilter, setDriveFilter] = useState<DriveSourceFilter>('all');
  const [isLoadingDocs, setIsLoadingDocs] = useState(false);
  const [driveError, setDriveError] = useState<string | null>(null);
  const [importingDocId, setImportingDocId] = useState<string | null>(null);

  // Active editable quiz draft
  const [quiz, setQuiz] = useState<QuizDraft | null>(null);
  const [lastCreatedLink, setLastCreatedLink] = useState<CreatedQuizLink | null>(null);
  const [scriptApproved, setScriptApproved] = useState(false);
  const reviewSectionRef = useRef<HTMLDivElement | null>(null);

  const handleBuildQuiz = async (override?: {
    text?: string;
    name?: string;
    mode?: QuizMode;
  }) => {
    const activeText = override?.text ?? sourceText;
    const activeName = override?.name ?? sourceName;
    const activeMode = override?.mode ?? mode;

    setBuildError(null);
    if (activeText.trim().length < 20) {
      setBuildError('Upload a document, import a Drive file, or paste at least a short passage first.');
      return;
    }

    setIsGenerating(true);
    setScriptApproved(false);
    try {
      const res = await fetch('/api/quiz/build', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sourceText: activeText,
          sourceName: activeName || 'Teacher Document',
          mode: activeMode,
          questionCount,
          difficulty,
          questionTypes: selectedTypes,
          customInstructions,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to build quiz draft.');
      }
      setQuiz(data as QuizDraft);
      setLastCreatedLink(null);
      onToast(
        'success',
        'Quiz draft ready for review',
        `${(data as QuizDraft).questions.length} questions prepared. Review below and approve to build.`
      );
      setTimeout(() => {
        reviewSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    } catch (err) {
      setBuildError(err instanceof Error ? err.message : 'Unable to build quiz draft.');
    } finally {
      setIsGenerating(false);
    }
  };

  useEffect(() => {
    if (incomingDoc) {
      const detectedMode: QuizMode =
        incomingDoc.detectedQuestionsCount >= 2 ? 'extract' : 'generate';
      setSourceName(incomingDoc.fileName);
      setSourceText(incomingDoc.extractedText);
      setMode(detectedMode);
      setSourceTab('paste');
      onConsumeIncomingDoc();
      void handleBuildQuiz({
        text: incomingDoc.extractedText,
        name: incomingDoc.fileName,
        mode: detectedMode,
      });
    }
  }, [incomingDoc, onConsumeIncomingDoc]);

  const handleLoadDriveFiles = async (
    query = docSearch,
    filter = driveFilter
  ) => {
    if (!accessToken) return;
    setIsLoadingDocs(true);
    setDriveError(null);
    try {
      const files = await listDriveSourceFiles(accessToken, query, filter);
      setDriveFiles(files);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Could not fetch files from Google Drive.';
      setDriveError(msg);
    } finally {
      setIsLoadingDocs(false);
    }
  };

  useEffect(() => {
    if (sourceTab === 'gdocs' && accessToken) {
      void handleLoadDriveFiles(docSearch, driveFilter);
    }
  }, [sourceTab, accessToken, driveFilter]);

  const handleImportDriveFile = async (file: DriveSourceFile) => {
    if (!accessToken) return;
    setImportingDocId(file.id);
    setDriveError(null);
    try {
      const result = await importDriveFileContent(accessToken, file);
      if (!result.text) {
        throw new Error(
          `"${file.name}" appears empty or has no extractable text.`
        );
      }
      const numberedLines = (result.text.match(/^\s*(?:Q?\d+[\.\)]|\([a-d]\))/gim) || []).length;
      const detectedMode: QuizMode = numberedLines >= 2 ? 'extract' : 'generate';
      setSourceName(result.title);
      setSourceText(result.text);
      setMode(detectedMode);
      setSourceTab('paste');
      onToast(
        'info',
        `Imported "${result.title}"`,
        'Automatically drafting quiz questions for your review...'
      );
      void handleBuildQuiz({
        text: result.text,
        name: result.title,
        mode: detectedMode,
      });
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : `Failed to fetch "${file.name}" from Google Drive.`;
      setDriveError(msg);
      onToast('error', 'Failed to import file', msg);
    } finally {
      setImportingDocId(null);
    }
  };

  const toggleQuestionType = (qt: QuestionType) => {
    setSelectedTypes((prev) => {
      if (prev.includes(qt)) {
        return prev.length > 1 ? prev.filter((t) => t !== qt) : prev;
      }
      return [...prev, qt];
    });
  };

  const handleCreateBlankQuiz = () => {
    setQuiz({
      title: sourceName ? `${sourceName.replace(/\.[^.]+$/, '')} Quiz` : 'New Classroom Quiz',
      description: 'Answer each question carefully. Points are shown next to each item.',
      sourceName: sourceName || 'Manual Draft',
      mode,
      shuffleQuestions: false,
      questions: [
        {
          id: `q_${Date.now()}_0`,
          type: 'multiple_choice',
          prompt: '',
          options: ['Option A', 'Option B', 'Option C', 'Option D'],
          correctAnswers: ['Option A'],
          points: 2,
          required: true,
          feedbackCorrect: '',
          feedbackIncorrect: '',
        },
      ],
    });
    setLastCreatedLink(null);
  };

  const updateQuestion = (id: string, updater: (q: QuizQuestion) => QuizQuestion) => {
    setQuiz((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        questions: prev.questions.map((q) => (q.id === id ? updater(q) : q)),
      };
    });
  };

  const handleMoveQuestion = (index: number, delta: -1 | 1) => {
    setQuiz((prev) => {
      if (!prev) return prev;
      const target = index + delta;
      if (target < 0 || target >= prev.questions.length) return prev;
      const next = [...prev.questions];
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return { ...prev, questions: next };
    });
  };

  const handleDuplicateQuestion = (index: number) => {
    setQuiz((prev) => {
      if (!prev) return prev;
      const orig = prev.questions[index];
      const copy: QuizQuestion = {
        ...orig,
        id: `q_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        options: [...orig.options],
        correctAnswers: [...orig.correctAnswers],
      };
      const next = [...prev.questions];
      next.splice(index + 1, 0, copy);
      return { ...prev, questions: next };
    });
  };

  const handleDeleteQuestion = (id: string) => {
    setQuiz((prev) => {
      if (!prev) return prev;
      return { ...prev, questions: prev.questions.filter((q) => q.id !== id) };
    });
  };

  const handleAddQuestion = (type: QuestionType = 'multiple_choice') => {
    setQuiz((prev) => {
      if (!prev) return prev;
      const isChoice = type === 'multiple_choice' || type === 'checkbox';
      const newQ: QuizQuestion = {
        id: `q_${Date.now()}_${prev.questions.length}`,
        type,
        prompt: '',
        options: isChoice ? ['Option A', 'Option B', 'Option C', 'Option D'] : [],
        correctAnswers: isChoice ? ['Option A'] : [],
        points: 2,
        required: true,
        feedbackCorrect: '',
        feedbackIncorrect: '',
      };
      return { ...prev, questions: [...prev.questions, newQ] };
    });
  };

  const handleExportScript = () => {
    if (!quiz) return;
    setScriptApproved(true);
    const code = generateQuizAppsScript(quiz);
    const totalPts = quiz.questions.reduce((acc, q) => acc + (q.points || 0), 0);
    onOpenScript({
      title: quiz.title || 'Google Quiz Script',
      category: 'quiz',
      summary: `${quiz.questions.length} questions · ${totalPts} total points · Auto-graded Google Form with zero student email collection.`,
      code,
    });
  };

  const handleSyncToGoogleForms = () => {
    if (!quiz) return;
    if (!accessToken) {
      onRequestSignIn();
      return;
    }
    if (quiz.questions.length === 0) {
      onToast('error', 'Add at least one question before creating a Google Quiz.');
      return;
    }

    const totalPts = quiz.questions.reduce((acc, q) => acc + (q.points || 0), 0);

    onRequestConfirm({
      title: 'Create Google Quiz in Forms?',
      description: `This will create a new auto-graded Google Form titled "${quiz.title || 'Untitled Teacher Quiz'}" in your Google account.`,
      details: [
        `${quiz.questions.length} graded questions totaling ${totalPts} points`,
        'Quiz mode enabled automatically with your configured answer keys and feedback',
        'Existing Google Forms and Drive files remain untouched',
      ],
      safetyNote:
        'Privacy guarantee: Chalkline configures the quiz structure only and never reads student submissions or collects student emails.',
      confirmLabel: 'Create Google Quiz',
      onConfirm: async () => {
        try {
          const result = await createGoogleQuiz(accessToken, quiz);
          const linkRecord: CreatedQuizLink = {
            formId: result.formId,
            title: quiz.title || 'Untitled Teacher Quiz',
            editUrl: result.editUrl,
            responderUri: result.responderUri,
            createdAt: new Date().toISOString(),
          };
          setLastCreatedLink(linkRecord);
          onQuizCreated(linkRecord);
          onToast(
            'success',
            'Google Quiz created',
            `"${linkRecord.title}" is live in your Google Forms.`,
            linkRecord.editUrl,
            'Open in Google Forms'
          );
        } catch (err) {
          const msg = err instanceof Error ? err.message : 'Google Forms API error.';
          onToast('error', 'Could not create Google Quiz', msg);
          throw err;
        }
      },
    });
  };

  const totalPoints = quiz
    ? quiz.questions.reduce((acc, q) => acc + (Number(q.points) || 0), 0)
    : 0;

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E4DDD0] pb-5">
        <div>
          <p className="text-xs font-medium text-[#5A6570]">
            Google Forms Quiz Studio · Direct Sync or Apps Script (.gs)
          </p>
          <h1 className="mt-1 font-editorial text-3xl font-semibold text-[#1C242B]">
            Automatic Quiz Builder
          </h1>
        </div>
        <div className="flex items-center gap-2.5">
          {!quiz && (
            <button
              type="button"
              onClick={handleCreateBlankQuiz}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#D7CFC1] bg-white px-4 text-xs font-semibold text-[#1C242B] transition-colors hover:bg-[#F2EDE4] whitespace-nowrap shrink-0"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Start Blank Quiz</span>
            </button>
          )}
          {quiz && (
            <>
              <button
                type="button"
                onClick={handleExportScript}
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#2D6A54] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#235342] whitespace-nowrap shrink-0"
              >
                <Code2 className="h-4 w-4" />
                <span>Approve &amp; Build via Google Script (.gs)</span>
              </button>
              <button
                type="button"
                onClick={handleSyncToGoogleForms}
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#D7CFC1] bg-white px-4 text-xs font-semibold text-[#1C242B] transition-colors hover:bg-[#F2EDE4] whitespace-nowrap shrink-0"
              >
                <Send className="h-3.5 w-3.5 text-[#2D6A54]" />
                <span>
                  {accessToken ? 'Build Directly in Forms' : 'Sign in to Sync Forms'}
                </span>
              </button>
            </>
          )}
        </div>
      </div>

      <StudioStepBar
        currentStep={lastCreatedLink || scriptApproved ? 3 : quiz ? 2 : 1}
        labels={['Insert File or Notes', 'Review & Edit Quiz', 'Approve & Build']}
      />

      {/* Created Quiz Result Banner */}
      {lastCreatedLink && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#C6DFD1] bg-[#EBF3EF] px-5 py-4">
          <div>
            <p className="text-xs font-semibold text-[#235342]">
              Google Quiz Ready · Auto-grading enabled
            </p>
            <p className="mt-0.5 text-sm font-semibold text-[#1C242B]">
              {lastCreatedLink.title}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href={lastCreatedLink.editUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#2D6A54] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#235342] whitespace-nowrap shrink-0"
            >
              <span>Open Quiz Editor</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <a
              href={lastCreatedLink.responderUri}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#BDD6C8] bg-white px-3.5 text-xs font-semibold text-[#1C242B] transition-colors hover:bg-[#FAF8F4] whitespace-nowrap shrink-0"
            >
              <span>Preview Live Form</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <button
              type="button"
              onClick={() => onSendQuizToClassroom(lastCreatedLink)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#BDD6C8] bg-white px-3.5 text-xs font-semibold text-[#235342] transition-colors hover:bg-[#FAF8F4] whitespace-nowrap shrink-0"
            >
              <GraduationCap className="h-3.5 w-3.5" />
              <span>Attach in Classroom Builder</span>
            </button>
          </div>
        </div>
      )}

      {/* Step 1: Document Source & Generation Controls */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-[#E4DDD0] bg-white p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4DDD0] pb-4">
            <h2 className="font-editorial text-lg font-semibold text-[#1C242B]">
              1. Source Teaching Material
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
                Text / Preview
              </button>
              <button
                type="button"
                onClick={() => setSourceTab('gdocs')}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  sourceTab === 'gdocs'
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
                title="Drop a PDF, image, Word doc, or worksheet to auto-draft"
                subtitle="Supports PDF, images (PNG/JPG/WEBP), DOCX, TXT, Markdown, CSV, RTF, and HTML. Drafts generate automatically."
                onDocumentParsed={(doc) => {
                  const detectedMode: QuizMode =
                    doc.detectedQuestionsCount >= 2 ? 'extract' : 'generate';
                  setSourceName(doc.fileName);
                  setSourceText(doc.extractedText);
                  setMode(detectedMode);
                  setSourceTab('paste');
                  onToast(
                    'info',
                    `Loaded ${doc.fileName}`,
                    'Automatically generating quiz questions for your review...'
                  );
                  void handleBuildQuiz({
                    text: doc.extractedText,
                    name: doc.fileName,
                    mode: detectedMode,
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
                    placeholder="Document title (e.g., Chapter 4 Cell Division Worksheet)"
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
                  placeholder="Paste an existing worksheet with questions/answer keys, or paste lesson notes and reading passages to generate fresh quiz questions..."
                  className="w-full rounded-lg border border-[#D7CFC1] bg-[#FAF8F4] p-3.5 text-sm leading-relaxed text-[#1C242B] placeholder:text-[#8A949E] focus:border-[#2D6A54] focus:bg-white focus:outline-none"
                />
              </div>
            )}

            {sourceTab === 'gdocs' && (
              <div className="space-y-3.5">
                {!accessToken ? (
                  <div className="rounded-lg border border-[#E4DDD0] bg-[#FAF8F4] p-6 text-center">
                    <FolderOpen className="mx-auto h-6 w-6 text-[#2D6A54]" />
                    <p className="mt-2 text-sm font-semibold text-[#1C242B]">
                      Connect Google Workspace to fetch Drive files
                    </p>
                    <p className="mt-1 text-xs text-[#5A6570]">
                      Import Google Docs, Google Slides, PDFs, Word docs, or text notes directly
                      from your Google Drive.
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
                        value={docSearch}
                        onChange={(e) => setDocSearch(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter')
                            void handleLoadDriveFiles(docSearch, driveFilter);
                        }}
                        placeholder="Search Docs, PDFs, Word docs, or Slides..."
                        className="h-9 min-w-[180px] flex-1 rounded-lg border border-[#D7CFC1] bg-[#FAF8F4] px-3 text-sm text-[#1C242B] focus:border-[#2D6A54] focus:bg-white focus:outline-none"
                      />
                      <select
                        value={driveFilter}
                        onChange={(e) =>
                          setDriveFilter(e.target.value as DriveSourceFilter)
                        }
                        className="h-9 rounded-lg border border-[#D7CFC1] bg-white px-2.5 text-xs font-semibold text-[#1C242B] focus:border-[#2D6A54] focus:outline-none"
                      >
                        <option value="all">All Formats</option>
                        <option value="docs">Google Docs</option>
                        <option value="pdf_docx">PDF &amp; Word</option>
                        <option value="slides">Google Slides</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => void handleLoadDriveFiles(docSearch, driveFilter)}
                        disabled={isLoadingDocs}
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#D7CFC1] bg-white px-3 text-xs font-semibold text-[#1C242B] hover:bg-[#F2EDE4] whitespace-nowrap shrink-0"
                      >
                        <RefreshCw
                          className={`h-3.5 w-3.5 ${isLoadingDocs ? 'animate-spin' : ''}`}
                        />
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
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() =>
                              void handleLoadDriveFiles(docSearch, driveFilter)
                            }
                            className="font-semibold underline hover:text-[#7A1C1C]"
                          >
                            Retry
                          </button>
                          <button
                            type="button"
                            onClick={onRequestSignIn}
                            className="font-semibold underline hover:text-[#7A1C1C]"
                          >
                            Reconnect Google
                          </button>
                        </div>
                      </div>
                    )}

                    {isLoadingDocs ? (
                      <div className="space-y-2 py-4">
                        {[1, 2, 3].map((n) => (
                          <div
                            key={n}
                            className="h-11 animate-pulse rounded-lg bg-[#F2EDE4]"
                          />
                        ))}
                      </div>
                    ) : driveFiles.length === 0 ? (
                      <p className="py-6 text-center text-xs text-[#5A6570]">
                        No matching files found in Drive. Try switching the format filter to
                        &ldquo;All Formats&rdquo; or upload a local file.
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
                              disabled={importingDocId === file.id}
                              className="h-8 rounded-md border border-[#D7CFC1] bg-white px-3 text-xs font-semibold text-[#2D6A54] hover:border-[#2D6A54] hover:bg-[#EBF3EF] disabled:opacity-50 whitespace-nowrap shrink-0"
                            >
                              {importingDocId === file.id ? 'Reading...' : 'Import'}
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

        {/* Quiz Mode & Configuration */}
        <div className="flex flex-col justify-between rounded-xl border border-[#E4DDD0] bg-white p-6 lg:col-span-5">
          <div className="space-y-5">
            <div className="border-b border-[#E4DDD0] pb-4">
              <h2 className="font-editorial text-lg font-semibold text-[#1C242B]">
                2. Extraction &amp; Quiz Settings
              </h2>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1C242B]">
                Processing Mode
              </label>
              <div className="mt-2 grid grid-cols-2 gap-2 rounded-lg bg-[#F2EDE4] p-1">
                <button
                  type="button"
                  onClick={() => setMode('extract')}
                  className={`rounded-md px-3 py-2 text-xs font-semibold transition-colors ${
                    mode === 'extract'
                      ? 'bg-white text-[#1C242B] shadow-xs'
                      : 'text-[#5A6570] hover:text-[#1C242B]'
                  }`}
                >
                  Extract Existing
                </button>
                <button
                  type="button"
                  onClick={() => setMode('generate')}
                  className={`rounded-md px-3 py-2 text-xs font-semibold transition-colors ${
                    mode === 'generate'
                      ? 'bg-white text-[#1C242B] shadow-xs'
                      : 'text-[#5A6570] hover:text-[#1C242B]'
                  }`}
                >
                  Generate New Quiz
                </button>
              </div>
              <p className="mt-1.5 text-xs text-[#5A6570]">
                {mode === 'extract'
                  ? 'Preserves existing questions, choices, and answer keys verbatim from your worksheet.'
                  : 'Writes fresh, standards-aligned questions directly from notes, articles, or lesson plans.'}
              </p>
            </div>

            {mode === 'generate' && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="quiz-count"
                    className="block text-xs font-semibold text-[#1C242B]"
                  >
                    Question Count
                  </label>
                  <input
                    id="quiz-count"
                    type="number"
                    min={2}
                    max={30}
                    value={questionCount}
                    onChange={(e) => setQuestionCount(Number(e.target.value) || 8)}
                    className="mt-1.5 h-9 w-full rounded-lg border border-[#D7CFC1] bg-[#FAF8F4] px-3 font-mono text-sm text-[#1C242B] tabular-nums focus:border-[#2D6A54] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="quiz-difficulty"
                    className="block text-xs font-semibold text-[#1C242B]"
                  >
                    Rigor Level
                  </label>
                  <select
                    id="quiz-difficulty"
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value)}
                    className="mt-1.5 h-9 w-full rounded-lg border border-[#D7CFC1] bg-[#FAF8F4] px-2.5 text-sm text-[#1C242B] focus:border-[#2D6A54] focus:bg-white focus:outline-none"
                  >
                    <option value="foundational">Foundational</option>
                    <option value="grade-appropriate">Grade-Appropriate</option>
                    <option value="honors-ap">Honors / AP Challenge</option>
                  </select>
                </div>
              </div>
            )}

            <div>
              <span className="block text-xs font-semibold text-[#1C242B]">
                Allowed Question Types
              </span>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {(Object.keys(QUESTION_TYPE_LABELS) as QuestionType[]).map((qt) => {
                  const active = selectedTypes.includes(qt);
                  return (
                    <button
                      key={qt}
                      type="button"
                      onClick={() => toggleQuestionType(qt)}
                      className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors ${
                        active
                          ? 'border-[#2D6A54] bg-[#EBF3EF] text-[#235342]'
                          : 'border-[#E4DDD0] bg-[#FAF8F4] text-[#5A6570] hover:text-[#1C242B]'
                      }`}
                    >
                      <span
                        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                          active
                            ? 'border-[#2D6A54] bg-[#2D6A54] text-white'
                            : 'border-[#CFC6B6] bg-white'
                        }`}
                      >
                        {active && <Check className="h-3 w-3" />}
                      </span>
                      <span className="truncate">{QUESTION_TYPE_LABELS[qt]}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label
                htmlFor="quiz-notes"
                className="block text-xs font-semibold text-[#1C242B]"
              >
                Optional Teacher Guidance
              </label>
              <input
                id="quiz-notes"
                type="text"
                value={customInstructions}
                onChange={(e) => setCustomInstructions(e.target.value)}
                placeholder="e.g., Focus on vocabulary and include brief explanations"
                className="mt-1.5 h-9 w-full rounded-lg border border-[#D7CFC1] bg-[#FAF8F4] px-3 text-sm text-[#1C242B] placeholder:text-[#8A949E] focus:border-[#2D6A54] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-6 space-y-3 border-t border-[#E4DDD0] pt-4">
            {buildError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-[#EBCBCB] bg-[#FDF5F5] px-3 py-2.5 text-xs text-[#992626]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{buildError}</span>
              </div>
            )}

            <button
              type="button"
              onClick={() => void handleBuildQuiz()}
              disabled={isGenerating}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#2D6A54] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#235342] disabled:opacity-60"
            >
              {isGenerating ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              <span>
                {isGenerating
                  ? mode === 'extract'
                    ? 'Extracting Questions...'
                    : 'Generating Quiz Draft...'
                  : mode === 'extract'
                  ? 'Extract Quiz From Document'
                  : 'Generate Quiz Draft'}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Auto-Generating Banner */}
      <div ref={reviewSectionRef} />
      {isGenerating && (
        <div className="flex items-center gap-3 rounded-xl border border-[#C6DFD1] bg-[#EBF3EF] px-5 py-4 text-sm text-[#235342]">
          <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
          <div>
            <p className="font-semibold">
              Generating quiz draft from {sourceName || 'your document'} for review...
            </p>
            <p className="text-xs text-[#235342]/80">
              You can edit every question, answer key, and point value before approving the Google Script.
            </p>
          </div>
        </div>
      )}

      {/* Step 2 & 3: Interactive Quiz Review & Approval */}
      {quiz && (
        <section className="space-y-5">
          {/* Teacher Approval Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#C6DFD1] bg-[#EBF3EF] px-5 py-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#2D6A54]" />
              <div>
                <p className="text-sm font-semibold text-[#1C242B]">
                  Review Your Generated Quiz Draft
                </p>
                <p className="mt-0.5 text-xs text-[#235342]">
                  Tweak any question, answer key, or point value below. When you&apos;re happy with it, approve to build it out with Google Apps Script or sync directly to Google Forms.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => void handleBuildQuiz()}
                disabled={isGenerating}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#BDD6C8] bg-white px-3 text-xs font-semibold text-[#1C242B] transition-colors hover:bg-[#FAF8F4] disabled:opacity-50 whitespace-nowrap shrink-0"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${isGenerating ? 'animate-spin' : ''}`} />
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
                onClick={handleSyncToGoogleForms}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#BDD6C8] bg-white px-3.5 text-xs font-semibold text-[#235342] transition-colors hover:bg-[#FAF8F4] whitespace-nowrap shrink-0"
              >
                <Send className="h-3.5 w-3.5" />
                <span>{accessToken ? 'Build in Google Forms' : 'Sync to Google Forms'}</span>
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-[#E4DDD0] bg-white p-6">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E4DDD0] pb-4">
              <div className="min-w-0 flex-1 space-y-2">
                <input
                  type="text"
                  value={quiz.title}
                  onChange={(e) => setQuiz({ ...quiz, title: e.target.value })}
                  placeholder="Quiz Title"
                  className="w-full font-editorial text-2xl font-semibold text-[#1C242B] focus:outline-none"
                />
                <input
                  type="text"
                  value={quiz.description}
                  onChange={(e) => setQuiz({ ...quiz, description: e.target.value })}
                  placeholder="Quiz directions shown at the top of the Google Form"
                  className="w-full text-sm text-[#5A6570] focus:outline-none"
                />
              </div>

              <div className="flex flex-col items-end gap-1 text-right">
                <p className="font-mono text-sm font-medium text-[#1C242B] tabular-nums">
                  {quiz.questions.length} Questions · {totalPoints} pts
                </p>
                <label className="mt-1 inline-flex cursor-pointer items-center gap-2 text-xs text-[#5A6570]">
                  <input
                    type="checkbox"
                    checked={quiz.shuffleQuestions}
                    onChange={(e) =>
                      setQuiz({ ...quiz, shuffleQuestions: e.target.checked })
                    }
                    className="h-3.5 w-3.5 rounded accent-[#2D6A54]"
                  />
                  <span>Shuffle choices / question order</span>
                </label>
              </div>
            </div>

            <div className="mt-5 divide-y divide-[#E4DDD0]">
              {quiz.questions.map((q, idx) => (
                <div key={q.id} className="py-6 first:pt-2 last:pb-2">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs font-medium text-[#5A6570] tabular-nums">
                        {String(idx + 1).padStart(2, '0')}.
                      </span>
                      <select
                        value={q.type}
                        onChange={(e) => {
                          const newType = e.target.value as QuestionType;
                          updateQuestion(q.id, (prev) => {
                            const isChoice =
                              newType === 'multiple_choice' || newType === 'checkbox';
                            const nextOpts = isChoice
                              ? prev.options.length >= 2
                                ? prev.options
                                : ['Option A', 'Option B', 'Option C', 'Option D']
                              : [];
                            const nextCorrect = isChoice
                              ? prev.correctAnswers.filter((a) => nextOpts.includes(a))
                              : newType === 'paragraph'
                              ? []
                              : prev.correctAnswers;
                            return {
                              ...prev,
                              type: newType,
                              options: nextOpts,
                              correctAnswers:
                                isChoice && nextCorrect.length === 0
                                  ? [nextOpts[0]]
                                  : nextCorrect,
                            };
                          });
                        }}
                        aria-label={`Question ${idx + 1} type`}
                        className="h-8 rounded-md border border-[#D7CFC1] bg-[#FAF8F4] px-2.5 text-xs font-medium text-[#1C242B] focus:border-[#2D6A54] focus:outline-none"
                      >
                        {(Object.keys(QUESTION_TYPE_LABELS) as QuestionType[]).map((qt) => (
                          <option key={qt} value={qt}>
                            {QUESTION_TYPE_LABELS[qt]}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex items-center gap-2">
                      <label className="inline-flex items-center gap-1.5 text-xs text-[#5A6570]">
                        <span>Pts</span>
                        <input
                          type="number"
                          min={0}
                          max={100}
                          value={q.points}
                          onChange={(e) =>
                            updateQuestion(q.id, (prev) => ({
                              ...prev,
                              points: Math.max(0, Number(e.target.value) || 0),
                            }))
                          }
                          className="h-8 w-14 rounded-md border border-[#D7CFC1] bg-[#FAF8F4] px-2 font-mono text-xs text-[#1C242B] tabular-nums focus:border-[#2D6A54] focus:outline-none"
                        />
                      </label>

                      <label className="inline-flex cursor-pointer items-center gap-1.5 px-2 text-xs text-[#5A6570]">
                        <input
                          type="checkbox"
                          checked={q.required}
                          onChange={(e) =>
                            updateQuestion(q.id, (prev) => ({
                              ...prev,
                              required: e.target.checked,
                            }))
                          }
                          className="h-3.5 w-3.5 rounded accent-[#2D6A54]"
                        />
                        <span>Required</span>
                      </label>

                      <button
                        type="button"
                        onClick={() => handleMoveQuestion(idx, -1)}
                        disabled={idx === 0}
                        aria-label="Move question up"
                        className="flex h-8 w-8 items-center justify-center rounded-md text-[#5A6570] hover:bg-[#F2EDE4] hover:text-[#1C242B] disabled:opacity-30"
                      >
                        <ChevronUp className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMoveQuestion(idx, 1)}
                        disabled={idx === quiz.questions.length - 1}
                        aria-label="Move question down"
                        className="flex h-8 w-8 items-center justify-center rounded-md text-[#5A6570] hover:bg-[#F2EDE4] hover:text-[#1C242B] disabled:opacity-30"
                      >
                        <ChevronDown className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDuplicateQuestion(idx)}
                        aria-label="Duplicate question"
                        className="flex h-8 w-8 items-center justify-center rounded-md text-[#5A6570] hover:bg-[#F2EDE4] hover:text-[#1C242B]"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteQuestion(q.id)}
                        aria-label="Delete question"
                        className="flex h-8 w-8 items-center justify-center rounded-md text-[#5A6570] hover:bg-[#FDF5F5] hover:text-[#B83232]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <textarea
                    value={q.prompt}
                    onChange={(e) =>
                      updateQuestion(q.id, (prev) => ({ ...prev, prompt: e.target.value }))
                    }
                    rows={2}
                    placeholder="Enter question prompt..."
                    className="mt-3 w-full rounded-lg border border-[#D7CFC1] bg-[#FAF8F4] px-3.5 py-2.5 text-sm font-medium text-[#1C242B] focus:border-[#2D6A54] focus:bg-white focus:outline-none"
                  />

                  {(q.type === 'multiple_choice' || q.type === 'checkbox') && (
                    <div className="mt-3 space-y-2 pl-2">
                      <p className="text-[11px] font-medium text-[#5A6570]">
                        Select the correct answer key beside each option:
                      </p>
                      {q.options.map((opt, optIdx) => {
                        const isCorrect = q.correctAnswers.includes(opt);
                        return (
                          <div key={optIdx} className="flex items-center gap-2.5">
                            <button
                              type="button"
                              onClick={() =>
                                updateQuestion(q.id, (prev) => {
                                  if (prev.type === 'multiple_choice') {
                                    return { ...prev, correctAnswers: [opt] };
                                  }
                                  const exists = prev.correctAnswers.includes(opt);
                                  const nextCorrect = exists
                                    ? prev.correctAnswers.filter((a) => a !== opt)
                                    : [...prev.correctAnswers, opt];
                                  return { ...prev, correctAnswers: nextCorrect };
                                })
                              }
                              aria-label={`Mark option ${optIdx + 1} as correct`}
                              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border text-xs transition-colors ${
                                isCorrect
                                  ? 'border-[#2D6A54] bg-[#2D6A54] text-white'
                                  : 'border-[#CFC6B6] bg-white text-transparent hover:border-[#2D6A54]'
                              }`}
                            >
                              <Check className="h-3.5 w-3.5" />
                            </button>

                            <input
                              type="text"
                              value={opt}
                              onChange={(e) => {
                                const newVal = e.target.value;
                                updateQuestion(q.id, (prev) => {
                                  const oldVal = prev.options[optIdx];
                                  const nextOpts = [...prev.options];
                                  nextOpts[optIdx] = newVal;
                                  const nextCorrect = prev.correctAnswers.map((a) =>
                                    a === oldVal ? newVal : a
                                  );
                                  return {
                                    ...prev,
                                    options: nextOpts,
                                    correctAnswers: nextCorrect,
                                  };
                                });
                              }}
                              className={`h-9 flex-1 rounded-lg border px-3 text-sm focus:outline-none ${
                                isCorrect
                                  ? 'border-[#B8D7C8] bg-[#EBF3EF]/60 font-medium text-[#1C242B]'
                                  : 'border-[#E4DDD0] bg-white text-[#1C242B] focus:border-[#2D6A54]'
                              }`}
                            />

                            {q.options.length > 2 && (
                              <button
                                type="button"
                                onClick={() =>
                                  updateQuestion(q.id, (prev) => {
                                    const removed = prev.options[optIdx];
                                    return {
                                      ...prev,
                                      options: prev.options.filter((_, i) => i !== optIdx),
                                      correctAnswers: prev.correctAnswers.filter(
                                        (a) => a !== removed
                                      ),
                                    };
                                  })
                                }
                                aria-label="Remove option"
                                className="flex h-8 w-8 items-center justify-center rounded-md text-[#5A6570] hover:bg-[#FDF5F5] hover:text-[#B83232]"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        );
                      })}

                      <button
                        type="button"
                        onClick={() =>
                          updateQuestion(q.id, (prev) => ({
                            ...prev,
                            options: [
                              ...prev.options,
                              `Option ${String.fromCharCode(65 + prev.options.length)}`,
                            ],
                          }))
                        }
                        className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-[#2D6A54] hover:underline"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Add option</span>
                      </button>
                    </div>
                  )}

                  {q.type === 'short_answer' && (
                    <div className="mt-3">
                      <label className="block text-[11px] font-medium text-[#5A6570]">
                        Accepted Answer Keys (comma-separated)
                      </label>
                      <input
                        type="text"
                        value={q.correctAnswers.join(', ')}
                        onChange={(e) =>
                          updateQuestion(q.id, (prev) => ({
                            ...prev,
                            correctAnswers: e.target.value
                              .split(',')
                              .map((s) => s.trim())
                              .filter(Boolean),
                          }))
                        }
                        placeholder="e.g., Mitosis, cell division"
                        className="mt-1 h-9 w-full rounded-lg border border-[#D7CFC1] bg-white px-3 text-sm text-[#1C242B] focus:border-[#2D6A54] focus:outline-none"
                      />
                    </div>
                  )}

                  <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <input
                      type="text"
                      value={q.feedbackCorrect}
                      onChange={(e) =>
                        updateQuestion(q.id, (prev) => ({
                          ...prev,
                          feedbackCorrect: e.target.value,
                        }))
                      }
                      placeholder={
                        q.type === 'paragraph'
                          ? 'Rubric / grading note (optional)'
                          : 'Feedback when correct (optional)'
                      }
                      className="h-8 rounded-md border border-[#E4DDD0] bg-[#FAF8F4] px-2.5 text-xs text-[#1C242B] placeholder:text-[#8A949E] focus:border-[#2D6A54] focus:bg-white focus:outline-none"
                    />
                    {q.type !== 'paragraph' && (
                      <input
                        type="text"
                        value={q.feedbackIncorrect}
                        onChange={(e) =>
                          updateQuestion(q.id, (prev) => ({
                            ...prev,
                            feedbackIncorrect: e.target.value,
                          }))
                        }
                        placeholder="Hint when incorrect (optional)"
                        className="h-8 rounded-md border border-[#E4DDD0] bg-[#FAF8F4] px-2.5 text-xs text-[#1C242B] placeholder:text-[#8A949E] focus:border-[#2D6A54] focus:bg-white focus:outline-none"
                      />
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#E4DDD0] pt-5">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleAddQuestion('multiple_choice')}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#D7CFC1] bg-[#FAF8F4] px-3 text-xs font-semibold text-[#1C242B] hover:border-[#2D6A54] hover:bg-white whitespace-nowrap shrink-0"
                >
                  <Plus className="h-3.5 w-3.5 text-[#2D6A54]" />
                  <span>Multiple Choice</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleAddQuestion('checkbox')}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#D7CFC1] bg-[#FAF8F4] px-3 text-xs font-semibold text-[#1C242B] hover:border-[#2D6A54] hover:bg-white whitespace-nowrap shrink-0"
                >
                  <Plus className="h-3.5 w-3.5 text-[#2D6A54]" />
                  <span>Checkboxes</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleAddQuestion('short_answer')}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#D7CFC1] bg-[#FAF8F4] px-3 text-xs font-semibold text-[#1C242B] hover:border-[#2D6A54] hover:bg-white whitespace-nowrap shrink-0"
                >
                  <Plus className="h-3.5 w-3.5 text-[#2D6A54]" />
                  <span>Short Answer</span>
                </button>
              </div>

              <div className="flex items-center gap-2.5">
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
                  onClick={handleSyncToGoogleForms}
                  className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#D7CFC1] bg-white px-4 text-xs font-semibold text-[#1C242B] hover:bg-[#F2EDE4] whitespace-nowrap shrink-0"
                >
                  <Send className="h-3.5 w-3.5 text-[#2D6A54]" />
                  <span>
                    {accessToken ? 'Build Directly in Forms' : 'Sign in to Sync Forms'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
