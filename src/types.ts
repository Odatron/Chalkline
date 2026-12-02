export type ActiveSection = 'studio' | 'drive' | 'scripts';

export type ContentFormat = 'quiz' | 'slides' | 'worksheet' | 'lesson';

export type ScriptCategory = 'quiz' | 'slides' | 'worksheet' | 'lesson' | 'drive';

export type QuestionType =
  | 'multiple_choice'
  | 'checkbox'
  | 'short_answer'
  | 'paragraph';

export interface QuizQuestion {
  id: string;
  type: QuestionType;
  prompt: string;
  options: string[];
  correctAnswers: string[];
  points: number;
  required: boolean;
  feedbackCorrect: string;
  feedbackIncorrect: string;
}

export interface QuizDraft {
  title: string;
  description: string;
  shuffleQuestions: boolean;
  questions: QuizQuestion[];
}

export interface SlideItem {
  id: string;
  title: string;
  bullets: string[];
  speakerNotes: string;
}

export interface SlideDeckDraft {
  title: string;
  subtitle: string;
  slides: SlideItem[];
}

export interface WorksheetItem {
  id: string;
  prompt: string;
  answer: string;
}

export interface WorksheetSection {
  id: string;
  heading: string;
  instructions: string;
  items: WorksheetItem[];
}

export interface WorksheetDraft {
  title: string;
  courseLine: string;
  directions: string;
  wordBank: string[];
  sections: WorksheetSection[];
}

export interface LessonPhase {
  id: string;
  name: string;
  minutes: number;
  teacherActions: string;
  studentActions: string;
}

export interface LessonPlanDraft {
  title: string;
  courseUnit: string;
  durationMinutes: number;
  objectives: string[];
  materials: string[];
  phases: LessonPhase[];
  assessment: string;
  differentiation: string;
}

export interface CreatedQuizLink {
  formId: string;
  title: string;
  editUrl: string;
  responderUri: string;
  createdAt: string;
}

export type DriveStrategy = 'file_type' | 'subject_keywords' | 'year_term' | 'custom_rules';

export interface DriveKeywordRule {
  id: string;
  keywords: string;
  targetFolder: string;
}

export interface DriveFileItem {
  id: string;
  name: string;
  mimeType: string;
  parents: string[];
  currentFolderName: string;
  modifiedTime?: string;
  webViewLink?: string;
  canMove: boolean;
}

export interface DriveFolderItem {
  id: string;
  name: string;
}

export interface DriveMovePlanItem {
  fileId: string;
  fileName: string;
  mimeType: string;
  currentParentIds: string[];
  currentFolderName: string;
  targetFolderPath: string;
  reason: string;
  selected: boolean;
}

export interface DriveMoveRecord {
  fileId: string;
  fileName: string;
  previousParentIds: string[];
  newParentId: string;
  targetFolderPath: string;
}

export interface DriveUndoRun {
  runId: string;
  timestamp: string;
  strategyLabel: string;
  movedCount: number;
  status: 'applied' | 'reverted';
  revertedAt?: string;
  moves: DriveMoveRecord[];
}

export interface GeneratedScript {
  id: string;
  title: string;
  category: ScriptCategory;
  summary: string;
  code: string;
  createdAt: string;
}

export interface ConfirmActionConfig {
  title: string;
  description: string;
  details: string[];
  safetyNote: string;
  confirmLabel: string;
  onConfirm: () => Promise<void>;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  detail?: string;
  linkUrl?: string;
  linkLabel?: string;
}
