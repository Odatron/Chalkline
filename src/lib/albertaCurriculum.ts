import type { QuestionType } from '../types';
import { ALBERTA_CTS_COURSES } from './albertaCoursesCTS';
import {
  ALBERTA_HIGH_SCHOOL_COURSES,
  type AlbertaCourse,
  type AlbertaGradeBand,
  type AlbertaUnit,
} from './albertaCoursesHighSchool';
import { ALBERTA_K9_COURSES } from './albertaCoursesK9';

export type { AlbertaCourse, AlbertaGradeBand, AlbertaUnit };

export const ALBERTA_COURSES: AlbertaCourse[] = [
  ...ALBERTA_K9_COURSES,
  ...ALBERTA_HIGH_SCHOOL_COURSES,
  ...ALBERTA_CTS_COURSES,
];

export function getFullCourseUnitTitle(course: AlbertaCourse): string {
  if (course.name.includes('Diploma') || course.examNote?.includes('Diploma')) {
    return 'Full Course / Diploma Prep';
  }
  if (course.name.includes('PAT') || course.examNote?.includes('PAT')) {
    return 'Full Course / PAT Practice';
  }
  return 'Full Course / Cumulative Review';
}

export function getCourseUnitTitles(course: AlbertaCourse): string[] {
  return [...course.units.map((u) => u.title), getFullCourseUnitTitle(course)];
}

function shortUnitTag(unitTitle: string): string {
  const colonIdx = unitTitle.indexOf(':');
  if (colonIdx > 0 && colonIdx <= 34) {
    return unitTitle.slice(0, colonIdx).trim();
  }
  return unitTitle.length <= 32 ? unitTitle : `${unitTitle.slice(0, 30).trim()}…`;
}

export function getCourseUnitOutcomes(
  course: AlbertaCourse | null,
  unitTitle: string
): string[] {
  if (!course) return [];

  const exactUnit = course.units.find((u) => u.title === unitTitle);
  if (exactUnit) return exactUnit.outcomes;

  if (
    unitTitle === getFullCourseUnitTitle(course) ||
    unitTitle.startsWith('Full Course')
  ) {
    const allOutcomes: string[] = [];
    for (const unit of course.units) {
      const tag = shortUnitTag(unit.title);
      for (const outcome of unit.outcomes) {
        allOutcomes.push(`${tag} — ${outcome}`);
      }
    }
    return allOutcomes;
  }

  return course.units[0]?.outcomes || [];
}

export interface AlbertaPromptConfig {
  courseName: string;
  gradeLevel: string;
  unitName: string;
  streamNote: string;
  examNote?: string;
  targetOutcomes?: string[];
  readingLevel: string;
  cognitiveRigor: string;
  questionCount: number;
  totalPoints?: number;
  questionTypes: QuestionType[];
  includeTrueFalse: boolean;
  includeFeedback: boolean;
  ellFriendly: boolean;
  scenarioBased: boolean;
  specificTopicFocus: string;
  sourceNotes?: string;
}

const QUESTION_TYPE_DESCRIPTIONS: Record<QuestionType, string> = {
  multiple_choice: 'Multiple Choice (4 options A–D, exactly 1 correct answer)',
  checkbox:
    'Multi-Select Checkboxes (4–5 options A–E, 2–3 correct answers; include "(Select all that apply)" in the prompt)',
  short_answer: 'Short Answer (1–3 concise acceptable terms/phrases separated by semicolons)',
  paragraph: 'Written / Paragraph Response (open-ended synthesis question with a brief grading rubric note)',
};

function formatTargetOutcomeLines(outcomes?: string[]): string[] {
  const clean = (outcomes || []).map((o) => o.trim()).filter(Boolean);
  if (clean.length === 0) return [];
  if (clean.length === 1) {
    return [`- Target Alberta Outcome: ${clean[0]}`];
  }
  return [
    `- Target Alberta Specific Outcomes (cover ONLY these outcomes):`,
    ...clean.map((o) => `  • ${o}`),
  ];
}

function appendSourceMaterialBlock(lines: string[], sourceNotes?: string): void {
  if (!sourceNotes || sourceNotes.trim().length === 0) return;
  const trimmedNotes = sourceNotes.trim();
  const MAX_CHARS = 24000;
  const clipped = trimmedNotes.length > MAX_CHARS;
  lines.push(
    '',
    `GROUND ALL CONTENT IN THESE TEACHER CLASS MATERIALS (slides, PDF, or notes — stay faithful to the concepts taught below):`,
    '---',
    clipped
      ? `${trimmedNotes.slice(0, MAX_CHARS)}\n[...excerpt trimmed at ${MAX_CHARS.toLocaleString()} characters...]`
      : trimmedNotes,
    '---'
  );
}

export function buildAlbertaQuizPrompt(config: AlbertaPromptConfig): string {
  const typeLines = config.questionTypes.map((qt) => `- ${QUESTION_TYPE_DESCRIPTIONS[qt]}`);
  if (config.includeTrueFalse) {
    typeLines.push(
      '- True / False (prefix prompt with "True or False:" and provide Answer: True or Answer: False)'
    );
  }

  const lines: string[] = [
    `You are an experienced Alberta K–12 curriculum specialist and classroom teacher.`,
    `Create a ready-to-use quiz aligned strictly to the Alberta Program of Studies with the following specifications:`,
    '',
    `CURRICULUM & AUDIENCE:`,
    `- Alberta Course: ${config.courseName}${config.streamNote ? ` (${config.streamNote})` : ''}`,
    `- Grade Level: ${config.gradeLevel}`,
    `- Unit: ${config.unitName}`,
    ...formatTargetOutcomeLines(config.targetOutcomes),
    ...(config.specificTopicFocus.trim()
      ? [`- Specific Teacher Focus / Exclusions: ${config.specificTopicFocus.trim()}`]
      : []),
    `- Reading Level: ${config.readingLevel}`,
    `- Cognitive Rigor: ${config.cognitiveRigor}`,
    ...(config.examNote ? [`- Assessment Alignment: ${config.examNote}`] : []),
    '',
    `QUIZ STRUCTURE:`,
    `- Total Questions: Exactly ${config.questionCount} distinct, non-repetitive questions`,
    ...(typeof config.totalPoints === 'number'
      ? [`- Total Quiz Value: ${config.totalPoints} points total`]
      : []),
    `- Include a balanced mix of ONLY these question formats:`,
    ...typeLines,
    `- Write clear, fair distractors with no "all of the above" or trick wording.`,
    ...(config.ellFriendly
      ? [
          `- ELL & Accessibility Support: Keep sentence structure direct and clear, define non-target academic words in context, and avoid idioms or unnecessary wordiness while preserving Alberta curriculum accuracy.`,
        ]
      : []),
    ...(config.scenarioBased
      ? [
          `- Context & Application: Include realistic classroom scenarios, data snippets, or brief quotes/case examples where appropriate (similar to Alberta PAT / Diploma questions).`,
        ]
      : []),
    `- PRIVACY RULE: Never include questions asking for student names, student emails, student IDs, or personal information.`,
    `- MATH & SYMBOLS RULE: Never use LaTeX or dollar-sign math markup (no $45^\\circ$, no \\frac{}{}, no \\sqrt{}). Write clean plain-text Unicode symbols directly (e.g., 45°, x², √16, 3/4, H₂O, θ, π, ×, ÷, ≤, ≥, →) so Google Forms displays them cleanly.`,
    '',
    `REQUIRED OUTPUT FORMAT (CRITICAL — follow this exact plain-text layout so Chalkline imports it into Google Forms automatically):`,
    `- Put the quiz title on Line 1 (plain text, no markdown bolding or bullets).`,
    `- Number every question as "1.", "2.", "3.", etc.`,
    `- For Multiple Choice and Checkboxes, list choices on separate lines starting with "A.", "B.", "C.", "D."`,
    `- Put the answer key right below each question as "Answer: B" (or "Answer: A, C" for Checkboxes, or "Answer: Chlorophyll; chlorophyll a" for Short Answer).`,
    ...(config.includeFeedback
      ? [
          `- Put a concise 1-sentence explanation or rubric note right after the Answer line starting with "Feedback: ".`,
        ]
      : [
          `- Do not include extra commentary, introductions, or closing remarks outside the quiz.`,
        ]),
    '',
    `EXAMPLE FORMAT:`,
    `${config.courseName} — ${config.unitName} Quiz`,
    '',
    `1. Sample multiple choice question stem?`,
    `A. First distractor`,
    `B. Correct choice`,
    `C. Second distractor`,
    `D. Third distractor`,
    `Answer: B`,
    ...(config.includeFeedback
      ? [`Feedback: Brief one-sentence explanation of why B is correct.`]
      : []),
  ];

  appendSourceMaterialBlock(lines, config.sourceNotes);
  return lines.join('\n');
}

export interface AlbertaSlidesPromptConfig {
  courseName: string;
  gradeLevel: string;
  unitName: string;
  streamNote: string;
  examNote?: string;
  targetOutcomes?: string[];
  readingLevel: string;
  slideCount: number;
  presentationStyle: string;
  includeSpeakerNotes: boolean;
  includeChecksForUnderstanding: boolean;
  includeExitTicket: boolean;
  ellFriendly: boolean;
  specificTopicFocus: string;
  sourceNotes?: string;
}

export function buildAlbertaSlidesPrompt(config: AlbertaSlidesPromptConfig): string {
  const lines: string[] = [
    `You are an experienced Alberta K–12 curriculum specialist and classroom teacher.`,
    `Create a ready-to-teach classroom slide deck aligned strictly to the Alberta Program of Studies:`,
    '',
    `CURRICULUM & AUDIENCE:`,
    `- Alberta Course: ${config.courseName}${config.streamNote ? ` (${config.streamNote})` : ''}`,
    `- Grade Level: ${config.gradeLevel}`,
    `- Unit: ${config.unitName}`,
    ...formatTargetOutcomeLines(config.targetOutcomes),
    ...(config.specificTopicFocus.trim()
      ? [`- Specific Teacher Focus / Exclusions: ${config.specificTopicFocus.trim()}`]
      : []),
    `- Reading Level: ${config.readingLevel}`,
    `- Instructional Style: ${config.presentationStyle}`,
    ...(config.examNote ? [`- Stream / Curriculum Note: ${config.examNote}`] : []),
    '',
    `SLIDE DECK STRUCTURE:`,
    `- Total Slides: Exactly ${config.slideCount} slides (Slide 1 should introduce the lesson & learning targets)`,
    `- Keep each slide crisp and readable for projection: 3 to 5 concise bullet points per slide (under 15 words per bullet).`,
    ...(config.includeChecksForUnderstanding
      ? [
          `- Include 1–2 "Check for Understanding" discussion or quick-practice slides midway through the deck.`,
        ]
      : []),
    ...(config.includeExitTicket
      ? [`- Make the final slide a quick "Exit Ticket / Wrap-Up" reflection prompt.`]
      : []),
    ...(config.ellFriendly
      ? [
          `- ELL Support: Highlight key academic vocabulary terms with brief plain-language definitions on the slides.`,
        ]
      : []),
    `- PRIVACY RULE: Never ask for student emails, student IDs, or personal student data.`,
    `- MATH & SYMBOLS RULE: Never use LaTeX or dollar-sign math markup (no $45^\\circ$, no \\frac{}{}, no \\sqrt{}). Write clean plain-text Unicode symbols directly (e.g., 45°, x², √16, 3/4, H₂O, θ, π, ×, ÷, ≤, ≥, →) so Google Slides displays them cleanly.`,
    '',
    `REQUIRED OUTPUT FORMAT (CRITICAL — follow this exact plain-text layout so Chalkline turns it into Google Slides automatically):`,
    `- Line 1: Deck Title (plain text, no markdown # symbols)`,
    `- Line 2: Subtitle: <Course & Unit subtitle>`,
    `- Start every slide on its own line with "Slide 1: <Slide Title>", "Slide 2: <Slide Title>", etc.`,
    `- List every bullet point starting with "- "`,
    ...(config.includeSpeakerNotes
      ? [`- End each slide with a teacher talking-points line starting with "Speaker Notes: "`]
      : [`- Omit extra commentary outside the slide blocks.`]),
    '',
    `EXAMPLE FORMAT:`,
    `${config.courseName} — ${config.unitName}`,
    `Subtitle: ${config.gradeLevel} Lesson Deck`,
    '',
    `Slide 1: Lesson Goals & Key Question`,
    `- Understand the core outcomes for ${config.unitName}`,
    `- Connect concepts to real-world Alberta examples`,
    `- Key Question: Why does this concept matter today?`,
    ...(config.includeSpeakerNotes
      ? [
          `Speaker Notes: Open with a 2-minute think-pair-share before reviewing the learning targets.`,
        ]
      : []),
  ];

  appendSourceMaterialBlock(lines, config.sourceNotes);
  return lines.join('\n');
}

export interface AlbertaWorksheetPromptConfig {
  courseName: string;
  gradeLevel: string;
  unitName: string;
  streamNote: string;
  examNote?: string;
  targetOutcomes?: string[];
  readingLevel: string;
  sections: string[];
  itemCount: number;
  includeWordBank: boolean;
  includeAnswerKey: boolean;
  ellFriendly: boolean;
  specificTopicFocus: string;
  sourceNotes?: string;
}

export function buildAlbertaWorksheetPrompt(config: AlbertaWorksheetPromptConfig): string {
  const lines: string[] = [
    `You are an experienced Alberta K–12 curriculum specialist and classroom teacher.`,
    `Create a printable student worksheet and teacher answer key aligned strictly to the Alberta Program of Studies:`,
    '',
    `CURRICULUM & AUDIENCE:`,
    `- Alberta Course: ${config.courseName}${config.streamNote ? ` (${config.streamNote})` : ''}`,
    `- Grade Level: ${config.gradeLevel}`,
    `- Unit: ${config.unitName}`,
    ...formatTargetOutcomeLines(config.targetOutcomes),
    ...(config.specificTopicFocus.trim()
      ? [`- Specific Teacher Focus / Exclusions: ${config.specificTopicFocus.trim()}`]
      : []),
    `- Reading Level: ${config.readingLevel}`,
    ...(config.examNote ? [`- Stream / Curriculum Note: ${config.examNote}`] : []),
    '',
    `WORKSHEET STRUCTURE:`,
    `- Approximate Total Items: ${config.itemCount} items organized across these sections: ${config.sections.join(', ')}`,
    ...(config.includeWordBank
      ? [`- Include a Word Bank line of 6–10 key vocabulary terms at the top of the worksheet.`]
      : []),
    ...(config.ellFriendly
      ? [
          `- ELL & Accessibility Support: Use clear, direct instructions, sentence starters where helpful, and student-friendly formatting.`,
        ]
      : []),
    `- PRIVACY RULE: Do not include fields requesting student emails, student IDs, or personal data.`,
    `- MATH & SYMBOLS RULE: Never use LaTeX or dollar-sign math markup (no $45^\\circ$, no \\frac{}{}, no \\sqrt{}). Write clean plain-text Unicode symbols directly (e.g., 45°, x², √16, 3/4, H₂O, θ, π, ×, ÷, ≤, ≥, →) so Google Docs and printed handouts display them cleanly.`,
    '',
    `REQUIRED OUTPUT FORMAT (CRITICAL — follow this exact plain-text layout so Chalkline formats the Student Handout & Teacher Key automatically):`,
    `- Line 1: Worksheet Title (plain text)`,
    `- Line 2: Directions: <1–2 sentence student instructions>`,
    ...(config.includeWordBank
      ? [`- Line 3: Word Bank: term 1, term 2, term 3, ...`]
      : []),
    `- Start each worksheet section with "Section: <Section Title>" followed optionally by "Instructions: <Brief directions>"`,
    `- Number every question/item as "1.", "2.", "3.", etc.`,
    ...(config.includeAnswerKey
      ? [
          `- Immediately below each numbered item, put the teacher answer on a line starting with "Answer: "`,
        ]
      : []),
    `- Do not add conversational intro or outro text.`,
    '',
    `EXAMPLE FORMAT:`,
    `${config.courseName} — ${config.unitName} Practice Worksheet`,
    `Directions: Use your class notes to complete each section carefully.`,
    ...(config.includeWordBank ? [`Word Bank: Adaptation, Variation, Ecosystem, Niche`] : []),
    '',
    `Section: Part A — Key Vocabulary`,
    `Instructions: Fill in each blank using the word bank.`,
    `1. The specific role an organism plays in its habitat is called its ________.`,
    ...(config.includeAnswerKey ? [`Answer: Niche`] : []),
  ];

  appendSourceMaterialBlock(lines, config.sourceNotes);
  return lines.join('\n');
}

export interface AlbertaLessonPromptConfig {
  courseName: string;
  gradeLevel: string;
  unitName: string;
  streamNote: string;
  examNote?: string;
  targetOutcomes?: string[];
  readingLevel: string;
  durationMinutes: number;
  instructionalModel: string;
  includeDifferentiation: boolean;
  ellFriendly: boolean;
  specificTopicFocus: string;
  sourceNotes?: string;
}

export function buildAlbertaLessonPrompt(config: AlbertaLessonPromptConfig): string {
  const lines: string[] = [
    `You are an experienced Alberta K–12 curriculum specialist and classroom teacher.`,
    `Create a practical, ready-to-teach lesson plan aligned strictly to the Alberta Program of Studies:`,
    '',
    `CURRICULUM & AUDIENCE:`,
    `- Alberta Course: ${config.courseName}${config.streamNote ? ` (${config.streamNote})` : ''}`,
    `- Grade Level: ${config.gradeLevel}`,
    `- Unit: ${config.unitName}`,
    ...formatTargetOutcomeLines(config.targetOutcomes),
    ...(config.specificTopicFocus.trim()
      ? [`- Specific Teacher Focus / Exclusions: ${config.specificTopicFocus.trim()}`]
      : []),
    `- Class Duration: ${config.durationMinutes} minutes`,
    `- Instructional Model: ${config.instructionalModel}`,
    `- Student Reading / Language Level: ${config.readingLevel}`,
    ...(config.examNote ? [`- Stream / Curriculum Note: ${config.examNote}`] : []),
    ...(config.ellFriendly
      ? [
          `- ELL Support: Include concrete visual/language scaffolds and sentence frames in the lesson steps.`,
        ]
      : []),
    `- PRIVACY RULE: Never require tools that collect personal student information.`,
    `- MATH & SYMBOLS RULE: Never use LaTeX or dollar-sign math markup (no $45^\\circ$, no \\frac{}{}, no \\sqrt{}). Write clean plain-text Unicode symbols directly (e.g., 45°, x², √16, 3/4, H₂O, θ, π, ×, ÷, ≤, ≥, →) so Google Docs displays them cleanly.`,
    '',
    `REQUIRED OUTPUT FORMAT (CRITICAL — follow this exact plain-text layout so Chalkline formats it into a clean editable Lesson Plan & Google Doc):`,
    `- Line 1: Lesson Title (plain text)`,
    `- Objectives: (list 2–4 Alberta-aligned learning objectives starting with "- ")`,
    `- Materials: (list needed materials starting with "- ")`,
    `- Break the ${config.durationMinutes}-minute class into 4–5 timed phases using this exact structure:`,
    `  Phase: <Phase Name> (<minutes> min)`,
    `  Teacher: <Concise teacher actions / modeling / prompts>`,
    `  Students: <Concise student tasks / discussion / practice>`,
    `- Assessment: <Formative check or exit ticket>`,
    ...(config.includeDifferentiation
      ? [
          `- Differentiation: <Scaffolds for developing/ELL learners and an extension for early finishers>`,
        ]
      : []),
    `- Do not include extra intro or closing chatter outside this structure.`,
    '',
    `EXAMPLE FORMAT:`,
    `${config.courseName}: Exploring ${config.unitName}`,
    '',
    `Objectives:`,
    `- Explain key concepts of ${config.unitName} using Alberta curriculum vocabulary`,
    `- Apply concepts to a realistic scenario`,
    '',
    `Materials:`,
    `- Slide deck or whiteboard`,
    `- Printed student practice sheet`,
    '',
    `Phase: Hook & Activating Prior Knowledge (10 min)`,
    `Teacher: Present a brief real-world question and facilitate a 2-minute think-pair-share.`,
    `Students: Discuss initial predictions with a partner and share one idea with the class.`,
    '',
    `Assessment: 3-minute exit ticket checking the main learning target.`,
    ...(config.includeDifferentiation
      ? [
          `Differentiation: Provide vocabulary word bank and sentence stems for ELL students; offer an extension analysis prompt for early finishers.`,
        ]
      : []),
  ];

  appendSourceMaterialBlock(lines, config.sourceNotes);
  return lines.join('\n');
}
