export type ActiveSection =
  | 'overview'
  | 'quiz'
  | 'slides'
  | 'drive'
  | 'classroom'
  | 'scripts';

export type QuestionType =
  | 'multiple_choice'
  | 'checkbox'
  | 'short_answer'
  | 'paragraph';

export type QuizMode = 'extract' | 'generate';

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
  sourceName: string;
  mode: QuizMode;
  shuffleQuestions: boolean;
  questions: QuizQuestion[];
}

export type SlideLayout =
  | 'title'
  | 'section'
  | 'bullets'
  | 'two_column'
  | 'question'
  | 'summary';

export type SlideThemeId =
  | 'parchment_sage'
  | 'chalkboard_slate'
  | 'academic_navy'
  | 'warm_ivory';

export interface SlideItem {
  id: string;
  layout: SlideLayout;
  heading: string;
  subheading: string;
  bullets: string[];
  rightColumnTitle?: string;
  rightColumnBullets?: string[];
  speakerNotes: string;
}

export interface SlideDeckDraft {
  title: string;
  subtitle: string;
  sourceName: string;
  theme: SlideThemeId;
  slides: SlideItem[];
}

export interface CreatedSlidesLink {
  presentationId: string;
  title: string;
  editUrl: string;
  slideCount: number;
  createdAt: string;
}

export interface ParsedDocument {
  fileName: string;
  fileType: string;
  charCount: number;
  wordCount: number;
  extractedText: string;
  suggestedWorkflow: 'quiz' | 'classroom' | 'slides';
  detectedQuestionsCount: number;
  summary: string;
}

export interface DriveSourceFile {
  id: string;
  name: string;
  mimeType: string;
  modifiedTime?: string;
  webViewLink?: string;
}

export interface DriveFolderItem {
  id: string;
  name: string;
  modifiedTime?: string;
}

export interface DriveFileItem {
  id: string;
  name: string;
  mimeType: string;
  parents: string[];
  currentFolderName: string;
  modifiedTime?: string;
  webViewLink?: string;
  canMove?: boolean;
}

export type DriveStrategy =
  | 'subject_unit'
  | 'file_type'
  | 'academic_term'
  | 'custom';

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
  fromParentIds: string[];
  fromFolderName: string;
  toParentId: string;
  toFolderPath: string;
}

export interface DriveUndoRun {
  runId: string;
  createdAt: string;
  strategyLabel: string;
  rootFolderName: string;
  status: 'applied' | 'reverted';
  revertedAt?: string;
  moves: DriveMoveRecord[];
}

export interface ClassroomMaterial {
  id: string;
  title: string;
  description: string;
  linkUrl: string;
}

export interface ClassroomTopic {
  id: string;
  name: string;
  materials: ClassroomMaterial[];
}

export interface ClassroomBlueprint {
  name: string;
  section: string;
  descriptionHeading: string;
  description: string;
  room: string;
  topics: ClassroomTopic[];
}

export interface TeacherCourseSummary {
  id: string;
  name: string;
  section?: string;
  courseState?: string;
  alternateLink?: string;
}

export interface GeneratedScript {
  id: string;
  title: string;
  category: 'quiz' | 'slides' | 'drive' | 'classroom';
  createdAt: string;
  summary: string;
  code: string;
}

export interface CreatedQuizLink {
  formId: string;
  title: string;
  editUrl: string;
  responderUri: string;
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
