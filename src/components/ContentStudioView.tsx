import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CalendarClock,
  Check,
  ClipboardList,
  Copy,
  ExternalLink,
  FileQuestion,
  FileText,
  FolderOpen,
  Loader2,
  Paperclip,
  Plus,
  Presentation,
  Search,
  Upload,
  X,
} from 'lucide-react';
import {
  ALBERTA_COURSES,
  buildAlbertaLessonPrompt,
  buildAlbertaQuizPrompt,
  buildAlbertaSlidesPrompt,
  buildAlbertaWorksheetPrompt,
  getCourseUnitOutcomes,
  getCourseUnitTitles,
  type AlbertaGradeBand,
} from '../lib/albertaCurriculum';
import {
  parseLessonOutput,
  parseSlidesOutput,
  parseWorksheetOutput,
  SAMPLE_LESSON_OUTPUT,
  SAMPLE_SLIDES_OUTPUT,
  SAMPLE_WORKSHEET_OUTPUT,
} from '../lib/contentParsers';
import { listGoogleDocsForImport, readDriveDocAsText } from '../lib/googleWorkspace';
import { generateQuizFromNotes } from '../lib/localQuizGenerator';
import {
  cleanLessonDraftText,
  cleanQuizDraftText,
  cleanSlidesDraftText,
  cleanWorksheetDraftText,
} from '../lib/mathTextCleaner';
import {
  distributeQuizPoints,
  MAX_QUIZ_POINTS,
  parseWorksheetToQuiz,
  readLocalQuizFile,
  SAMPLE_WORKSHEET_TEXT,
} from '../lib/quizParser';
import type {
  ConfirmActionConfig,
  ContentFormat,
  CreatedQuizLink,
  LessonPlanDraft,
  QuestionType,
  QuizDraft,
  ScriptCategory,
  SlideDeckDraft,
  WorksheetDraft,
} from '../types';
import {
  LessonPlanEditorPanel,
  SlidesEditorPanel,
  WorksheetEditorPanel,
} from './ContentEditors';
import { createStarterQuizQuestion, QuizEditorPanel } from './QuizEditorPanel';

interface ContentStudioViewProps {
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

const STORAGE_KEYS = {
  quiz: 'chalkline_quiz_draft_v2',
  slides: 'chalkline_slides_draft_v1',
  worksheet: 'chalkline_worksheet_draft_v1',
  lesson: 'chalkline_lesson_draft_v1',
};

const FORMAT_META: Array<{
  id: ContentFormat;
  label: string;
  outputHint: string;
  actionLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    id: 'quiz',
    label: 'Auto-Graded Quiz',
    outputHint: 'Google Forms · .gs Script · CSV Key',
    actionLabel: 'Build Auto-Graded Quiz',
    icon: FileQuestion,
  },
  {
    id: 'slides',
    label: 'Slide Deck',
    outputHint: 'Google Slides .gs · Printable Handout',
    actionLabel: 'Build Slide Deck',
    icon: Presentation,
  },
  {
    id: 'worksheet',
    label: 'Worksheet & Key',
    outputHint: 'Google Docs .gs · Printable Handout',
    actionLabel: 'Build Worksheet & Key',
    icon: ClipboardList,
  },
  {
    id: 'lesson',
    label: 'Lesson Plan',
    outputHint: 'Google Docs .gs · Timed Plan',
    actionLabel: 'Build Lesson Plan',
    icon: CalendarClock,
  },
];

const READING_LEVELS = [
  'Grade-level standard (matches course)',
  'Accessible / 1–2 grades below (clear, shorter sentences)',
  'Adapted / Simplified reading level (plain language + glossed terms)',
  'Enriched / Academic Honours reading level',
];

const RIGOR_LEVELS = [
  'Balanced (40% recall, 40% application, 20% analysis)',
  'Foundational Check-In (recall & core understanding)',
  'PAT / Diploma Exam Prep (scenario analysis & higher-order thinking)',
  'Review & Practice (varied difficulty, confidence building)',
];

const SLIDE_STYLES = [
  'Direct Instruction + Guided Practice',
  'Inquiry & Classroom Discussion',
  'Unit Review & Key Vocabulary',
  'Lab / Activity Walkthrough',
];

const WORKSHEET_PRESETS = [
  {
    id: 'mixed',
    label: 'Vocabulary + Short Answer + Application',
    sections: ['Part A — Key Vocabulary', 'Part B — Short Answer', 'Part C — Alberta Scenario Application'],
  },
  {
    id: 'guided',
    label: 'Guided Notes + Practice Checks',
    sections: ['Part A — Concept Check & Fill-in-the-Blank', 'Part B — Guided Practice'],
  },
  {
    id: 'reading',
    label: 'Comprehension + Critical Thinking',
    sections: ['Part A — Key Facts & Recall', 'Part B — Analysis & Reflection'],
  },
  {
    id: 'review',
    label: 'Unit Review Stations',
    sections: ['Station 1 — Core Terms', 'Station 2 — Cause & Effect', 'Station 3 — Exam-Style Questions'],
  },
];

const LESSON_MODELS = [
  'Gradual Release (I Do / We Do / You Do)',
  '5E Inquiry Model (Engage, Explore, Explain, Elaborate, Evaluate)',
  'Direct Instruction & Guided Practice',
  'Collaborative Stations / Workshop',
];

function safeLoadStorage<T>(key: string, validator: (val: unknown) => val is T): T | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return validator(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export const ContentStudioView: React.FC<ContentStudioViewProps> = ({
  accessToken,
  onRequestSignIn,
  onOpenScript,
  onRequestConfirm,
  onQuizCreated,
  onToast,
}) => {
  // Active content format
  const [format, setFormat] = useState<ContentFormat>('quiz');

  // Shared Alberta curriculum controls
  const [band, setBand] = useState<AlbertaGradeBand>('high_school');
  const [subjectFilter, setSubjectFilter] = useState<string>('all');
  const [courseId, setCourseId] = useState('ab_soc_10_1');
  const [unitName, setUnitName] = useState('Related Issue 1: Should globalization shape identity?');
  const [customCourse, setCustomCourse] = useState('');
  const [customGrade, setCustomGrade] = useState('Grade 10');
  const [customUnit, setCustomUnit] = useState('');
  const [specificTopicFocus, setSpecificTopicFocus] = useState('');
  const [readingLevel, setReadingLevel] = useState(READING_LEVELS[0]);
  const [ellFriendly, setEllFriendly] = useState(false);

  // Format-specific controls
  // Quiz
  const [quizCount, setQuizCount] = useState(10);
  const [quizTotalPoints, setQuizTotalPoints] = useState(20);
  const [quizPointsInput, setQuizPointsInput] = useState('20');
  const [quizRigor, setQuizRigor] = useState(RIGOR_LEVELS[0]);
  const [quizTypes, setQuizTypes] = useState<QuestionType[]>([
    'multiple_choice',
    'checkbox',
    'short_answer',
  ]);
  const [includeTrueFalse, setIncludeTrueFalse] = useState(true);
  const [scenarioBased, setScenarioBased] = useState(true);
  const [includeFeedback, setIncludeFeedback] = useState(true);

  // Slides
  const [slideCount, setSlideCount] = useState(8);
  const [slideStyle, setSlideStyle] = useState(SLIDE_STYLES[0]);
  const [includeSpeakerNotes, setIncludeSpeakerNotes] = useState(true);
  const [includeChecks, setIncludeChecks] = useState(true);
  const [includeExitTicket, setIncludeExitTicket] = useState(true);

  // Worksheet
  const [worksheetCount, setWorksheetCount] = useState(10);
  const [worksheetPresetId, setWorksheetPresetId] = useState(WORKSHEET_PRESETS[0].id);
  const [includeWordBank, setIncludeWordBank] = useState(true);
  const [includeAnswerKey, setIncludeAnswerKey] = useState(true);

  // Lesson Plan
  const [lessonDuration, setLessonDuration] = useState(60);
  const [lessonModel, setLessonModel] = useState(LESSON_MODELS[0]);
  const [includeDifferentiation, setIncludeDifferentiation] = useState(true);

  // Optional grounding source material (PDF / PPTX / DOCX / Google Drive / pasted notes)
  const [sourceText, setSourceText] = useState('');
  const [sourceLabel, setSourceLabel] = useState('');
  const [sourcePanel, setSourcePanel] = useState<'closed' | 'paste' | 'drive'>('closed');
  const [isReadingFile, setIsReadingFile] = useState(false);
  const [sourceError, setSourceError] = useState<string | null>(null);
  const [driveDocs, setDriveDocs] = useState<
    Array<{ id: string; name: string; mimeType: string; modifiedTime?: string }>
  >([]);
  const [driveSearch, setDriveSearch] = useState('');
  const [isLoadingDrive, setIsLoadingDrive] = useState(false);
  const [importingDocId, setImportingDocId] = useState<string | null>(null);

  // Step 2 & Step 3 states
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [replyByFormat, setReplyByFormat] = useState<Record<ContentFormat, string>>({
    quiz: '',
    slides: '',
    worksheet: '',
    lesson: '',
  });
  const [parseError, setParseError] = useState<string | null>(null);

  // Step 4 drafts (persisted locally — also auto-clean any legacy LaTeX markup on load)
  const [quizDraft, setQuizDraft] = useState<QuizDraft | null>(() => {
    const loaded = safeLoadStorage(
      STORAGE_KEYS.quiz,
      (v): v is QuizDraft =>
        Boolean(v) && typeof v === 'object' && Array.isArray((v as QuizDraft).questions)
    );
    return loaded ? cleanQuizDraftText(loaded) : null;
  });
  const [slidesDraft, setSlidesDraft] = useState<SlideDeckDraft | null>(() => {
    const loaded = safeLoadStorage(
      STORAGE_KEYS.slides,
      (v): v is SlideDeckDraft =>
        Boolean(v) && typeof v === 'object' && Array.isArray((v as SlideDeckDraft).slides)
    );
    return loaded ? cleanSlidesDraftText(loaded) : null;
  });
  const [worksheetDraft, setWorksheetDraft] = useState<WorksheetDraft | null>(() => {
    const loaded = safeLoadStorage(
      STORAGE_KEYS.worksheet,
      (v): v is WorksheetDraft =>
        Boolean(v) && typeof v === 'object' && Array.isArray((v as WorksheetDraft).sections)
    );
    return loaded ? cleanWorksheetDraftText(loaded) : null;
  });
  const [lessonDraft, setLessonDraft] = useState<LessonPlanDraft | null>(() => {
    const loaded = safeLoadStorage(
      STORAGE_KEYS.lesson,
      (v): v is LessonPlanDraft =>
        Boolean(v) && typeof v === 'object' && Array.isArray((v as LessonPlanDraft).phases)
    );
    return loaded ? cleanLessonDraftText(loaded) : null;
  });

  const editorRef = useRef<HTMLDivElement | null>(null);

  // Persist drafts cleanly
  useEffect(() => {
    try {
      if (quizDraft) localStorage.setItem(STORAGE_KEYS.quiz, JSON.stringify(quizDraft));
      else localStorage.removeItem(STORAGE_KEYS.quiz);
    } catch {
      // ignore storage errors
    }
  }, [quizDraft]);

  useEffect(() => {
    try {
      if (slidesDraft) localStorage.setItem(STORAGE_KEYS.slides, JSON.stringify(slidesDraft));
      else localStorage.removeItem(STORAGE_KEYS.slides);
    } catch {
      // ignore storage errors
    }
  }, [slidesDraft]);

  useEffect(() => {
    try {
      if (worksheetDraft)
        localStorage.setItem(STORAGE_KEYS.worksheet, JSON.stringify(worksheetDraft));
      else localStorage.removeItem(STORAGE_KEYS.worksheet);
    } catch {
      // ignore storage errors
    }
  }, [worksheetDraft]);

  useEffect(() => {
    try {
      if (lessonDraft) localStorage.setItem(STORAGE_KEYS.lesson, JSON.stringify(lessonDraft));
      else localStorage.removeItem(STORAGE_KEYS.lesson);
    } catch {
      // ignore storage errors
    }
  }, [lessonDraft]);

  const bandCourses = useMemo(
    () => (band === 'custom' ? [] : ALBERTA_COURSES.filter((c) => c.band === band)),
    [band]
  );

  const availableSubjects = useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];
    for (const c of bandCourses) {
      if (!seen.has(c.subject)) {
        seen.add(c.subject);
        list.push(c.subject);
      }
    }
    return list;
  }, [bandCourses]);

  const filteredBandCourses = useMemo(
    () =>
      subjectFilter === 'all'
        ? bandCourses
        : bandCourses.filter((c) => c.subject === subjectFilter),
    [bandCourses, subjectFilter]
  );

  const groupedBandCourses = useMemo(() => {
    const groups = new Map<string, typeof bandCourses>();
    for (const c of filteredBandCourses) {
      const existing = groups.get(c.subject);
      if (existing) existing.push(c);
      else groups.set(c.subject, [c]);
    }
    return Array.from(groups.entries());
  }, [filteredBandCourses]);

  const selectedCourse = useMemo(
    () => ALBERTA_COURSES.find((c) => c.id === courseId) || null,
    [courseId]
  );

  const unitOutcomes = useMemo(
    () => (band === 'custom' ? [] : getCourseUnitOutcomes(selectedCourse, unitName)),
    [band, selectedCourse, unitName]
  );

  const [selectedOutcomes, setSelectedOutcomes] = useState<string[]>(() => {
    const initialCourse = ALBERTA_COURSES.find((c) => c.id === 'ab_soc_10_1') || null;
    return getCourseUnitOutcomes(
      initialCourse,
      'Related Issue 1: Should globalization shape identity?'
    );
  });

  useEffect(() => {
    setSelectedOutcomes(unitOutcomes);
  }, [unitOutcomes]);

  const toggleOutcome = (outcome: string) => {
    setSelectedOutcomes((prev) =>
      prev.includes(outcome) ? prev.filter((item) => item !== outcome) : [...prev, outcome]
    );
  };

  const handleBandChange = (nextBand: AlbertaGradeBand) => {
    setBand(nextBand);
    setSubjectFilter('all');
    if (nextBand !== 'custom') {
      const first = ALBERTA_COURSES.find((c) => c.band === nextBand);
      if (first) {
        setCourseId(first.id);
        setUnitName(getCourseUnitTitles(first)[0] || '');
      }
    }
  };

  const handleSubjectFilterChange = (nextSubject: string) => {
    setSubjectFilter(nextSubject);
    if (nextSubject !== 'all') {
      const firstMatch = bandCourses.find((c) => c.subject === nextSubject);
      if (firstMatch && selectedCourse?.subject !== nextSubject) {
        setCourseId(firstMatch.id);
        setUnitName(getCourseUnitTitles(firstMatch)[0] || '');
      }
    }
  };

  const handleCourseChange = (nextCourseId: string) => {
    setCourseId(nextCourseId);
    const found = ALBERTA_COURSES.find((c) => c.id === nextCourseId);
    if (found) setUnitName(getCourseUnitTitles(found)[0] || '');
  };

  const toggleQuizType = (qt: QuestionType) => {
    setQuizTypes((prev) => {
      if (prev.includes(qt)) {
        if (prev.length === 1) return prev;
        return prev.filter((item) => item !== qt);
      }
      return [...prev, qt];
    });
  };

  const resolvedCourseName =
    band === 'custom'
      ? customCourse.trim() || 'Alberta Course'
      : selectedCourse?.name || 'Social Studies 10-1';
  const resolvedGrade =
    band === 'custom' ? customGrade.trim() || 'Grade 10' : selectedCourse?.gradeLabel || 'Grade 10';
  const resolvedUnit =
    band === 'custom' ? customUnit.trim() || 'General Unit' : unitName || 'General Unit';
  const resolvedTitleBase = `${resolvedCourseName} — ${resolvedUnit}`;

  const promptText = useMemo(() => {
    const shared = {
      courseName: resolvedCourseName,
      gradeLevel: resolvedGrade,
      unitName: resolvedUnit,
      streamNote: '',
      examNote: band === 'custom' ? undefined : selectedCourse?.examNote,
      targetOutcomes: band === 'custom' ? undefined : selectedOutcomes,
      readingLevel,
      ellFriendly,
      specificTopicFocus,
      sourceNotes: sourceText.trim() ? sourceText : undefined,
    };

    if (format === 'quiz') {
      return buildAlbertaQuizPrompt({
        ...shared,
        cognitiveRigor: quizRigor,
        questionCount: Math.max(3, Math.min(50, quizCount || 10)),
        totalPoints: quizTotalPoints,
        questionTypes: quizTypes,
        includeTrueFalse,
        includeFeedback,
        scenarioBased,
      });
    }

    if (format === 'slides') {
      return buildAlbertaSlidesPrompt({
        ...shared,
        slideCount,
        presentationStyle: slideStyle,
        includeSpeakerNotes,
        includeChecksForUnderstanding: includeChecks,
        includeExitTicket,
      });
    }

    if (format === 'worksheet') {
      const preset =
        WORKSHEET_PRESETS.find((p) => p.id === worksheetPresetId) || WORKSHEET_PRESETS[0];
      return buildAlbertaWorksheetPrompt({
        ...shared,
        sections: preset.sections,
        itemCount: worksheetCount,
        includeWordBank,
        includeAnswerKey,
      });
    }

    return buildAlbertaLessonPrompt({
      ...shared,
      durationMinutes: lessonDuration,
      instructionalModel: lessonModel,
      includeDifferentiation,
    });
  }, [
    format,
    band,
    selectedCourse,
    selectedOutcomes,
    resolvedCourseName,
    resolvedGrade,
    resolvedUnit,
    readingLevel,
    ellFriendly,
    specificTopicFocus,
    sourceText,
    quizRigor,
    quizCount,
    quizTotalPoints,
    quizTypes,
    includeTrueFalse,
    includeFeedback,
    scenarioBased,
    slideCount,
    slideStyle,
    includeSpeakerNotes,
    includeChecks,
    includeExitTicket,
    worksheetCount,
    worksheetPresetId,
    includeWordBank,
    includeAnswerKey,
    lessonDuration,
    lessonModel,
    includeDifferentiation,
  ]);

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(promptText);
      setCopiedPrompt(true);
      onToast(
        'success',
        'Prompt copied',
        'Paste it into Google Gemini or any free AI chat, then paste the reply into Step 3.'
      );
      setTimeout(() => setCopiedPrompt(false), 2000);
    } catch {
      onToast('error', 'Clipboard unavailable', 'Select and copy the prompt text manually.');
    }
  };

  const handleUploadSourceFile = async (file: File | null) => {
    if (!file) return;
    setIsReadingFile(true);
    setSourceError(null);
    try {
      const { text, sourceDetail } = await readLocalQuizFile(file);
      if (!text.trim()) {
        setSourceError('No readable text was found in that file.');
        return;
      }
      const label = sourceDetail ? `${file.name} (${sourceDetail})` : file.name;
      setSourceText(text);
      setSourceLabel(label);
      onToast(
        'success',
        'Source material attached to prompt',
        `Loaded ${label}. Your Step 2 prompt now grounds all output in this file.`
      );
    } catch (err) {
      setSourceError(err instanceof Error ? err.message : 'Could not read that file.');
    } finally {
      setIsReadingFile(false);
    }
  };

  const loadDriveFiles = async (query = driveSearch) => {
    if (!accessToken) return;
    setIsLoadingDrive(true);
    setSourceError(null);
    try {
      const docs = await listGoogleDocsForImport(accessToken, query);
      setDriveDocs(docs);
    } catch (err) {
      setSourceError(err instanceof Error ? err.message : 'Could not list Google Drive files.');
    } finally {
      setIsLoadingDrive(false);
    }
  };

  useEffect(() => {
    if (sourcePanel === 'drive' && accessToken && driveDocs.length === 0) {
      void loadDriveFiles('');
    }
  }, [sourcePanel, accessToken]);

  const handleImportDriveSource = async (doc: {
    id: string;
    name: string;
    mimeType: string;
  }) => {
    if (!accessToken) return;
    setImportingDocId(doc.id);
    setSourceError(null);
    try {
      const text = await readDriveDocAsText(accessToken, doc.id, doc.mimeType);
      setSourceText(text);
      setSourceLabel(`${doc.name} (Google Drive)`);
      setSourcePanel('closed');
      onToast(
        'success',
        'Google Drive file attached',
        `"${doc.name}" is now embedded into your Step 2 prompt.`
      );
    } catch (err) {
      setSourceError(err instanceof Error ? err.message : 'Could not read Drive file.');
    } finally {
      setImportingDocId(null);
    }
  };

  const scrollToEditor = () => {
    setTimeout(() => {
      editorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  };

  const handleBuildContent = (appendQuiz = false) => {
    const raw = replyByFormat[format].trim();
    if (!raw) return;
    setParseError(null);

    if (format === 'quiz') {
      const effectiveCount = Math.max(3, Math.min(50, quizCount || 10));
      const perItemFallback = Math.max(1, Math.round(quizTotalPoints / effectiveCount));
      const parsed = parseWorksheetToQuiz(raw, {
        defaultTitle: `${resolvedTitleBase} Quiz`,
        defaultPoints: perItemFallback,
        targetTotalPoints: appendQuiz ? undefined : quizTotalPoints,
      });
      if (parsed.questions.length === 0) {
        setParseError(
          'No quiz questions detected. Make sure the pasted output has numbered questions (1. ... A. ... B. ...) or Term - Definition lines.'
        );
        return;
      }
      if (appendQuiz && quizDraft) {
        const combined = [...quizDraft.questions, ...parsed.questions];
        const combinedTotal = combined.reduce((acc, q) => acc + q.points, 0);
        const finalQuestions =
          combinedTotal > MAX_QUIZ_POINTS
            ? distributeQuizPoints(combined, MAX_QUIZ_POINTS)
            : combined;
        setQuizDraft({
          ...quizDraft,
          questions: finalQuestions,
        });
        onToast(
          'success',
          `Appended ${parsed.questions.length} questions`,
          combinedTotal > MAX_QUIZ_POINTS
            ? `Points scaled to the ${MAX_QUIZ_POINTS}-point maximum.`
            : 'Added to your quiz draft.'
        );
      } else {
        const builtTotal = parsed.questions.reduce((acc, q) => acc + q.points, 0);
        setQuizDraft(parsed);
        onToast(
          'success',
          `Built quiz (${parsed.questions.length} questions · ${builtTotal} pts)`,
          'Review answer keys below, then export to Google Forms or Apps Script.'
        );
      }
      scrollToEditor();
      return;
    }

    if (format === 'slides') {
      const deck = parseSlidesOutput(raw, resolvedTitleBase);
      if (deck.slides.length === 0) {
        setParseError(
          'No slides detected. Make sure each slide starts with "Slide 1: Title" followed by "- bullet" lines.'
        );
        return;
      }
      setSlidesDraft(deck);
      onToast(
        'success',
        `Built slide deck (${deck.slides.length} content slides)`,
        'Edit slides below, then export a Google Slides script (.gs) or printable handout.'
      );
      scrollToEditor();
      return;
    }

    if (format === 'worksheet') {
      const sheet = parseWorksheetOutput(raw, `${resolvedTitleBase} Worksheet`);
      const count = sheet.sections.reduce((acc, s) => acc + s.items.length, 0);
      if (count === 0) {
        setParseError(
          'No worksheet items detected. Make sure questions are numbered (1., 2., 3.) with optional "Answer:" lines.'
        );
        return;
      }
      setWorksheetDraft(sheet);
      onToast(
        'success',
        `Built worksheet (${count} items)`,
        'Toggle between Student View and Teacher Key below, then export to Google Docs or printable HTML.'
      );
      scrollToEditor();
      return;
    }

    const plan = parseLessonOutput(raw, `${resolvedCourseName}: ${resolvedUnit}`, resolvedTitleBase);
    if (plan.phases.length === 0 && plan.objectives.length === 0) {
      setParseError(
        'No lesson phases detected. Make sure sections use "Objectives:", "Materials:", and "Phase: Name (10 min)".'
      );
      return;
    }
    setLessonDraft(plan);
    onToast(
      'success',
      `Built ${plan.durationMinutes}-minute lesson plan`,
      'Adjust timings and actions below, then export to Google Docs or printable HTML.'
    );
    scrollToEditor();
  };

  const handleGenerateOfflineQuizFromSource = () => {
    if (!sourceText.trim()) return;
    const effectiveCount = Math.max(3, Math.min(50, quizCount || 10));
    const generated = generateQuizFromNotes(sourceText, {
      title: `${resolvedTitleBase} Quiz`,
      targetCount: effectiveCount,
      questionTypes: quizTypes,
      defaultPoints: Math.max(1, Math.round(quizTotalPoints / effectiveCount)),
    });
    if (generated.questions.length === 0) {
      onToast(
        'error',
        'Not enough structured sentences for offline generation',
        'Copy the Step 2 prompt into Google Gemini for full question generation.'
      );
      return;
    }
    const weightedQuestions = distributeQuizPoints(generated.questions, quizTotalPoints);
    const builtTotal = weightedQuestions.reduce((acc, q) => acc + q.points, 0);
    setQuizDraft({ ...generated, questions: weightedQuestions });
    onToast(
      'success',
      `Generated ${weightedQuestions.length} offline quiz questions (${builtTotal} pts)`,
      'Built locally from your attached file without AI.'
    );
    scrollToEditor();
  };

  const handleLoadSampleReply = () => {
    setParseError(null);
    const sampleMap: Record<ContentFormat, string> = {
      quiz: SAMPLE_WORKSHEET_TEXT,
      slides: SAMPLE_SLIDES_OUTPUT,
      worksheet: SAMPLE_WORKSHEET_OUTPUT,
      lesson: SAMPLE_LESSON_OUTPUT,
    };
    setReplyByFormat((prev) => ({ ...prev, [format]: sampleMap[format] }));
  };

  const handleStartBlank = () => {
    setParseError(null);
    if (format === 'quiz') {
      setQuizDraft({
        title: `${resolvedTitleBase} Quiz`,
        description: 'Answer each question carefully.',
        shuffleQuestions: false,
        questions: [createStarterQuizQuestion('multiple_choice', 2)],
      });
    } else if (format === 'slides') {
      setSlidesDraft({
        title: resolvedTitleBase,
        subtitle: `${resolvedGrade} Lesson Deck`,
        slides: [
          {
            id: `slide_${Date.now()}`,
            title: 'Learning Targets',
            bullets: ['Core outcome 1', 'Core outcome 2'],
            speakerNotes: '',
          },
        ],
      });
    } else if (format === 'worksheet') {
      setWorksheetDraft({
        title: `${resolvedTitleBase} Worksheet`,
        courseLine: resolvedCourseName,
        directions: 'Complete each section using your class notes.',
        wordBank: [],
        sections: [
          {
            id: `sec_${Date.now()}`,
            heading: 'Part A — Practice',
            instructions: 'Answer each question clearly.',
            items: [{ id: `item_${Date.now()}`, prompt: '', answer: '' }],
          },
        ],
      });
    } else {
      setLessonDraft({
        title: `${resolvedCourseName}: ${resolvedUnit}`,
        courseUnit: resolvedTitleBase,
        durationMinutes: lessonDuration,
        objectives: [''],
        materials: [''],
        phases: [
          {
            id: `phase_${Date.now()}`,
            name: 'Hook & Warm-Up',
            minutes: 10,
            teacherActions: '',
            studentActions: '',
          },
        ],
        assessment: '',
        differentiation: '',
      });
    }
    scrollToEditor();
  };

  const sourceWordCount = sourceText.trim()
    ? sourceText.trim().split(/\s+/).length
    : 0;

  const activeFormatMeta = FORMAT_META.find((m) => m.id === format) || FORMAT_META[0];
  const currentReply = replyByFormat[format];

  return (
    <div className="mx-auto max-w-5xl space-y-5 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 border-b border-[#E2E8F0] pb-4 sm:flex-row sm:items-end sm:justify-between sm:gap-4 sm:pb-5">
        <div>
          <p className="text-xs font-medium leading-relaxed text-[#64748B]">
            1. Build Curriculum Prompt · 2. Run in Free AI Chat · 3. Convert to Classroom Content
          </p>
          <h1 className="mt-1 text-xl font-bold tracking-tight text-[#0F172A] sm:text-2xl">
            Content Studio
          </h1>
        </div>

        <button
          type="button"
          onClick={handleStartBlank}
          className="inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3.5 text-xs font-semibold text-[#0F172A] transition-colors hover:bg-[#F8FAFC] whitespace-nowrap shrink-0 sm:h-9 sm:w-auto"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Start Blank {activeFormatMeta.label.split(' ')[0]}</span>
        </button>
      </div>

      {/* Format Picker */}
      <div className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4" role="tablist" aria-label="Content format">
        {FORMAT_META.map((item) => {
          const Icon = item.icon;
          const active = format === item.id;
          const hasDraft =
            (item.id === 'quiz' && Boolean(quizDraft)) ||
            (item.id === 'slides' && Boolean(slidesDraft)) ||
            (item.id === 'worksheet' && Boolean(worksheetDraft)) ||
            (item.id === 'lesson' && Boolean(lessonDraft));
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setFormat(item.id);
                setParseError(null);
              }}
              className={`flex min-h-[84px] flex-col items-start rounded-xl border p-3 text-left transition-colors sm:p-3.5 ${
                active
                  ? 'border-[#1E5641] bg-[#EFF7F3]'
                  : 'border-[#E2E8F0] bg-white hover:border-[#CBD5E1] hover:bg-[#F8FAFC]'
              }`}
            >
              <div className="flex w-full items-center justify-between gap-2">
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    active ? 'text-[#1E5641]' : 'text-[#64748B]'
                  }`}
                />
                {hasDraft && (
                  <span className="font-mono text-[10px] font-semibold text-[#1E5641]">
                    DRAFT
                  </span>
                )}
              </div>
              <span
                className={`mt-2 text-sm font-semibold ${
                  active ? 'text-[#164232]' : 'text-[#0F172A]'
                }`}
              >
                {item.label}
              </span>
              <span className="mt-0.5 text-[11px] leading-snug text-[#64748B]">{item.outputHint}</span>
            </button>
          );
        })}
      </div>

      {/* STEP 1 · BUILD PROMPT */}
      <section className="space-y-4 rounded-xl border border-[#E2E8F0] bg-white p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[#1E5641]">
              Step 1 · Configure Your Prompt
            </p>
            <h2 className="mt-0.5 text-base font-semibold text-[#0F172A]">
              Alberta Curriculum, Level &amp; {activeFormatMeta.label} Options
            </h2>
          </div>

          <div className="grid w-full grid-cols-4 gap-1 rounded-lg bg-[#F1F5F9] p-1 sm:flex sm:w-auto sm:flex-wrap sm:items-center">
            {(
              [
                ['elementary', 'K–6'],
                ['junior_high', 'Gr 7–9'],
                ['high_school', 'Gr 10–12'],
                ['custom', 'Custom'],
              ] as const
            ).map(([b, label]) => (
              <button
                key={b}
                type="button"
                onClick={() => handleBandChange(b)}
                className={`flex min-h-[38px] items-center justify-center rounded-md px-2 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 sm:min-h-0 sm:px-2.5 sm:py-1 ${
                  band === b
                    ? 'bg-white text-[#0F172A] shadow-xs'
                    : 'text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Curriculum Row */}
        {band === 'custom' ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="block text-[11px] font-medium text-[#475569]">
                Course / Subject
              </label>
              <input
                type="text"
                value={customCourse}
                onChange={(e) => setCustomCourse(e.target.value)}
                placeholder="e.g., CTS Foods, Band 8, French 9"
                className="mt-1 h-11 w-full rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-3 text-xs text-[#0F172A] focus:border-[#1E5641] focus:bg-white focus:outline-none sm:h-9"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[#475569]">Grade Level</label>
              <input
                type="text"
                value={customGrade}
                onChange={(e) => setCustomGrade(e.target.value)}
                placeholder="e.g., Grade 8"
                className="mt-1 h-11 w-full rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-3 text-xs text-[#0F172A] focus:border-[#1E5641] focus:bg-white focus:outline-none sm:h-9"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[#475569]">Unit / Topic</label>
              <input
                type="text"
                value={customUnit}
                onChange={(e) => setCustomUnit(e.target.value)}
                placeholder="e.g., Kitchen Safety & Sanitation"
                className="mt-1 h-11 w-full rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-3 text-xs text-[#0F172A] focus:border-[#1E5641] focus:bg-white focus:outline-none sm:h-9"
              />
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
            <div className="sm:col-span-3">
              <label htmlFor="studio-subject" className="block text-[11px] font-medium text-[#475569]">
                Subject
              </label>
              <select
                id="studio-subject"
                value={subjectFilter}
                onChange={(e) => handleSubjectFilterChange(e.target.value)}
                className="mt-1 h-11 w-full rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 text-xs font-medium text-[#0F172A] focus:border-[#1E5641] focus:bg-white focus:outline-none sm:h-9"
              >
                <option value="all">All Subjects</option>
                {availableSubjects.map((subj) => (
                  <option key={subj} value={subj}>
                    {subj}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-4">
              <label htmlFor="studio-course" className="block text-[11px] font-medium text-[#475569]">
                Alberta Course
              </label>
              <select
                id="studio-course"
                value={courseId}
                onChange={(e) => handleCourseChange(e.target.value)}
                className="mt-1 h-11 w-full rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 text-xs font-medium text-[#0F172A] focus:border-[#1E5641] focus:bg-white focus:outline-none sm:h-9"
              >
                {subjectFilter === 'all'
                  ? groupedBandCourses.map(([subj, courses]) => (
                      <optgroup key={subj} label={subj}>
                        {courses.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </optgroup>
                    ))
                  : filteredBandCourses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
              </select>
            </div>

            <div className="sm:col-span-5">
              <label htmlFor="studio-unit" className="block text-[11px] font-medium text-[#475569]">
                Unit / Related Issue
              </label>
              <select
                id="studio-unit"
                value={unitName}
                onChange={(e) => setUnitName(e.target.value)}
                className="mt-1 h-11 w-full rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 text-xs font-medium text-[#0F172A] focus:border-[#1E5641] focus:bg-white focus:outline-none sm:h-9"
              >
                {(selectedCourse ? getCourseUnitTitles(selectedCourse) : []).map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        {/* Specific Alberta Outcomes Selector */}
        {band !== 'custom' && unitOutcomes.length > 0 && (
          <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[11px] font-semibold text-[#0F172A]">
                {unitName.startsWith('Full Course')
                  ? 'All Course Outcomes (select any mix across units)'
                  : 'Specific Outcomes in This Unit'}{' '}
                <span className="font-mono font-normal text-[#64748B] tabular-nums">
                  ({selectedOutcomes.length} of {unitOutcomes.length} selected)
                </span>
              </p>
              <div className="flex items-center gap-3 text-xs sm:text-[11px]">
                <button
                  type="button"
                  onClick={() => setSelectedOutcomes(unitOutcomes)}
                  className="py-1 font-semibold text-[#1E5641] hover:underline sm:py-0"
                >
                  Select All
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedOutcomes([])}
                  className="py-1 font-medium text-[#64748B] hover:text-[#0F172A] hover:underline sm:py-0"
                >
                  Clear
                </button>
              </div>
            </div>
            <div className="mt-2.5 grid max-h-64 grid-cols-1 gap-2 overflow-y-auto pr-1 md:grid-cols-2">
              {unitOutcomes.map((outcome) => {
                const checked = selectedOutcomes.includes(outcome);
                return (
                  <label
                    key={outcome}
                    className={`flex min-h-[44px] cursor-pointer items-start gap-2.5 rounded-md border px-3 py-2.5 text-xs leading-snug transition-colors sm:min-h-0 sm:gap-2 sm:px-2.5 sm:py-2 ${
                      checked
                        ? 'border-[#B7D7C7] bg-[#EFF7F3]/80 text-[#0F172A]'
                        : 'border-[#E2E8F0] bg-white text-[#475569] hover:border-[#CBD5E1]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleOutcome(outcome)}
                      className="mt-0.5 h-4 w-4 shrink-0 rounded accent-[#1E5641] sm:h-3.5 sm:w-3.5"
                    />
                    <span>{outcome}</span>
                  </label>
                );
              })}
            </div>
          </div>
        )}

        {/* Shared Reading Level + Specific Focus */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
          <div className="sm:col-span-5">
            <label htmlFor="studio-reading" className="block text-[11px] font-medium text-[#475569]">
              Reading Level
            </label>
            <select
              id="studio-reading"
              value={readingLevel}
              onChange={(e) => setReadingLevel(e.target.value)}
              className="mt-1 h-11 w-full rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 text-xs text-[#0F172A] focus:border-[#1E5641] focus:bg-white focus:outline-none sm:h-9"
            >
              {READING_LEVELS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-7">
            <label htmlFor="studio-focus" className="block text-[11px] font-medium text-[#475569]">
              Specific Topic or Teacher Focus (optional)
            </label>
            <input
              id="studio-focus"
              type="text"
              value={specificTopicFocus}
              onChange={(e) => setSpecificTopicFocus(e.target.value)}
              placeholder="e.g., Focus on natural selection & Alberta wildlife examples; avoid Punnett squares"
              className="mt-1 h-11 w-full rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-3 text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#1E5641] focus:bg-white focus:outline-none sm:h-9"
            />
          </div>
        </div>

        {/* Format-Specific Options */}
        <div className="space-y-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
          {format === 'quiz' && (
            <>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-12">
                <div className="col-span-1 sm:col-span-3">
                  <label htmlFor="quiz-count" className="block text-[11px] font-medium text-[#475569]">
                    Question Count
                  </label>
                  <input
                    id="quiz-count"
                    type="number"
                    min={3}
                    max={50}
                    value={quizCount || ''}
                    onChange={(e) => {
                      const raw = e.target.value;
                      if (raw === '') {
                        setQuizCount(0);
                        return;
                      }
                      const parsed = Math.floor(Number(raw));
                      if (!Number.isNaN(parsed)) {
                        setQuizCount(Math.max(0, Math.min(50, parsed)));
                      }
                    }}
                    onBlur={() => setQuizCount((prev) => Math.max(3, Math.min(50, prev || 10)))}
                    className="mt-1 h-11 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 font-mono text-xs text-[#0F172A] tabular-nums focus:border-[#1E5641] focus:outline-none sm:h-9"
                  />
                </div>
                <div className="col-span-1 sm:col-span-3">
                  <label htmlFor="quiz-points" className="block text-[11px] font-medium text-[#475569]">
                    Total Quiz Points
                  </label>
                  <input
                    id="quiz-points"
                    type="number"
                    min={0}
                    max={MAX_QUIZ_POINTS}
                    value={quizPointsInput}
                    onChange={(e) => {
                      const raw = e.target.value;
                      setQuizPointsInput(raw);
                      if (raw === '') return;
                      const parsed = Math.floor(Number(raw));
                      if (!Number.isNaN(parsed)) {
                        setQuizTotalPoints(Math.max(0, Math.min(MAX_QUIZ_POINTS, parsed)));
                      }
                    }}
                    onBlur={() => {
                      const clamped = Math.max(
                        0,
                        Math.min(MAX_QUIZ_POINTS, Math.floor(Number(quizPointsInput) || 0))
                      );
                      setQuizTotalPoints(clamped);
                      setQuizPointsInput(String(clamped));
                    }}
                    className="mt-1 h-11 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 font-mono text-xs text-[#0F172A] tabular-nums focus:border-[#1E5641] focus:outline-none sm:h-9"
                  />
                </div>
                <div className="col-span-2 sm:col-span-6">
                  <label htmlFor="quiz-rigor" className="block text-[11px] font-medium text-[#475569]">
                    Cognitive Rigor
                  </label>
                  <select
                    id="quiz-rigor"
                    value={quizRigor}
                    onChange={(e) => setQuizRigor(e.target.value)}
                    className="mt-1 h-11 w-full rounded-lg border border-[#CBD5E1] bg-white px-2.5 text-xs text-[#0F172A] focus:border-[#1E5641] focus:outline-none sm:h-9"
                  >
                    {RIGOR_LEVELS.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#334155] sm:gap-x-5 sm:gap-y-2">
                {(
                  [
                    ['multiple_choice', 'Multiple Choice'],
                    ['checkbox', 'Checkboxes'],
                    ['short_answer', 'Short Answer'],
                    ['paragraph', 'Paragraph'],
                  ] as const
                ).map(([qt, label]) => (
                  <label key={qt} className="inline-flex min-h-[36px] cursor-pointer items-center gap-2 sm:min-h-0 sm:gap-1.5">
                    <input
                      type="checkbox"
                      checked={quizTypes.includes(qt)}
                      onChange={() => toggleQuizType(qt)}
                      className="h-4 w-4 rounded accent-[#1E5641] sm:h-3.5 sm:w-3.5"
                    />
                    <span>{label}</span>
                  </label>
                ))}
                <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-2 sm:min-h-0 sm:gap-1.5">
                  <input
                    type="checkbox"
                    checked={includeTrueFalse}
                    onChange={(e) => setIncludeTrueFalse(e.target.checked)}
                    className="h-4 w-4 rounded accent-[#1E5641] sm:h-3.5 sm:w-3.5"
                  />
                  <span>True/False</span>
                </label>
                <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-2 sm:min-h-0 sm:gap-1.5">
                  <input
                    type="checkbox"
                    checked={scenarioBased}
                    onChange={(e) => setScenarioBased(e.target.checked)}
                    className="h-4 w-4 rounded accent-[#1E5641] sm:h-3.5 sm:w-3.5"
                  />
                  <span>PAT / Diploma Scenarios</span>
                </label>
                <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-2 sm:min-h-0 sm:gap-1.5">
                  <input
                    type="checkbox"
                    checked={includeFeedback}
                    onChange={(e) => setIncludeFeedback(e.target.checked)}
                    className="h-4 w-4 rounded accent-[#1E5641] sm:h-3.5 sm:w-3.5"
                  />
                  <span>Answer Feedback</span>
                </label>
                <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-2 sm:min-h-0 sm:gap-1.5">
                  <input
                    type="checkbox"
                    checked={ellFriendly}
                    onChange={(e) => setEllFriendly(e.target.checked)}
                    className="h-4 w-4 rounded accent-[#1E5641] sm:h-3.5 sm:w-3.5"
                  />
                  <span>ELL-Friendly</span>
                </label>
              </div>
            </>
          )}

          {format === 'slides' && (
            <>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                <div className="sm:col-span-3">
                  <label htmlFor="slide-count" className="block text-[11px] font-medium text-[#475569]">
                    Content Slides
                  </label>
                  <input
                    id="slide-count"
                    type="number"
                    min={3}
                    max={20}
                    value={slideCount}
                    onChange={(e) =>
                      setSlideCount(Math.max(3, Math.min(20, Number(e.target.value) || 8)))
                    }
                    className="mt-1 h-11 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 font-mono text-xs text-[#0F172A] tabular-nums focus:border-[#1E5641] focus:outline-none sm:h-9"
                  />
                </div>
                <div className="sm:col-span-9">
                  <label htmlFor="slide-style" className="block text-[11px] font-medium text-[#475569]">
                    Presentation Style
                  </label>
                  <select
                    id="slide-style"
                    value={slideStyle}
                    onChange={(e) => setSlideStyle(e.target.value)}
                    className="mt-1 h-11 w-full rounded-lg border border-[#CBD5E1] bg-white px-2.5 text-xs text-[#0F172A] focus:border-[#1E5641] focus:outline-none sm:h-9"
                  >
                    {SLIDE_STYLES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#334155] sm:gap-x-5 sm:gap-y-2">
                <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-2 sm:min-h-0 sm:gap-1.5">
                  <input
                    type="checkbox"
                    checked={includeSpeakerNotes}
                    onChange={(e) => setIncludeSpeakerNotes(e.target.checked)}
                    className="h-4 w-4 rounded accent-[#1E5641] sm:h-3.5 sm:w-3.5"
                  />
                  <span>Teacher Speaker Notes</span>
                </label>
                <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-2 sm:min-h-0 sm:gap-1.5">
                  <input
                    type="checkbox"
                    checked={includeChecks}
                    onChange={(e) => setIncludeChecks(e.target.checked)}
                    className="h-4 w-4 rounded accent-[#1E5641] sm:h-3.5 sm:w-3.5"
                  />
                  <span>Check-for-Understanding Slides</span>
                </label>
                <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-2 sm:min-h-0 sm:gap-1.5">
                  <input
                    type="checkbox"
                    checked={includeExitTicket}
                    onChange={(e) => setIncludeExitTicket(e.target.checked)}
                    className="h-4 w-4 rounded accent-[#1E5641] sm:h-3.5 sm:w-3.5"
                  />
                  <span>Exit Ticket Wrap-Up</span>
                </label>
                <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-2 sm:min-h-0 sm:gap-1.5">
                  <input
                    type="checkbox"
                    checked={ellFriendly}
                    onChange={(e) => setEllFriendly(e.target.checked)}
                    className="h-4 w-4 rounded accent-[#1E5641] sm:h-3.5 sm:w-3.5"
                  />
                  <span>ELL Vocab Support</span>
                </label>
              </div>
            </>
          )}

          {format === 'worksheet' && (
            <>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                <div className="sm:col-span-3">
                  <label htmlFor="ws-count" className="block text-[11px] font-medium text-[#475569]">
                    Total Items
                  </label>
                  <input
                    id="ws-count"
                    type="number"
                    min={4}
                    max={25}
                    value={worksheetCount}
                    onChange={(e) =>
                      setWorksheetCount(Math.max(4, Math.min(25, Number(e.target.value) || 10)))
                    }
                    className="mt-1 h-11 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 font-mono text-xs text-[#0F172A] tabular-nums focus:border-[#1E5641] focus:outline-none sm:h-9"
                  />
                </div>
                <div className="sm:col-span-9">
                  <label htmlFor="ws-preset" className="block text-[11px] font-medium text-[#475569]">
                    Worksheet Structure
                  </label>
                  <select
                    id="ws-preset"
                    value={worksheetPresetId}
                    onChange={(e) => setWorksheetPresetId(e.target.value)}
                    className="mt-1 h-11 w-full rounded-lg border border-[#CBD5E1] bg-white px-2.5 text-xs text-[#0F172A] focus:border-[#1E5641] focus:outline-none sm:h-9"
                  >
                    {WORKSHEET_PRESETS.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#334155] sm:gap-x-5 sm:gap-y-2">
                <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-2 sm:min-h-0 sm:gap-1.5">
                  <input
                    type="checkbox"
                    checked={includeWordBank}
                    onChange={(e) => setIncludeWordBank(e.target.checked)}
                    className="h-4 w-4 rounded accent-[#1E5641] sm:h-3.5 sm:w-3.5"
                  />
                  <span>Include Word Bank</span>
                </label>
                <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-2 sm:min-h-0 sm:gap-1.5">
                  <input
                    type="checkbox"
                    checked={includeAnswerKey}
                    onChange={(e) => setIncludeAnswerKey(e.target.checked)}
                    className="h-4 w-4 rounded accent-[#1E5641] sm:h-3.5 sm:w-3.5"
                  />
                  <span>Generate Teacher Answer Key</span>
                </label>
                <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-2 sm:min-h-0 sm:gap-1.5">
                  <input
                    type="checkbox"
                    checked={ellFriendly}
                    onChange={(e) => setEllFriendly(e.target.checked)}
                    className="h-4 w-4 rounded accent-[#1E5641] sm:h-3.5 sm:w-3.5"
                  />
                  <span>ELL Scaffolds &amp; Sentence Starters</span>
                </label>
              </div>
            </>
          )}

          {format === 'lesson' && (
            <>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                <div className="sm:col-span-3">
                  <label htmlFor="lesson-dur" className="block text-[11px] font-medium text-[#475569]">
                    Class Duration (min)
                  </label>
                  <select
                    id="lesson-dur"
                    value={lessonDuration}
                    onChange={(e) => setLessonDuration(Number(e.target.value))}
                    className="mt-1 h-11 w-full rounded-lg border border-[#CBD5E1] bg-white px-2.5 font-mono text-xs text-[#0F172A] tabular-nums focus:border-[#1E5641] focus:outline-none sm:h-9"
                  >
                    {[40, 45, 50, 60, 75, 80, 90].map((m) => (
                      <option key={m} value={m}>
                        {m} minutes
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-9">
                  <label htmlFor="lesson-model" className="block text-[11px] font-medium text-[#475569]">
                    Instructional Model
                  </label>
                  <select
                    id="lesson-model"
                    value={lessonModel}
                    onChange={(e) => setLessonModel(e.target.value)}
                    className="mt-1 h-11 w-full rounded-lg border border-[#CBD5E1] bg-white px-2.5 text-xs text-[#0F172A] focus:border-[#1E5641] focus:outline-none sm:h-9"
                  >
                    {LESSON_MODELS.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#334155] sm:gap-x-5 sm:gap-y-2">
                <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-2 sm:min-h-0 sm:gap-1.5">
                  <input
                    type="checkbox"
                    checked={includeDifferentiation}
                    onChange={(e) => setIncludeDifferentiation(e.target.checked)}
                    className="h-4 w-4 rounded accent-[#1E5641] sm:h-3.5 sm:w-3.5"
                  />
                  <span>Differentiation &amp; Extension Plan</span>
                </label>
                <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-2 sm:min-h-0 sm:gap-1.5">
                  <input
                    type="checkbox"
                    checked={ellFriendly}
                    onChange={(e) => setEllFriendly(e.target.checked)}
                    className="h-4 w-4 rounded accent-[#1E5641] sm:h-3.5 sm:w-3.5"
                  />
                  <span>ELL Language Scaffolds</span>
                </label>
              </div>
            </>
          )}
        </div>

        {/* Optional Source Material Attachment Bar */}
        <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <Paperclip className="h-4 w-4 shrink-0 text-[#1E5641]" />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#0F172A]">
                  Ground Prompt in Your Slides, PDF, or Notes{' '}
                  <span className="font-normal text-[#64748B]">(optional · extracted locally)</span>
                </p>
                {sourceText.trim() && (
                  <p className="mt-0.5 truncate text-[11px] font-medium text-[#1E5641]">
                    Attached: {sourceLabel || 'Pasted teacher notes'} ({sourceWordCount.toLocaleString()} words embedded into Step 2)
                  </p>
                )}
              </div>
            </div>

            <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
              <label className="inline-flex h-10 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3 text-xs font-semibold text-[#0F172A] transition-colors hover:border-[#1E5641] hover:text-[#1E5641] whitespace-nowrap shrink-0 sm:h-8 sm:flex-initial">
                {isReadingFile ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[#1E5641]" />
                ) : (
                  <Upload className="h-3.5 w-3.5" />
                )}
                <span className="sm:hidden">{isReadingFile ? 'Reading...' : 'Upload File'}</span>
                <span className="hidden sm:inline">
                  {isReadingFile ? 'Reading...' : 'Upload PDF / PPTX / DOCX'}
                </span>
                <input
                  type="file"
                  accept=".pdf,.pptx,.docx,.txt,.md,.rtf,application/pdf,text/plain"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0] || null;
                    e.target.value = '';
                    void handleUploadSourceFile(f);
                  }}
                />
              </label>

              <button
                type="button"
                onClick={() =>
                  setSourcePanel((prev) => (prev === 'drive' ? 'closed' : 'drive'))
                }
                className={`inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 sm:h-8 sm:flex-initial ${
                  sourcePanel === 'drive'
                    ? 'border-[#1E5641] bg-[#EFF7F3] text-[#164232]'
                    : 'border-[#CBD5E1] bg-white text-[#0F172A] hover:bg-[#F8FAFC]'
                }`}
              >
                <FolderOpen className="h-3.5 w-3.5" />
                <span>Google Drive</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setSourcePanel((prev) => (prev === 'paste' ? 'closed' : 'paste'))
                }
                className={`inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 sm:h-8 sm:flex-initial ${
                  sourcePanel === 'paste'
                    ? 'border-[#1E5641] bg-[#EFF7F3] text-[#164232]'
                    : 'border-[#CBD5E1] bg-white text-[#0F172A] hover:bg-[#F8FAFC]'
                }`}
              >
                <FileText className="h-3.5 w-3.5" />
                <span>{sourceText.trim() ? 'Edit Notes' : 'Paste Notes'}</span>
              </button>

              {sourceText.trim() && (
                <button
                  type="button"
                  onClick={() => {
                    setSourceText('');
                    setSourceLabel('');
                    setSourceError(null);
                  }}
                  aria-label="Remove attached source material"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#64748B] hover:bg-[#FEF2F2] hover:text-[#DC2626] sm:h-8 sm:w-8"
                >
                  <X className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
                </button>
              )}
            </div>
          </div>

          {sourceError && (
            <div
              role="alert"
              className="mt-3 flex items-start gap-2 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs text-[#B91C1C]"
            >
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{sourceError}</span>
            </div>
          )}

          {sourcePanel === 'paste' && (
            <div className="mt-3 space-y-2 border-t border-[#E2E8F0] pt-3">
              <textarea
                value={sourceText}
                onChange={(e) => {
                  setSourceText(e.target.value);
                  if (!sourceLabel) setSourceLabel('Pasted teacher notes');
                }}
                rows={4}
                placeholder="Paste lesson notes, a reading excerpt, or slide text here to embed directly into your Step 2 prompt..."
                className="w-full rounded-lg border border-[#CBD5E1] bg-white p-3 text-xs leading-relaxed text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#1E5641] focus:outline-none"
              />
              {format === 'quiz' && sourceText.trim() && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleGenerateOfflineQuizFromSource}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E5641] hover:underline"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    <span>Or generate a basic quiz offline from these notes (no AI)</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {sourcePanel === 'drive' && (
            <div className="mt-3 space-y-2.5 border-t border-[#E2E8F0] pt-3">
              {!accessToken ? (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#E2E8F0] bg-white px-4 py-3">
                  <p className="text-xs text-[#475569]">
                    Sign in with Google to pull text from your Google Docs, Slides, PDFs, or PowerPoints.
                  </p>
                  <button
                    type="button"
                    onClick={onRequestSignIn}
                    className="inline-flex h-8 items-center rounded-lg bg-[#1E5641] px-3 text-xs font-semibold text-white hover:bg-[#164232] whitespace-nowrap shrink-0"
                  >
                    Sign in with Google
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-2">
                    <div className="relative flex-1">
                      <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#94A3B8]" />
                      <input
                        type="text"
                        value={driveSearch}
                        onChange={(e) => setDriveSearch(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') void loadDriveFiles(driveSearch);
                        }}
                        placeholder="Search Google Docs, Slides, PDFs, or PowerPoints..."
                        className="h-8 w-full rounded-lg border border-[#CBD5E1] bg-white pr-3 pl-8 text-xs text-[#0F172A] focus:border-[#1E5641] focus:outline-none"
                      />
                    </div>
                    <button
                      type="button"
                      disabled={isLoadingDrive}
                      onClick={() => void loadDriveFiles(driveSearch)}
                      className="inline-flex h-8 items-center rounded-lg border border-[#CBD5E1] bg-white px-3 text-xs font-semibold text-[#0F172A] hover:bg-[#F8FAFC] whitespace-nowrap shrink-0"
                    >
                      {isLoadingDrive ? 'Searching...' : 'Search'}
                    </button>
                  </div>

                  {isLoadingDrive ? (
                    <div className="space-y-1.5">
                      {[0, 1].map((n) => (
                        <div key={n} className="h-9 animate-pulse rounded-md bg-[#E2E8F0]/60" />
                      ))}
                    </div>
                  ) : driveDocs.length === 0 ? (
                    <p className="py-3 text-center text-xs text-[#64748B]">
                      No matching Docs, Slides, or PDFs found in your Drive.
                    </p>
                  ) : (
                    <div className="max-h-48 divide-y divide-[#F1F5F9] overflow-auto rounded-lg border border-[#E2E8F0] bg-white">
                      {driveDocs.map((doc) => (
                        <div
                          key={doc.id}
                          className="flex items-center justify-between gap-3 px-3 py-2 hover:bg-[#F8FAFC]"
                        >
                          <span className="truncate text-xs font-medium text-[#0F172A]">
                            {doc.name}
                          </span>
                          <button
                            type="button"
                            disabled={importingDocId === doc.id}
                            onClick={() => void handleImportDriveSource(doc)}
                            className="inline-flex h-7 items-center rounded-md border border-[#CBD5E1] bg-white px-2.5 text-[11px] font-semibold text-[#0F172A] hover:border-[#1E5641] hover:text-[#1E5641] disabled:opacity-50 whitespace-nowrap shrink-0"
                          >
                            {importingDocId === doc.id ? 'Reading...' : 'Attach'}
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {format === 'quiz' && sourceText.trim() && sourcePanel === 'closed' && (
            <div className="mt-2 flex justify-end border-t border-[#E2E8F0] pt-2">
              <button
                type="button"
                onClick={handleGenerateOfflineQuizFromSource}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E5641] hover:underline"
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>Generate a basic quiz offline from this file (no AI)</span>
              </button>
            </div>
          )}
        </div>
      </section>

      {/* STEP 2 & STEP 3 SIDE-BY-SIDE */}
      <div className="grid grid-cols-1 gap-4 sm:gap-5 lg:grid-cols-2">
        {/* STEP 2 · COPY PROMPT */}
        <section className="flex flex-col rounded-xl border border-[#E2E8F0] bg-white p-4 sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#1E5641]">
                Step 2 · Copy This Prompt Into Any Free AI Chat
              </p>
              <p className="mt-0.5 text-xs text-[#64748B]">
                Pre-formatted so Chalkline converts the reply into a ready-to-use{' '}
                {activeFormatMeta.label.toLowerCase()}.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void handleCopyPrompt()}
              className="inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-lg bg-[#1E5641] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#164232] whitespace-nowrap shrink-0 sm:h-9 sm:w-auto"
            >
              {copiedPrompt ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copiedPrompt ? 'Copied!' : 'Copy Prompt'}</span>
            </button>
          </div>

          <textarea
            readOnly
            value={promptText}
            rows={9}
            aria-label="Generated AI prompt"
            className="mt-3 w-full flex-1 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3 font-mono text-xs leading-relaxed text-[#1E293B] focus:outline-none sm:text-[11px]"
          />

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#F1F5F9] pt-3 text-xs">
            <a
              href="https://gemini.google.com/app"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[36px] items-center gap-1.5 font-semibold text-[#1E5641] hover:underline sm:min-h-0"
            >
              <span>Open Google Gemini</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <span className="text-[11px] text-[#64748B]">
              Works with Gemini, ChatGPT, Claude, or Copilot
            </span>
          </div>
        </section>

        {/* STEP 3 · PASTE REPLY & CONVERT */}
        <section className="flex flex-col rounded-xl border border-[#E2E8F0] bg-white p-4 sm:p-5">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#1E5641]">
                Step 3 · Paste AI Reply &rarr; Turn Into Usable Content
              </p>
              <p className="mt-0.5 text-xs text-[#64748B]">
                Paste the generated output below to unlock the interactive editor and one-click export.
              </p>
            </div>
            <button
              type="button"
              onClick={handleLoadSampleReply}
              className="self-start py-1 text-xs font-semibold text-[#1E5641] hover:underline whitespace-nowrap shrink-0 sm:py-0"
            >
              Load sample output
            </button>
          </div>

          <textarea
            value={currentReply}
            onChange={(e) => {
              const val = e.target.value;
              setReplyByFormat((prev) => ({ ...prev, [format]: val }));
              setParseError(null);
            }}
            rows={9}
            placeholder={
              format === 'quiz'
                ? 'Paste the AI quiz output here (numbered questions, A–D options, Answer: lines, and optional Feedback: lines)...'
                : format === 'slides'
                ? 'Paste the AI slide deck outline here (Slide 1: Title, - bullets, Speaker Notes: ...)...'
                : format === 'worksheet'
                ? 'Paste the AI worksheet output here (Directions:, Word Bank:, Section:, numbered items, and Answer: lines)...'
                : 'Paste the AI lesson plan output here (Objectives:, Materials:, Phase: Name (10 min), Teacher:, Students:)...'
            }
            className="mt-3 w-full flex-1 rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] p-3 font-mono text-xs leading-relaxed text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#1E5641] focus:bg-white focus:outline-none"
          />

          {parseError && (
            <div
              role="alert"
              className="mt-3 flex items-start gap-2 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs text-[#B91C1C]"
            >
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{parseError}</span>
            </div>
          )}

          <div className="mt-3 flex flex-col-reverse gap-2 border-t border-[#F1F5F9] pt-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-end">
            {format === 'quiz' && quizDraft && (
              <button
                type="button"
                disabled={!currentReply.trim()}
                onClick={() => handleBuildContent(true)}
                className="inline-flex h-11 w-full items-center justify-center rounded-lg border border-[#CBD5E1] bg-white px-3.5 text-xs font-semibold text-[#0F172A] transition-colors hover:bg-[#F8FAFC] disabled:opacity-50 whitespace-nowrap shrink-0 sm:h-9 sm:w-auto"
              >
                Append to Quiz
              </button>
            )}
            <button
              type="button"
              disabled={!currentReply.trim()}
              onClick={() => handleBuildContent(false)}
              className="inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-lg bg-[#1E5641] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#164232] disabled:opacity-50 whitespace-nowrap shrink-0 sm:h-9 sm:w-auto"
            >
              <span>{activeFormatMeta.actionLabel}</span>
            </button>
          </div>
        </section>
      </div>

      {/* STEP 4 · INTERACTIVE EDITOR & EXPORT */}
      <div ref={editorRef} />
      {format === 'quiz' && quizDraft && (
        <QuizEditorPanel
          quiz={quizDraft}
          onChange={setQuizDraft}
          onClear={() => setQuizDraft(null)}
          accessToken={accessToken}
          onRequestSignIn={onRequestSignIn}
          onOpenScript={onOpenScript}
          onRequestConfirm={onRequestConfirm}
          onQuizCreated={onQuizCreated}
          onToast={onToast}
        />
      )}

      {format === 'slides' && slidesDraft && (
        <SlidesEditorPanel
          deck={slidesDraft}
          onChange={setSlidesDraft}
          onClear={() => setSlidesDraft(null)}
          onOpenScript={onOpenScript}
          onToast={onToast}
        />
      )}

      {format === 'worksheet' && worksheetDraft && (
        <WorksheetEditorPanel
          sheet={worksheetDraft}
          onChange={setWorksheetDraft}
          onClear={() => setWorksheetDraft(null)}
          onOpenScript={onOpenScript}
          onToast={onToast}
        />
      )}

      {format === 'lesson' && lessonDraft && (
        <LessonPlanEditorPanel
          plan={lessonDraft}
          onChange={setLessonDraft}
          onClear={() => setLessonDraft(null)}
          onOpenScript={onOpenScript}
          onToast={onToast}
        />
      )}
    </div>
  );
};
