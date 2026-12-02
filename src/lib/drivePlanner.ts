import type {
  DriveFileItem,
  DriveKeywordRule,
  DriveMovePlanItem,
  DriveStrategy,
} from '../types';

export const DEFAULT_TEACHER_RULES: DriveKeywordRule[] = [
  {
    id: 'rule_assessments',
    keywords: 'quiz, test, exam, assessment, midterm, final, benchmark, exit ticket, rubric',
    targetFolder: '01 Assessments & Quizzes',
  },
  {
    id: 'rule_lessons',
    keywords: 'lesson, slides, lecture, presentation, notes, agenda, bellringer, warm up',
    targetFolder: '02 Lesson Plans & Slides',
  },
  {
    id: 'rule_worksheets',
    keywords: 'worksheet, handout, practice, homework, lab, activity, packet, study guide, reading',
    targetFolder: '03 Worksheets & Handouts',
  },
  {
    id: 'rule_curriculum',
    keywords: 'syllabus, pacing, calendar, curriculum, schedule, standards, scope, template, parent',
    targetFolder: '04 Syllabi & Course Admin',
  },
  {
    id: 'rule_science',
    keywords: 'biology, chemistry, physics, cell, dna, ecosystem, lab report, periodic, science',
    targetFolder: '05 Science Materials',
  },
  {
    id: 'rule_math',
    keywords: 'algebra, geometry, calculus, fraction, equation, graph, math, geometry, statistics',
    targetFolder: '06 Math Materials',
  },
  {
    id: 'rule_ela',
    keywords: 'essay, novel, grammar, vocab, vocabulary, poetry, literature, writing, ela, reading',
    targetFolder: '07 ELA & Writing',
  },
  {
    id: 'rule_history',
    keywords: 'history, civics, government, geography, timeline, primary source, revolution, war',
    targetFolder: '08 History & Social Studies',
  },
];

function getFileExtension(name: string): string {
  const idx = name.lastIndexOf('.');
  return idx >= 0 ? name.slice(idx + 1).toLowerCase() : '';
}

function classifyByFileType(file: DriveFileItem): { folder: string; reason: string } {
  const mime = (file.mimeType || '').toLowerCase();
  const ext = getFileExtension(file.name);

  if (mime.includes('form')) {
    return { folder: '01 Quizzes & Google Forms', reason: 'Google Form or quiz' };
  }
  if (mime.includes('document') || ['doc', 'docx', 'rtf', 'txt', 'md'].includes(ext)) {
    return { folder: '02 Documents & Worksheets', reason: 'Document or text worksheet' };
  }
  if (mime.includes('presentation') || ['ppt', 'pptx', 'key'].includes(ext)) {
    return { folder: '03 Slide Decks', reason: 'Presentation slides' };
  }
  if (mime.includes('spreadsheet') || ['xls', 'xlsx', 'csv', 'tsv'].includes(ext)) {
    return { folder: '04 Spreadsheets & Trackers', reason: 'Spreadsheet or CSV tracker' };
  }
  if (mime.includes('pdf') || ext === 'pdf') {
    return { folder: '05 PDFs & Printable Handouts', reason: 'PDF document' };
  }
  if (mime.startsWith('image/') || mime.startsWith('video/') || mime.startsWith('audio/')) {
    return { folder: '06 Images & Classroom Media', reason: 'Visual, audio, or video media' };
  }
  return { folder: '07 Other Resources', reason: 'General resource file' };
}

function matchKeywordRules(
  fileName: string,
  rules: DriveKeywordRule[]
): { folder: string; matchedKeyword: string } | null {
  const lower = fileName.toLowerCase();
  for (const rule of rules) {
    const cleanTarget = rule.targetFolder.trim().replace(/^\/+|\/+$/g, '');
    if (!cleanTarget) continue;
    const keywords = rule.keywords
      .split(',')
      .map((k) => k.trim().toLowerCase())
      .filter(Boolean);
    for (const kw of keywords) {
      if (lower.includes(kw)) {
        return { folder: cleanTarget, matchedKeyword: kw };
      }
    }
  }
  return null;
}

function classifyByYearAndTerm(file: DriveFileItem): { folder: string; reason: string } {
  const name = file.name;
  const yearMatch = name.match(/\b(20\d{2})(?:\s*[-–]\s*(?:20)?(\d{2}))?\b/);
  let yearLabel = '';
  let yearReason = '';

  if (yearMatch) {
    yearLabel = yearMatch[2] ? `${yearMatch[1]}-${yearMatch[2]}` : yearMatch[1];
    yearReason = `Year "${yearLabel}" found in file name`;
  } else if (file.modifiedTime) {
    const modYear = new Date(file.modifiedTime).getFullYear();
    if (!Number.isNaN(modYear) && modYear >= 2000) {
      yearLabel = String(modYear);
      yearReason = `Grouped by last modified year (${yearLabel})`;
    }
  }
  if (!yearLabel) {
    yearLabel = 'Undated Resources';
    yearReason = 'No year in filename or metadata';
  }

  const unitMatch = name.match(/\b(?:unit|chapter|ch|module|week)\s*0?(\d{1,2})\b/i);
  const termMatch = name.match(/\b(fall|spring|winter|summer|semester\s*[12]|q[1-4]|quarter\s*[1-4])\b/i);

  if (termMatch) {
    const termClean = termMatch[1].replace(/\s+/g, ' ').replace(/^./, (c) => c.toUpperCase());
    return {
      folder: `${yearLabel}/${termClean}`,
      reason: `${yearReason} + term "${termClean}"`,
    };
  }
  if (unitMatch) {
    const unitNum = unitMatch[1].padStart(2, '0');
    return {
      folder: `${yearLabel}/Unit ${unitNum}`,
      reason: `${yearReason} + Unit ${unitNum}`,
    };
  }

  return { folder: yearLabel, reason: yearReason };
}

export function buildDriveMovePlan(
  files: DriveFileItem[],
  options: {
    strategy: DriveStrategy;
    rootFolderName: string;
    useRootPrefix: boolean;
    rules: DriveKeywordRule[];
  }
): DriveMovePlanItem[] {
  const cleanRoot = options.rootFolderName.trim().replace(/^\/+|\/+$/g, '');
  const prefix = options.useRootPrefix && cleanRoot ? `${cleanRoot}/` : '';

  return files.map((file) => {
    let subFolder = 'General Teaching Files';
    let reason = 'Default archive folder';

    if (options.strategy === 'file_type') {
      const res = classifyByFileType(file);
      subFolder = res.folder;
      reason = res.reason;
    } else if (options.strategy === 'year_term') {
      const res = classifyByYearAndTerm(file);
      subFolder = res.folder;
      reason = res.reason;
    } else if (options.strategy === 'subject_keywords') {
      const matched = matchKeywordRules(file.name, options.rules);
      if (matched) {
        subFolder = matched.folder;
        reason = `Matched keyword "${matched.matchedKeyword}"`;
      } else {
        const fallback = classifyByFileType(file);
        subFolder = fallback.folder;
        reason = `No keyword match · ${fallback.reason}`;
      }
    } else {
      // custom_rules
      const matched = matchKeywordRules(file.name, options.rules);
      if (matched) {
        subFolder = matched.folder;
        reason = `Matched custom rule "${matched.matchedKeyword}"`;
      } else {
        subFolder = 'Unsorted / Review';
        reason = 'Did not match custom rules';
      }
    }

    return {
      fileId: file.id,
      fileName: file.name,
      mimeType: file.mimeType,
      currentParentIds: file.parents,
      currentFolderName: file.currentFolderName,
      targetFolderPath: `${prefix}${subFolder}`,
      reason,
      selected: file.canMove && subFolder !== 'Unsorted / Review',
    };
  });
}

export function getFriendlyFileTypeLabel(mimeType: string, fileName: string): string {
  const m = (mimeType || '').toLowerCase();
  if (m.includes('google-apps.document')) return 'Google Doc';
  if (m.includes('google-apps.presentation')) return 'Google Slides';
  if (m.includes('google-apps.spreadsheet')) return 'Google Sheet';
  if (m.includes('google-apps.form')) return 'Google Form';
  if (m.includes('pdf')) return 'PDF';
  if (m.startsWith('image/')) return 'Image';
  const ext = getFileExtension(fileName);
  return ext ? ext.toUpperCase() : 'File';
}
