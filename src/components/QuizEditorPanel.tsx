import React, { useEffect, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Code2,
  Copy,
  Download,
  ExternalLink,
  Loader2,
  Plus,
  Search,
  Send,
  Trash2,
} from 'lucide-react';
import { generateQuizAppsScript } from '../lib/appsScriptGenerator';
import { createGoogleQuiz, isSafeHttpUrl } from '../lib/googleWorkspace';
import { distributeQuizPoints, exportQuizAsCsv, MAX_QUIZ_POINTS } from '../lib/quizParser';
import type {
  ConfirmActionConfig,
  CreatedQuizLink,
  QuestionType,
  QuizDraft,
  QuizQuestion,
  ScriptCategory,
} from '../types';

const QUESTION_TYPE_LABELS: Record<QuestionType, string> = {
  multiple_choice: 'Multiple Choice',
  checkbox: 'Checkboxes (Multi-Select)',
  short_answer: 'Short Answer',
  paragraph: 'Paragraph Response',
};

export function createStarterQuizQuestion(
  type: QuestionType = 'multiple_choice',
  points = 2
): QuizQuestion {
  const isChoice = type === 'multiple_choice' || type === 'checkbox';
  return {
    id: `q_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    type,
    prompt: '',
    options: isChoice ? ['Option A', 'Option B', 'Option C', 'Option D'] : [],
    correctAnswers: isChoice ? ['Option A'] : [],
    points,
    required: true,
    feedbackCorrect: '',
    feedbackIncorrect: '',
  };
}

interface QuizEditorPanelProps {
  quiz: QuizDraft;
  onChange: (next: QuizDraft) => void;
  onClear: () => void;
  accessToken: string | null;
  onRequestSignIn: () => void;
  onOpenScript: (payload: {
    title: string;
    category: ScriptCategory;
    summary: string;
    code: string;
  }) => void;
  onRequestConfirm: (config: ConfirmActionConfig) => void;
  onQuizCreated: (link: CreatedQuizLink) => void;
  onToast: (
    type: 'success' | 'error' | 'info',
    title: string,
    detail?: string,
    linkUrl?: string,
    linkLabel?: string
  ) => void;
}

export const QuizEditorPanel: React.FC<QuizEditorPanelProps> = ({
  quiz,
  onChange,
  onClear,
  accessToken,
  onRequestSignIn,
  onOpenScript,
  onRequestConfirm,
  onQuizCreated,
  onToast,
}) => {
  const [questionSearch, setQuestionSearch] = useState('');
  const [syncProgress, setSyncProgress] = useState<string | null>(null);
  const [lastCreatedLink, setLastCreatedLink] = useState<CreatedQuizLink | null>(null);
  const currentTotalPoints = quiz.questions.reduce((acc, q) => acc + (Number(q.points) || 0), 0);
  const [targetTotalInput, setTargetTotalInput] = useState(String(currentTotalPoints));

  useEffect(() => {
    setTargetTotalInput(String(currentTotalPoints));
  }, [currentTotalPoints]);

  const updateQuestion = (id: string, updater: (q: QuizQuestion) => QuizQuestion) => {
    onChange({
      ...quiz,
      questions: quiz.questions.map((q) => (q.id === id ? updater(q) : q)),
    });
  };

  const handleMoveQuestion = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= quiz.questions.length) return;
    const next = [...quiz.questions];
    const [item] = next.splice(index, 1);
    next.splice(target, 0, item);
    onChange({ ...quiz, questions: next });
  };

  const handleDuplicateQuestion = (index: number) => {
    const orig = quiz.questions[index];
    const remaining = Math.max(0, MAX_QUIZ_POINTS - currentTotalPoints);
    const copy: QuizQuestion = {
      ...orig,
      id: `q_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      points: Math.min(orig.points, remaining),
      options: [...orig.options],
      correctAnswers: [...orig.correctAnswers],
    };
    const next = [...quiz.questions];
    next.splice(index + 1, 0, copy);
    onChange({ ...quiz, questions: next });
  };

  const handleDeleteQuestion = (id: string) => {
    onChange({
      ...quiz,
      questions: quiz.questions.filter((q) => q.id !== id),
    });
  };

  const handleAddQuestion = (type: QuestionType) => {
    const remaining = Math.max(0, MAX_QUIZ_POINTS - currentTotalPoints);
    const fallbackPts = Math.min(quiz.questions[0]?.points ?? 2, remaining);
    onChange({
      ...quiz,
      questions: [...quiz.questions, createStarterQuizQuestion(type, fallbackPts)],
    });
  };

  const handleSetAllPoints = (pts: number) => {
    const rawTotal = pts * quiz.questions.length;
    if (rawTotal > MAX_QUIZ_POINTS) {
      onChange({
        ...quiz,
        questions: distributeQuizPoints(quiz.questions, MAX_QUIZ_POINTS),
      });
      onToast(
        'info',
        `Capped at ${MAX_QUIZ_POINTS} total points`,
        `Maximum quiz total is ${MAX_QUIZ_POINTS} pts across ${quiz.questions.length} questions.`
      );
      return;
    }
    onChange({
      ...quiz,
      questions: quiz.questions.map((q) => ({ ...q, points: pts })),
    });
  };

  const handleApplyTotalPoints = () => {
    if (quiz.questions.length === 0) return;
    const parsed = Math.max(
      0,
      Math.min(MAX_QUIZ_POINTS, Math.floor(Number(targetTotalInput) || 0))
    );
    setTargetTotalInput(String(parsed));
    onChange({
      ...quiz,
      questions: distributeQuizPoints(quiz.questions, parsed),
    });
    onToast(
      'success',
      `Quiz set to ${parsed} total points`,
      `Distributed across ${quiz.questions.length} question${quiz.questions.length === 1 ? '' : 's'}.`
    );
  };

  const handleExportAppsScript = () => {
    if (quiz.questions.length === 0) {
      onToast('error', 'Add at least one question before exporting.');
      return;
    }
    const code = generateQuizAppsScript(quiz);
    const totalPts = quiz.questions.reduce((acc, q) => acc + (Number(q.points) || 0), 0);
    onOpenScript({
      title: quiz.title || 'Google Forms Quiz Script',
      category: 'quiz',
      summary: `${quiz.questions.length} questions · ${totalPts} total points · Auto-graded Google Form with student email collection turned off.`,
      code,
    });
  };

  const handleDownloadCsvKey = () => {
    if (quiz.questions.length === 0) return;
    const csv = exportQuizAsCsv(quiz);
    const slug = (quiz.title || 'quiz_answer_key')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_|_$/g, '');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${slug || 'quiz'}_answer_key.csv`;
    a.click();
    URL.revokeObjectURL(url);
    onToast('success', 'CSV answer key downloaded', 'Ready to open in Google Sheets or Excel.');
  };

  const handleCreateGoogleForm = () => {
    if (quiz.questions.length === 0) {
      onToast('error', 'Add at least one question before creating a Google Form.');
      return;
    }
    if (!accessToken) {
      onRequestSignIn();
      return;
    }

    const totalPts = quiz.questions.reduce((acc, q) => acc + (Number(q.points) || 0), 0);

    onRequestConfirm({
      title: 'Create Auto-Graded Google Form?',
      description: `This will create a new Google Form titled "${quiz.title || 'Classroom Quiz'}" in your Google account.`,
      details: [
        `${quiz.questions.length} questions totaling ${totalPts} points`,
        'Quiz mode enabled automatically with your answer keys and feedback',
        'Student email collection is NOT enabled and no response scopes are requested',
      ],
      safetyNote:
        'Privacy guarantee: Chalkline creates the quiz structure only and never reads student submissions or collects student information.',
      confirmLabel: 'Create Google Quiz',
      onConfirm: async () => {
        try {
          const result = await createGoogleQuiz(accessToken, quiz, (msg) =>
            setSyncProgress(msg)
          );
          const link: CreatedQuizLink = {
            formId: result.formId,
            title: quiz.title || 'Classroom Quiz',
            editUrl: result.editUrl,
            responderUri: result.responderUri,
            createdAt: new Date().toISOString(),
          };
          setLastCreatedLink(link);
          onQuizCreated(link);
          onToast(
            'success',
            'Google Quiz created',
            `"${link.title}" is live in your Google Forms.`,
            link.editUrl,
            'Open in Google Forms'
          );
        } catch (err) {
          const msg = err instanceof Error ? err.message : 'Google Forms API error.';
          onToast('error', 'Could not create Google Quiz', msg);
          throw err;
        } finally {
          setSyncProgress(null);
        }
      },
    });
  };

  const totalPoints = quiz.questions.reduce((acc, q) => acc + (Number(q.points) || 0), 0);

  const filteredQuestions = quiz.questions
    .map((q, idx) => ({ q, idx }))
    .filter(({ q }) => {
      const term = questionSearch.trim().toLowerCase();
      if (!term) return true;
      return (
        q.prompt.toLowerCase().includes(term) ||
        q.options.some((o) => o.toLowerCase().includes(term)) ||
        q.correctAnswers.some((a) => a.toLowerCase().includes(term))
      );
    });

  return (
    <div className="space-y-4">
      {syncProgress && (
        <div className="flex items-center gap-3 rounded-xl border border-[#CBE4D7] bg-[#EFF7F3] px-5 py-3.5 text-sm text-[#164232]">
          <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
          <span className="font-medium">{syncProgress}</span>
        </div>
      )}

      {lastCreatedLink && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#CBE4D7] bg-[#EFF7F3] px-5 py-4">
          <div>
            <p className="text-xs font-semibold text-[#164232]">
              Google Form Ready · Auto-grading enabled · Student emails not collected
            </p>
            <p className="mt-0.5 text-sm font-semibold text-[#0F172A]">
              {lastCreatedLink.title}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {isSafeHttpUrl(lastCreatedLink.editUrl) && (
              <a
                href={lastCreatedLink.editUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#1E5641] px-3.5 text-xs font-semibold text-white hover:bg-[#164232] whitespace-nowrap shrink-0"
              >
                <span>Open Quiz Editor</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
            {isSafeHttpUrl(lastCreatedLink.responderUri) && (
              <a
                href={lastCreatedLink.responderUri}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#B7D7C7] bg-white px-3.5 text-xs font-semibold text-[#0F172A] hover:bg-[#F8FAFC] whitespace-nowrap shrink-0"
              >
                <span>Preview Form</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        </div>
      )}

      <section className="rounded-xl border border-[#E2E8F0] bg-white p-4 sm:p-6">
        {/* Header & Primary Export Bar */}
        <div className="flex flex-col gap-4 border-b border-[#E2E8F0] pb-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0 flex-1 space-y-1.5">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[#1E5641]">
              Step 4 · Review, Edit &amp; Export Auto-Graded Quiz
            </p>
            <input
              type="text"
              value={quiz.title}
              onChange={(e) => onChange({ ...quiz, title: e.target.value })}
              placeholder="Quiz Title"
              className="w-full text-lg font-bold tracking-tight text-[#0F172A] focus:outline-none sm:text-xl"
            />
            <input
              type="text"
              value={quiz.description}
              onChange={(e) => onChange({ ...quiz, description: e.target.value })}
              placeholder="Student directions shown at the top of the Google Form"
              className="w-full text-sm text-[#475569] focus:outline-none"
            />
          </div>

          <div className="flex w-full flex-wrap items-center gap-2 lg:w-auto lg:shrink-0">
            <button
              type="button"
              onClick={handleDownloadCsvKey}
              className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3 text-xs font-semibold text-[#334155] transition-colors hover:bg-[#F8FAFC] whitespace-nowrap shrink-0 sm:h-9 sm:flex-initial"
            >
              <Download className="h-3.5 w-3.5" />
              <span>CSV Key</span>
            </button>
            <button
              type="button"
              onClick={handleExportAppsScript}
              className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#1E5641] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#164232] whitespace-nowrap shrink-0 sm:h-9 sm:flex-initial"
            >
              <Code2 className="h-3.5 w-3.5" />
              <span>Google Forms Script (.gs)</span>
            </button>
            <button
              type="button"
              onClick={handleCreateGoogleForm}
              className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3.5 text-xs font-semibold text-[#0F172A] transition-colors hover:bg-[#F8FAFC] whitespace-nowrap shrink-0 sm:h-9 sm:w-auto"
            >
              <Send className="h-3.5 w-3.5 text-[#1E5641]" />
              <span>{accessToken ? 'Create in Google Forms' : 'Sign in to Sync Forms'}</span>
            </button>
          </div>
        </div>

        {/* Editor Toolbar */}
        <div className="mt-4 flex flex-col gap-3 border-b border-[#F1F5F9] pb-4 lg:flex-row lg:flex-wrap lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            <div className="relative w-full sm:w-56">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#94A3B8]" />
              <input
                type="text"
                value={questionSearch}
                onChange={(e) => setQuestionSearch(e.target.value)}
                placeholder="Filter questions..."
                className="h-10 w-full rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] pr-3 pl-8 text-xs text-[#0F172A] focus:border-[#1E5641] focus:bg-white focus:outline-none sm:h-8"
              />
            </div>

            <span className="font-mono text-xs font-medium text-[#0F172A] tabular-nums">
              {quiz.questions.length} Questions · {totalPoints} pts
            </span>

            <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 text-xs text-[#475569] sm:min-h-0">
              <input
                type="checkbox"
                checked={quiz.shuffleQuestions}
                onChange={(e) =>
                  onChange({ ...quiz, shuffleQuestions: e.target.checked })
                }
                className="h-4 w-4 rounded accent-[#1E5641] sm:h-3.5 sm:w-3.5"
              />
              <span>Shuffle order</span>
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <label className="inline-flex items-center gap-1.5 text-[#64748B]">
              <span>Quiz worth:</span>
              <input
                type="number"
                min={0}
                max={MAX_QUIZ_POINTS}
                value={targetTotalInput}
                onChange={(e) => setTargetTotalInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleApplyTotalPoints();
                  }
                }}
                aria-label="Total quiz points"
                className="h-9 w-16 rounded-md border border-[#CBD5E1] bg-white px-2 font-mono text-xs text-[#0F172A] tabular-nums focus:border-[#1E5641] focus:outline-none sm:h-7"
              />
              <span>pts</span>
            </label>
            <button
              type="button"
              onClick={handleApplyTotalPoints}
              className="h-9 rounded-md border border-[#B7D7C7] bg-[#EFF7F3] px-3 text-xs font-semibold text-[#1E5641] transition-colors hover:bg-[#E1F1E9] sm:h-7 sm:px-2.5"
            >
              Apply
            </button>

            <span className="ml-1 hidden text-[#CBD5E1] sm:inline">|</span>
            <div className="flex items-center gap-1.5">
              <span className="text-[#64748B]">Each:</span>
              {[1, 2, 5].map((pts) => (
                <button
                  key={pts}
                  type="button"
                  onClick={() => handleSetAllPoints(pts)}
                  className="h-9 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 font-mono text-xs text-[#334155] tabular-nums hover:border-[#1E5641] hover:text-[#1E5641] sm:h-7 sm:px-2"
                >
                  {pts} pt{pts === 1 ? '' : 's'}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                setLastCreatedLink(null);
                setQuestionSearch('');
                onClear();
              }}
              className="ml-auto py-1 text-xs font-medium text-[#64748B] hover:text-[#DC2626] sm:ml-2 sm:py-0"
            >
              Clear Draft
            </button>
          </div>
        </div>

        {/* Question List */}
        <div className="mt-2 divide-y divide-[#E2E8F0]">
          {filteredQuestions.map(({ q, idx }) => (
            <div key={q.id} className="py-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-xs font-medium text-[#64748B] tabular-nums">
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
                    className="h-8 rounded-md border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 text-xs font-medium text-[#0F172A] focus:border-[#1E5641] focus:outline-none"
                  >
                    {(Object.keys(QUESTION_TYPE_LABELS) as QuestionType[]).map((qt) => (
                      <option key={qt} value={qt}>
                        {QUESTION_TYPE_LABELS[qt]}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                  <label className="inline-flex items-center gap-1.5 text-xs text-[#475569]">
                    <span>Pts</span>
                    <input
                      type="number"
                      min={0}
                      max={Math.max(0, MAX_QUIZ_POINTS - (totalPoints - (Number(q.points) || 0)))}
                      value={q.points}
                      onChange={(e) => {
                        const otherPts = totalPoints - (Number(q.points) || 0);
                        const maxAllowed = Math.max(0, MAX_QUIZ_POINTS - otherPts);
                        const nextPts = Math.max(
                          0,
                          Math.min(maxAllowed, Math.floor(Number(e.target.value) || 0))
                        );
                        updateQuestion(q.id, (prev) => ({
                          ...prev,
                          points: nextPts,
                        }));
                      }}
                      className="h-9 w-16 rounded-md border border-[#CBD5E1] bg-[#F8FAFC] px-2 font-mono text-xs text-[#0F172A] tabular-nums focus:border-[#1E5641] focus:outline-none sm:h-8 sm:w-14"
                    />
                  </label>

                  <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 px-1.5 text-xs text-[#475569] sm:min-h-0">
                    <input
                      type="checkbox"
                      checked={q.required}
                      onChange={(e) =>
                        updateQuestion(q.id, (prev) => ({
                          ...prev,
                          required: e.target.checked,
                        }))
                      }
                      className="h-4 w-4 rounded accent-[#1E5641] sm:h-3.5 sm:w-3.5"
                    />
                    <span>Required</span>
                  </label>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleMoveQuestion(idx, -1)}
                      disabled={idx === 0}
                      aria-label="Move question up"
                      className="flex h-9 w-9 items-center justify-center rounded-md text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A] disabled:opacity-30 sm:h-8 sm:w-8"
                    >
                      <ChevronUp className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMoveQuestion(idx, 1)}
                      disabled={idx === quiz.questions.length - 1}
                      aria-label="Move question down"
                      className="flex h-9 w-9 items-center justify-center rounded-md text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A] disabled:opacity-30 sm:h-8 sm:w-8"
                    >
                      <ChevronDown className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDuplicateQuestion(idx)}
                      aria-label="Duplicate question"
                      className="flex h-9 w-9 items-center justify-center rounded-md text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A] sm:h-8 sm:w-8"
                    >
                      <Copy className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteQuestion(q.id)}
                      aria-label="Delete question"
                      className="flex h-9 w-9 items-center justify-center rounded-md text-[#64748B] hover:bg-[#FEF2F2] hover:text-[#DC2626] sm:h-8 sm:w-8"
                    >
                      <Trash2 className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              <textarea
                value={q.prompt}
                onChange={(e) =>
                  updateQuestion(q.id, (prev) => ({ ...prev, prompt: e.target.value }))
                }
                rows={2}
                placeholder="Enter question prompt..."
                className="mt-3 w-full rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-3.5 py-2.5 text-sm font-medium text-[#0F172A] focus:border-[#1E5641] focus:bg-white focus:outline-none"
              />

              {(q.type === 'multiple_choice' || q.type === 'checkbox') && (
                <div className="mt-3 space-y-2 sm:pl-1">
                  <p className="text-[11px] font-medium text-[#64748B]">
                    Tap the check box beside each option to set the auto-grade answer key:
                  </p>
                  {q.options.map((opt, optIdx) => {
                    const isCorrect = q.correctAnswers.includes(opt);
                    return (
                      <div key={optIdx} className="flex items-center gap-2">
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
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-colors sm:h-6 sm:w-6 sm:rounded-md ${
                            isCorrect
                              ? 'border-[#1E5641] bg-[#1E5641] text-white'
                              : 'border-[#CBD5E1] bg-white text-transparent hover:border-[#1E5641]'
                          }`}
                        >
                          <Check className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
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
                          className={`h-10 min-w-0 flex-1 rounded-lg border px-3 text-sm focus:outline-none sm:h-9 ${
                            isCorrect
                              ? 'border-[#B7D7C7] bg-[#EFF7F3] font-medium text-[#0F172A]'
                              : 'border-[#E2E8F0] bg-white text-[#0F172A] focus:border-[#1E5641]'
                          }`}
                        />

                        {q.options.length > 2 && (
                          <button
                            type="button"
                            onClick={() =>
                              updateQuestion(q.id, (prev) => {
                                const removed = prev.options[optIdx];
                                const nextOpts = prev.options.filter((_, i) => i !== optIdx);
                                const remaining = prev.correctAnswers.filter(
                                  (a) => a !== removed
                                );
                                return {
                                  ...prev,
                                  options: nextOpts,
                                  correctAnswers:
                                    remaining.length > 0
                                      ? remaining
                                      : nextOpts.length > 0
                                      ? [nextOpts[0]]
                                      : [],
                                };
                              })
                            }
                            aria-label="Remove option"
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-[#64748B] hover:bg-[#FEF2F2] hover:text-[#DC2626] sm:h-8 sm:w-8"
                          >
                            <Trash2 className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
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
                          prev.options.length < 26
                            ? `Option ${String.fromCharCode(65 + prev.options.length)}`
                            : `Option ${prev.options.length + 1}`,
                        ],
                      }))
                    }
                    className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-[#1E5641] hover:underline"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add option</span>
                  </button>
                </div>
              )}

              {q.type === 'short_answer' && (
                <div className="mt-3">
                  <label className="block text-[11px] font-medium text-[#64748B]">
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
                          .map((s) => s.replace(/^\s+/, '')),
                      }))
                    }
                    onBlur={() =>
                      updateQuestion(q.id, (prev) => ({
                        ...prev,
                        correctAnswers: prev.correctAnswers
                          .map((s) => s.trim())
                          .filter(Boolean),
                      }))
                    }
                    placeholder="e.g., Chlorophyll, chlorophyll a"
                    className="mt-1 h-9 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-sm text-[#0F172A] focus:border-[#1E5641] focus:outline-none"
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
                  className="h-8 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#1E5641] focus:bg-white focus:outline-none"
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
                    className="h-8 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#1E5641] focus:bg-white focus:outline-none"
                  />
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Bottom Add Bar */}
        <div className="mt-5 flex flex-col gap-3 border-t border-[#E2E8F0] pt-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
            {(
              [
                ['multiple_choice', 'Multiple Choice'],
                ['checkbox', 'Checkboxes'],
                ['short_answer', 'Short Answer'],
                ['paragraph', 'Paragraph'],
              ] as const
            ).map(([qt, label]) => (
              <button
                key={qt}
                type="button"
                onClick={() => handleAddQuestion(qt)}
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-3 text-xs font-semibold text-[#0F172A] hover:border-[#1E5641] hover:bg-white whitespace-nowrap shrink-0 sm:h-9"
              >
                <Plus className="h-3.5 w-3.5 text-[#1E5641]" />
                <span>{label}</span>
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
            <button
              type="button"
              onClick={handleExportAppsScript}
              className="inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-lg bg-[#1E5641] px-3.5 text-xs font-semibold text-white hover:bg-[#164232] whitespace-nowrap shrink-0 sm:h-9 sm:w-auto"
            >
              <Code2 className="h-3.5 w-3.5" />
              <span>Google Forms Script (.gs)</span>
            </button>
            <button
              type="button"
              onClick={handleCreateGoogleForm}
              className="inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3.5 text-xs font-semibold text-[#0F172A] hover:bg-[#F8FAFC] whitespace-nowrap shrink-0 sm:h-9 sm:w-auto"
            >
              <Send className="h-3.5 w-3.5 text-[#1E5641]" />
              <span>{accessToken ? 'Create in Google Forms' : 'Sign in to Sync Forms'}</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
