import React, { useEffect, useState } from 'react';
import {
  Plus,
  Trash2,
  Code2,
  Send,
  GraduationCap,
  Link2,
  Loader2,
  CheckCircle2,
  ExternalLink,
  Sparkles,
  RefreshCw,
  AlertCircle,
  ShieldCheck,
} from 'lucide-react';
import { FileDropzone } from './FileDropzone';
import { DriveFilePicker } from './DriveFilePicker';
import { StudioStepBar } from './StudioStepBar';
import { fetchApiJson } from '../lib/apiClient';
import { generateClassroomAppsScript } from '../lib/appsScriptGenerator';
import {
  createGoogleClassroom,
  listTeacherCourses,
} from '../lib/googleWorkspace';
import type {
  ClassroomBlueprint,
  ConfirmActionConfig,
  CreatedQuizLink,
  CreatedSlidesLink,
  ParsedDocument,
  TeacherCourseSummary,
} from '../types';

interface ClassroomBuilderViewProps {
  accessToken: string | null;
  onRequestSignIn: () => void;
  incomingDoc: ParsedDocument | null;
  onConsumeIncomingDoc: () => void;
  onDocumentLoaded?: (doc: ParsedDocument) => void;
  createdQuizzes: CreatedQuizLink[];
  pendingQuizLink: CreatedQuizLink | null;
  onConsumePendingQuizLink: () => void;
  pendingSlidesLink?: CreatedSlidesLink | null;
  onConsumePendingSlidesLink?: () => void;
  onOpenScript: (payload: {
    title: string;
    category: 'classroom';
    summary: string;
    code: string;
  }) => void;
  onRequestConfirm: (config: ConfirmActionConfig) => void;
  onDraftBadgeChange?: (badge: string | null) => void;
  onToast: (
    type: 'success' | 'error' | 'info',
    title: string,
    detail?: string,
    linkUrl?: string,
    linkLabel?: string
  ) => void;
}

const CLASSROOM_DRAFT_STORAGE_KEY = 'chalkline_draft_classroom_v1';

const DEFAULT_BLUEPRINT: ClassroomBlueprint = {
  name: 'Biology Foundations',
  section: 'Fall Term — Period 2',
  descriptionHeading: 'Course Overview & Unit Materials',
  description:
    'Weekly readings, laboratory preparation guides, and unit review sheets organized by topic.',
  room: 'Room 204',
  topics: [
    {
      id: 'topic_starter_1',
      name: 'Unit 1: Cellular Structure & Function',
      materials: [
        {
          id: 'mat_starter_1',
          title: 'Course Syllabus & Lab Safety Overview',
          description: 'Review weekly pacing, unit topics, and lab expectations.',
          linkUrl: '',
        },
      ],
    },
    {
      id: 'topic_starter_2',
      name: 'Unit 2: Energy & Metabolism',
      materials: [
        {
          id: 'mat_starter_2',
          title: 'Photosynthesis & Respiration Study Guide',
          description: 'Guided vocabulary and diagram reference sheet.',
          linkUrl: '',
        },
      ],
    },
  ],
};

export const ClassroomBuilderView: React.FC<ClassroomBuilderViewProps> = ({
  accessToken,
  onRequestSignIn,
  incomingDoc,
  onConsumeIncomingDoc,
  onDocumentLoaded,
  createdQuizzes,
  pendingQuizLink,
  onConsumePendingQuizLink,
  pendingSlidesLink,
  onConsumePendingSlidesLink,
  onOpenScript,
  onRequestConfirm,
  onDraftBadgeChange,
  onToast,
}) => {
  const [sourceTab, setSourceTab] = useState<'upload' | 'gdrive' | 'paste'>('upload');
  const [blueprint, setBlueprint] = useState<ClassroomBlueprint>(() => {
    try {
      const saved = sessionStorage.getItem(CLASSROOM_DRAFT_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as { blueprint?: ClassroomBlueprint };
        if (parsed.blueprint) return parsed.blueprint;
      }
    } catch {
      // ignore storage errors
    }
    return DEFAULT_BLUEPRINT;
  });
  const [syllabusText, setSyllabusText] = useState('');
  const [syllabusName, setSyllabusName] = useState('');
  const [isDrafting, setIsDrafting] = useState(false);
  const [draftError, setDraftError] = useState<string | null>(null);
  const [hasDrafted, setHasDrafted] = useState(() => {
    try {
      const saved = sessionStorage.getItem(CLASSROOM_DRAFT_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as { hasDrafted?: boolean };
        return Boolean(parsed.hasDrafted);
      }
    } catch {
      // ignore
    }
    return false;
  });
  const [scriptApproved, setScriptApproved] = useState(false);

  useEffect(() => {
    try {
      sessionStorage.setItem(
        CLASSROOM_DRAFT_STORAGE_KEY,
        JSON.stringify({ blueprint, hasDrafted })
      );
    } catch {
      // ignore storage quota errors
    }
    onDraftBadgeChange?.(hasDrafted ? `${blueprint.topics.length} units` : null);
  }, [blueprint, hasDrafted, onDraftBadgeChange]);

  const [buildStep, setBuildStep] = useState<string | null>(null);
  const [createdCourseResult, setCreatedCourseResult] = useState<{
    name: string;
    alternateLink: string;
    topicsCreated: number;
    materialsCreated: number;
  } | null>(null);

  const [existingCourses, setExistingCourses] = useState<TeacherCourseSummary[]>([]);
  const [isLoadingCourses, setIsLoadingCourses] = useState(false);

  const loadExistingCourses = async () => {
    if (!accessToken) return;
    setIsLoadingCourses(true);
    try {
      const list = await listTeacherCourses(accessToken);
      setExistingCourses(list);
    } catch {
      // Non-fatal: teacher may not have Classroom enabled on personal consumer account
    } finally {
      setIsLoadingCourses(false);
    }
  };

  useEffect(() => {
    if (accessToken && existingCourses.length === 0) {
      void loadExistingCourses();
    }
  }, [accessToken]);

  const draftFromSyllabusText = async (text: string, fileName: string) => {
    setDraftError(null);
    if (text.trim().length < 20) {
      setDraftError('Upload a syllabus or paste at least a brief course outline first.');
      return;
    }

    setIsDrafting(true);
    try {
      const data = await fetchApiJson<ClassroomBlueprint>(
        '/api/classroom/draft',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sourceText: text,
            sourceName: fileName || 'Course Syllabus',
            termLabel: blueprint.section,
          }),
        },
        'Could not draft Classroom blueprint.'
      );
      setBlueprint(data);
      setHasDrafted(true);
      setScriptApproved(false);
      onToast(
        'success',
        'Classroom outline ready for review',
        `${data.topics.length} topics extracted from ${fileName || 'your notes'}. Review and approve to build.`
      );
    } catch (err) {
      setDraftError(err instanceof Error ? err.message : 'Unable to parse syllabus.');
    } finally {
      setIsDrafting(false);
    }
  };

  useEffect(() => {
    if (incomingDoc) {
      setSyllabusName(incomingDoc.fileName);
      setSyllabusText(incomingDoc.extractedText);
      setSourceTab('paste');
      onConsumeIncomingDoc();
      void draftFromSyllabusText(incomingDoc.extractedText, incomingDoc.fileName);
    }
  }, [incomingDoc, onConsumeIncomingDoc]);

  useEffect(() => {
    if (pendingQuizLink) {
      setBlueprint((prev) => {
        const topics = [...prev.topics];
        if (topics.length === 0) {
          topics.push({
            id: `topic_${Date.now()}`,
            name: 'Assessments & Quizzes',
            materials: [],
          });
        }
        const first = {
          ...topics[0],
          materials: [
            ...topics[0].materials,
            {
              id: `mat_${Date.now()}`,
              title: pendingQuizLink.title,
              description: 'Google Forms Quiz created in Chalkline.',
              linkUrl: pendingQuizLink.responderUri,
            },
          ],
        };
        topics[0] = first;
        return { ...prev, topics };
      });
      onConsumePendingQuizLink();
      onToast('success', 'Quiz linked to Classroom blueprint', `Attached "${pendingQuizLink.title}" to Topic 1.`);
    }
  }, [pendingQuizLink, onConsumePendingQuizLink]);

  useEffect(() => {
    if (pendingSlidesLink) {
      setBlueprint((prev) => {
        const topics = [...prev.topics];
        if (topics.length === 0) {
          topics.push({
            id: `topic_${Date.now()}`,
            name: 'Lesson Presentations',
            materials: [],
          });
        }
        const first = {
          ...topics[0],
          materials: [
            ...topics[0].materials,
            {
              id: `mat_${Date.now()}`,
              title: pendingSlidesLink.title,
              description: `Google Slides presentation (${pendingSlidesLink.slideCount} slides) created in Chalkline.`,
              linkUrl: pendingSlidesLink.editUrl,
            },
          ],
        };
        topics[0] = first;
        return { ...prev, topics };
      });
      onConsumePendingSlidesLink?.();
      onToast(
        'success',
        'Slides linked to Classroom blueprint',
        `Attached "${pendingSlidesLink.title}" to Topic 1.`
      );
    }
  }, [pendingSlidesLink, onConsumePendingSlidesLink]);

  const handleAddTopic = () => {
    setBlueprint((prev) => ({
      ...prev,
      topics: [
        ...prev.topics,
        {
          id: `topic_${Date.now()}`,
          name: `Unit ${prev.topics.length + 1}: New Topic`,
          materials: [],
        },
      ],
    }));
  };

  const handleRemoveTopic = (topicId: string) => {
    setBlueprint((prev) => ({
      ...prev,
      topics: prev.topics.filter((t) => t.id !== topicId),
    }));
  };

  const handleAddMaterial = (topicId: string, presetQuiz?: CreatedQuizLink) => {
    setBlueprint((prev) => ({
      ...prev,
      topics: prev.topics.map((t) =>
        t.id === topicId
          ? {
              ...t,
              materials: [
                ...t.materials,
                {
                  id: `mat_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
                  title: presetQuiz ? presetQuiz.title : 'New Classwork Material',
                  description: presetQuiz
                    ? 'Auto-graded Google Quiz prepared in Chalkline.'
                    : '',
                  linkUrl: presetQuiz ? presetQuiz.responderUri : '',
                },
              ],
            }
          : t
      ),
    }));
  };

  const handleUpdateMaterial = (
    topicId: string,
    matId: string,
    patch: Partial<{ title: string; description: string; linkUrl: string }>
  ) => {
    setBlueprint((prev) => ({
      ...prev,
      topics: prev.topics.map((t) =>
        t.id === topicId
          ? {
              ...t,
              materials: t.materials.map((m) =>
                m.id === matId ? { ...m, ...patch } : m
              ),
            }
          : t
      ),
    }));
  };

  const handleRemoveMaterial = (topicId: string, matId: string) => {
    setBlueprint((prev) => ({
      ...prev,
      topics: prev.topics.map((t) =>
        t.id === topicId
          ? { ...t, materials: t.materials.filter((m) => m.id !== matId) }
          : t
      ),
    }));
  };

  const totalMaterials = blueprint.topics.reduce(
    (acc, t) => acc + t.materials.length,
    0
  );

  const handleExportScript = () => {
    setScriptApproved(true);
    const code = generateClassroomAppsScript(blueprint);
    onOpenScript({
      title: `Classroom Builder — ${blueprint.name || 'New Course'}`,
      category: 'classroom',
      summary: `${blueprint.topics.length} topics · ${totalMaterials} draft materials · Created in PROVISIONED draft state with zero student rosters.`,
      code,
    });
  };

  const handleBuildInClassroom = () => {
    if (!accessToken) {
      onRequestSignIn();
      return;
    }
    if (!blueprint.name.trim()) {
      onToast('error', 'Course name is required.');
      return;
    }

    onRequestConfirm({
      title: `Create "${blueprint.name}" in Google Classroom?`,
      description: `Chalkline will scaffold a draft course with ${blueprint.topics.length} topic(s) and ${totalMaterials} non-graded classwork material(s).`,
      details: [
        `Course: ${blueprint.name}${blueprint.section ? ` (${blueprint.section})` : ''}`,
        ...blueprint.topics
          .slice(0, 6)
          .map(
            (t) =>
              `${t.name} (${t.materials.length} ${
                t.materials.length === 1 ? 'material' : 'materials'
              })`
          ),
      ],
      safetyNote:
        'Draft-safe & zero student data: The course is created in PROVISIONED state (unpublished) and all materials are saved as DRAFTS. No students are enrolled or contacted.',
      confirmLabel: 'Build Draft Classroom',
      onConfirm: async () => {
        try {
          const result = await createGoogleClassroom(
            accessToken,
            blueprint,
            (step) => setBuildStep(step)
          );
          setBuildStep(null);
          setCreatedCourseResult({
            name: blueprint.name,
            alternateLink: result.alternateLink,
            topicsCreated: result.topicsCreated,
            materialsCreated: result.materialsCreated,
          });
          onToast(
            'success',
            'Draft Google Classroom built',
            `Created ${result.topicsCreated} topics and ${result.materialsCreated} draft materials.`,
            result.alternateLink,
            'Open Google Classroom'
          );
          void loadExistingCourses();
        } catch (err) {
          setBuildStep(null);
          onToast(
            'error',
            'Could not create Google Classroom',
            err instanceof Error ? err.message : 'Google Classroom API error.'
          );
          throw err;
        }
      },
    });
  };

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E4DDD0] pb-5">
        <div>
          <p className="text-xs font-medium text-[#5A6570]">
            Draft Course Scaffolding · Topics &amp; Reference Materials · Zero Student Rosters
          </p>
          <h1 className="mt-1 font-editorial text-3xl font-semibold text-[#1C242B]">
            Google Classroom Builder
          </h1>
        </div>

        <div className="flex items-center gap-2.5">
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
            onClick={handleBuildInClassroom}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#D7CFC1] bg-white px-4 text-xs font-semibold text-[#1C242B] hover:bg-[#F2EDE4] whitespace-nowrap shrink-0"
          >
            <Send className="h-3.5 w-3.5 text-[#2D6A54]" />
            <span>
              {accessToken ? 'Build Directly in Classroom' : 'Sign in to Sync Classroom'}
            </span>
          </button>
        </div>
      </div>

      <StudioStepBar
        currentStep={
          createdCourseResult || scriptApproved
            ? 3
            : hasDrafted || syllabusText.trim().length > 0
            ? 2
            : 1
        }
        labels={['Insert Syllabus or Notes', 'Review Topics & Materials', 'Approve & Build']}
      />

      {isDrafting && (
        <div className="flex items-center gap-3 rounded-xl border border-[#C6DFD1] bg-[#EBF3EF] px-5 py-4 text-sm text-[#235342]">
          <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
          <div>
            <p className="font-semibold">
              Extracting course topics and materials from {syllabusName || 'your syllabus'}...
            </p>
            <p className="text-xs text-[#235342]/80">
              Review the drafted structure on the right and approve when you&apos;re ready to build.
            </p>
          </div>
        </div>
      )}

      {buildStep && (
        <div className="flex items-center gap-3 rounded-xl border border-[#C6DFD1] bg-[#EBF3EF] px-5 py-3.5 text-xs font-semibold text-[#235342]">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span>{buildStep}</span>
        </div>
      )}

      {createdCourseResult && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#C6DFD1] bg-[#EBF3EF] px-5 py-4">
          <div>
            <p className="text-xs font-semibold text-[#235342]">
              Draft Course Ready · {createdCourseResult.topicsCreated} topics ·{' '}
              {createdCourseResult.materialsCreated} draft materials
            </p>
            <p className="mt-0.5 text-sm font-semibold text-[#1C242B]">
              {createdCourseResult.name}
            </p>
          </div>
          <a
            href={createdCourseResult.alternateLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#2D6A54] px-4 text-xs font-semibold text-white hover:bg-[#235342] whitespace-nowrap shrink-0"
          >
            <span>Open in Google Classroom</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      )}

      {/* Syllabus Auto-Import */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-[#E4DDD0] bg-white p-6 lg:col-span-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E4DDD0] pb-4">
            <h2 className="font-editorial text-lg font-semibold text-[#1C242B]">
              Auto-Draft From Syllabus
            </h2>
          </div>

          <p className="mt-3 text-xs text-[#5A6570]">
            Upload a file, grab a syllabus or pacing guide from Google Drive, or paste unit
            notes to populate topics and materials automatically.
          </p>

          <div className="mt-4 flex items-center gap-1 rounded-lg bg-[#F2EDE4] p-1">
            <button
              type="button"
              onClick={() => setSourceTab('upload')}
              className={`flex-1 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                sourceTab === 'upload'
                  ? 'bg-white text-[#1C242B] shadow-xs'
                  : 'text-[#5A6570] hover:text-[#1C242B]'
              }`}
            >
              Upload File
            </button>
            <button
              type="button"
              onClick={() => setSourceTab('gdrive')}
              className={`flex-1 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                sourceTab === 'gdrive'
                  ? 'bg-white text-[#1C242B] shadow-xs'
                  : 'text-[#5A6570] hover:text-[#1C242B]'
              }`}
            >
              Google Drive
            </button>
            <button
              type="button"
              onClick={() => setSourceTab('paste')}
              className={`flex-1 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                sourceTab === 'paste'
                  ? 'bg-white text-[#1C242B] shadow-xs'
                  : 'text-[#5A6570] hover:text-[#1C242B]'
              }`}
            >
              Paste Notes
            </button>
          </div>

          <div className="mt-4">
            {sourceTab === 'upload' && (
              <FileDropzone
                compact
                title="Drop any syllabus, pacing guide, or photo"
                subtitle="PDF, Word, Slides, Excel, images, or notes up to 25 MB"
                onDocumentParsed={(doc) => {
                  setSyllabusName(doc.fileName);
                  setSyllabusText(doc.extractedText);
                  setSourceTab('paste');
                  onDocumentLoaded?.(doc);
                  void draftFromSyllabusText(doc.extractedText, doc.fileName);
                }}
              />
            )}

            {sourceTab === 'gdrive' && (
              <DriveFilePicker
                accessToken={accessToken}
                onRequestSignIn={onRequestSignIn}
                actionLabel="Grab & Draft"
                onFileImported={({ title, text, summary, detectedQuestionsCount }) => {
                  setSyllabusName(title);
                  setSyllabusText(text);
                  setSourceTab('paste');
                  onDocumentLoaded?.({
                    fileName: title,
                    fileType: 'Google Drive',
                    extractedText: text,
                    charCount: text.length,
                    wordCount: text.split(/\s+/).filter(Boolean).length,
                    summary: summary || `Imported "${title}" from Google Drive.`,
                    detectedQuestionsCount: detectedQuestionsCount ?? 0,
                    suggestedWorkflow: 'classroom',
                  });
                  onToast(
                    'info',
                    `Grabbed "${title}" from Drive`,
                    'Extracting course topics and materials for your review...'
                  );
                  void draftFromSyllabusText(text, title);
                }}
              />
            )}

            {sourceTab === 'paste' && (
              <div className="space-y-2.5">
                {syllabusName && (
                  <p className="truncate text-xs font-semibold text-[#1C242B]">
                    Loaded: {syllabusName}
                  </p>
                )}
                <textarea
                  rows={6}
                  value={syllabusText}
                  onChange={(e) => setSyllabusText(e.target.value)}
                  placeholder="Paste unit topics, syllabus text, or schedule notes here..."
                  className="w-full rounded-lg border border-[#D7CFC1] bg-[#FAF8F4] p-3 text-xs leading-relaxed text-[#1C242B] placeholder:text-[#8A949E] focus:border-[#2D6A54] focus:bg-white focus:outline-none"
                />
                {draftError && (
                  <div className="flex items-start gap-2 text-xs text-[#992626]">
                    <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>{draftError}</span>
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => void draftFromSyllabusText(syllabusText, syllabusName)}
                  disabled={isDrafting || syllabusText.trim().length < 20}
                  className="inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-[#D7CFC1] bg-[#FAF8F4] px-3 text-xs font-semibold text-[#1C242B] hover:border-[#2D6A54] hover:bg-white disabled:opacity-50"
                >
                  {isDrafting ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="h-3.5 w-3.5 text-[#2D6A54]" />
                  )}
                  <span>
                    {isDrafting ? 'Extracting Course Structure...' : 'Generate Topics From Notes'}
                  </span>
                </button>
              </div>
            )}
          </div>

          <div className="mt-5 flex items-start gap-2.5 border-t border-[#E4DDD0] pt-4 text-xs text-[#5A6570]">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#2D6A54]" />
            <span>
              Courses are always created as unpublished drafts without any student roster or
              student email access.
            </span>
          </div>
        </div>

        {/* Course Details & Topic Tree Editor */}
        <div className="space-y-6 lg:col-span-7">
          {/* Teacher Review & Approval Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#C6DFD1] bg-[#EBF3EF] px-5 py-4">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#2D6A54]" />
              <div>
                <p className="text-xs font-semibold text-[#1C242B]">
                  {hasDrafted
                    ? 'Draft Ready — Review & Approve'
                    : 'Review Course Blueprint & Approve'}
                </p>
                <p className="mt-0.5 text-[11px] text-[#235342]">
                  Edit topics or materials below, then approve to build via Google Script or sync directly.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleExportScript}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#2D6A54] px-3 text-xs font-semibold text-white hover:bg-[#235342] whitespace-nowrap shrink-0"
              >
                <Code2 className="h-3.5 w-3.5" />
                <span>Approve &amp; Build (.gs)</span>
              </button>
              <button
                type="button"
                onClick={handleBuildInClassroom}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#BDD6C8] bg-white px-3 text-xs font-semibold text-[#235342] hover:bg-[#FAF8F4] whitespace-nowrap shrink-0"
              >
                <Send className="h-3.5 w-3.5" />
                <span>{accessToken ? 'Build Directly' : 'Sync'}</span>
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-[#E4DDD0] bg-white p-6">
            <h2 className="font-editorial text-lg font-semibold text-[#1C242B]">
              Course Details
            </h2>

            <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-[#1C242B]">
                  Course Name
                </label>
                <input
                  type="text"
                  value={blueprint.name}
                  onChange={(e) => setBlueprint({ ...blueprint, name: e.target.value })}
                  placeholder="e.g., AP U.S. History"
                  className="mt-1 h-9 w-full rounded-lg border border-[#D7CFC1] bg-[#FAF8F4] px-3 text-sm text-[#1C242B] focus:border-[#2D6A54] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#1C242B]">
                  Section / Period
                </label>
                <input
                  type="text"
                  value={blueprint.section}
                  onChange={(e) => setBlueprint({ ...blueprint, section: e.target.value })}
                  placeholder="e.g., Fall 2026 — Period 3"
                  className="mt-1 h-9 w-full rounded-lg border border-[#D7CFC1] bg-[#FAF8F4] px-3 text-sm text-[#1C242B] focus:border-[#2D6A54] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#1C242B]">
                  Room (Optional)
                </label>
                <input
                  type="text"
                  value={blueprint.room}
                  onChange={(e) => setBlueprint({ ...blueprint, room: e.target.value })}
                  placeholder="e.g., Lab 112"
                  className="mt-1 h-9 w-full rounded-lg border border-[#D7CFC1] bg-[#FAF8F4] px-3 text-sm text-[#1C242B] focus:border-[#2D6A54] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#1C242B]">
                  Overview Heading
                </label>
                <input
                  type="text"
                  value={blueprint.descriptionHeading}
                  onChange={(e) =>
                    setBlueprint({ ...blueprint, descriptionHeading: e.target.value })
                  }
                  placeholder="Course Overview"
                  className="mt-1 h-9 w-full rounded-lg border border-[#D7CFC1] bg-[#FAF8F4] px-3 text-sm text-[#1C242B] focus:border-[#2D6A54] focus:bg-white focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#1C242B]">
                  Course Description
                </label>
                <textarea
                  rows={2}
                  value={blueprint.description}
                  onChange={(e) =>
                    setBlueprint({ ...blueprint, description: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-[#D7CFC1] bg-[#FAF8F4] p-2.5 text-sm text-[#1C242B] focus:border-[#2D6A54] focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Topics & Materials Builder */}
          <div className="rounded-xl border border-[#E4DDD0] bg-white p-6">
            <div className="flex items-center justify-between border-b border-[#E4DDD0] pb-4">
              <div>
                <h2 className="font-editorial text-lg font-semibold text-[#1C242B]">
                  Topics &amp; Classwork Materials
                </h2>
                <p className="mt-0.5 font-mono text-xs text-[#5A6570] tabular-nums">
                  {blueprint.topics.length} topics · {totalMaterials} draft materials
                </p>
              </div>
              <button
                type="button"
                onClick={handleAddTopic}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#D7CFC1] bg-[#FAF8F4] px-3 text-xs font-semibold text-[#1C242B] hover:border-[#2D6A54] hover:bg-white whitespace-nowrap shrink-0"
              >
                <Plus className="h-3.5 w-3.5 text-[#2D6A54]" />
                <span>Add Topic</span>
              </button>
            </div>

            <div className="mt-4 divide-y divide-[#E4DDD0]">
              {blueprint.topics.map((topic, tIdx) => (
                <div key={topic.id} className="py-5 first:pt-1 last:pb-1">
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-xs text-[#5A6570] tabular-nums">
                      {String(tIdx + 1).padStart(2, '0')}
                    </span>
                    <input
                      type="text"
                      value={topic.name}
                      onChange={(e) =>
                        setBlueprint((prev) => ({
                          ...prev,
                          topics: prev.topics.map((t) =>
                            t.id === topic.id ? { ...t, name: e.target.value } : t
                          ),
                        }))
                      }
                      className="h-9 flex-1 rounded-lg border border-[#D7CFC1] bg-[#FAF8F4] px-3 text-sm font-semibold text-[#1C242B] focus:border-[#2D6A54] focus:bg-white focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveTopic(topic.id)}
                      aria-label="Delete topic"
                      className="flex h-9 w-9 items-center justify-center rounded-lg text-[#5A6570] hover:bg-[#FDF5F5] hover:text-[#B83232]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-3 space-y-2.5 pl-6">
                    {topic.materials.map((mat) => (
                      <div
                        key={mat.id}
                        className="space-y-2 rounded-lg border border-[#E4DDD0] bg-[#FAF8F4] p-3"
                      >
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={mat.title}
                            onChange={(e) =>
                              handleUpdateMaterial(topic.id, mat.id, {
                                title: e.target.value,
                              })
                            }
                            placeholder="Material title"
                            className="h-8 flex-1 rounded-md border border-[#D7CFC1] bg-white px-2.5 text-xs font-semibold text-[#1C242B] focus:border-[#2D6A54] focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => handleRemoveMaterial(topic.id, mat.id)}
                            aria-label="Remove material"
                            className="flex h-8 w-8 items-center justify-center rounded-md text-[#5A6570] hover:text-[#B83232]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          <input
                            type="text"
                            value={mat.description}
                            onChange={(e) =>
                              handleUpdateMaterial(topic.id, mat.id, {
                                description: e.target.value,
                              })
                            }
                            placeholder="Brief teacher note (optional)"
                            className="h-8 rounded-md border border-[#E4DDD0] bg-white px-2.5 text-xs text-[#1C242B] placeholder:text-[#8A949E] focus:border-[#2D6A54] focus:outline-none"
                          />
                          <div className="relative">
                            <Link2 className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#5A6570]" />
                            <input
                              type="url"
                              value={mat.linkUrl}
                              onChange={(e) =>
                                handleUpdateMaterial(topic.id, mat.id, {
                                  linkUrl: e.target.value,
                                })
                              }
                              placeholder="https://... (quiz or resource link)"
                              className="h-8 w-full rounded-md border border-[#E4DDD0] bg-white pl-8 pr-2.5 text-xs text-[#1C242B] placeholder:text-[#8A949E] focus:border-[#2D6A54] focus:outline-none"
                            />
                          </div>
                        </div>
                      </div>
                    ))}

                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() => handleAddMaterial(topic.id)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#2D6A54] hover:underline"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Add material</span>
                      </button>

                      {createdQuizzes.length > 0 && (
                        <select
                          defaultValue=""
                          onChange={(e) => {
                            const found = createdQuizzes.find(
                              (q) => q.formId === e.target.value
                            );
                            if (found) {
                              handleAddMaterial(topic.id, found);
                              e.target.value = '';
                            }
                          }}
                          className="h-7 rounded-md border border-[#D7CFC1] bg-white px-2 text-[11px] font-medium text-[#1C242B] focus:border-[#2D6A54] focus:outline-none"
                        >
                          <option value="">+ Attach created Google Quiz...</option>
                          {createdQuizzes.map((q) => (
                            <option key={q.formId} value={q.formId}>
                              {q.title}
                            </option>
                          ))}
                        </select>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Connected Teacher's Existing Classrooms */}
          {accessToken && (
            <div className="rounded-xl border border-[#E4DDD0] bg-white p-6">
              <div className="flex items-center justify-between border-b border-[#E4DDD0] pb-3">
                <h2 className="font-editorial text-lg font-semibold text-[#1C242B]">
                  Your Existing Google Classrooms
                </h2>
                <button
                  type="button"
                  onClick={() => void loadExistingCourses()}
                  disabled={isLoadingCourses}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2D6A54] hover:underline"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${isLoadingCourses ? 'animate-spin' : ''}`} />
                  <span>Refresh</span>
                </button>
              </div>

              {existingCourses.length === 0 ? (
                <p className="py-5 text-xs text-[#5A6570]">
                  No Google Classroom courses returned for this account yet.
                </p>
              ) : (
                <div className="divide-y divide-[#E4DDD0]">
                  {existingCourses.slice(0, 6).map((c) => (
                    <div
                      key={c.id}
                      className="flex items-center justify-between gap-4 py-3 text-sm"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-medium text-[#1C242B]">{c.name}</p>
                        <p className="text-xs text-[#5A6570]">
                          {c.section || 'No section'} · {c.courseState || 'ACTIVE'}
                        </p>
                      </div>
                      {c.alternateLink && (
                        <a
                          href={c.alternateLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#2D6A54] hover:underline whitespace-nowrap shrink-0"
                        >
                          <GraduationCap className="h-3.5 w-3.5" />
                          <span>Open</span>
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
