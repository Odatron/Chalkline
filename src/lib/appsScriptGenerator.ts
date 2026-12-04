import type {
  DriveKeywordRule,
  DriveMovePlanItem,
  DriveStrategy,
  LessonPlanDraft,
  QuizDraft,
  SlideDeckDraft,
  WorksheetDraft,
} from '../types';

function escapeJs(value: string): string {
  return JSON.stringify(value ?? '')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

function sanitizeCommentLine(value: string): string {
  return (value ?? '')
    .replace(/[\r\n]+/g, ' ')
    .replace(/\*\//g, '* /')
    .trim();
}

function safeJsonScript(value: unknown): string {
  return JSON.stringify(value, null, 2)
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029')
    .replace(/<\/script/gi, '<\\/script');
}

function sanitizeFormSingleLine(value: string): string {
  return (value ?? '')
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function sanitizeFormMultiline(value: string): string {
  return (value ?? '')
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim();
}

/**
 * Generates a self-contained Google Apps Script (.gs) that creates an auto-graded
 * Google Form Quiz with zero student email collection and zero API keys required.
 */
export function generateQuizAppsScript(quiz: QuizDraft): string {
  const safeTitle = sanitizeFormSingleLine(quiz.title || 'Classroom Quiz') || 'Classroom Quiz';
  const safeTitleComment = sanitizeCommentLine(safeTitle);
  const safeDescription = sanitizeFormMultiline(quiz.description || '');

  const serializedQuestions = quiz.questions.map((q, idx) => {
    const prompt = sanitizeFormSingleLine(q.prompt) || `Question ${idx + 1}`;
    const points = Math.max(0, Math.round(Number(q.points) || 0));
    const isChoice = q.type === 'multiple_choice' || q.type === 'checkbox';

    let options: string[] = [];
    let correctIndices: number[] = [];

    if (isChoice) {
      const seen = new Set<string>();
      for (const rawOpt of q.options) {
        const cleaned = sanitizeFormSingleLine(rawOpt);
        if (!cleaned) continue;
        const key = cleaned.toLowerCase();
        if (seen.has(key)) continue;
        seen.add(key);
        options.push(cleaned);
      }
      if (options.length < 2) {
        options = ['Option A', 'Option B'];
      }

      const normalizedAnswers = new Set(
        q.correctAnswers.map((a) => sanitizeFormSingleLine(a).toLowerCase()).filter(Boolean)
      );

      options.forEach((opt, optIdx) => {
        if (normalizedAnswers.has(opt.toLowerCase())) {
          if (q.type === 'multiple_choice' && correctIndices.length >= 1) {
            return;
          }
          correctIndices.push(optIdx);
        }
      });
    }

    const expectedShortAnswers =
      q.type === 'short_answer'
        ? q.correctAnswers.map((a) => sanitizeFormSingleLine(a)).filter(Boolean)
        : [];

    const feedbackCorrect = sanitizeFormMultiline(q.feedbackCorrect || '');
    const feedbackIncorrect = sanitizeFormMultiline(q.feedbackIncorrect || '');

    return {
      type: q.type,
      prompt,
      required: Boolean(q.required),
      points,
      options,
      correctIndices,
      expectedShortAnswers,
      feedbackCorrect,
      feedbackIncorrect,
    };
  });

  return `/**
 * Chalkline — Auto-Graded Google Forms Quiz Script
 * Title: ${safeTitleComment}
 * Questions: ${serializedQuestions.length}
 * Privacy: Collects ZERO student emails and requests zero student response data.
 *
 * How to run (free, no API key required):
 * 1. Go to https://script.google.com and click "New project".
 * 2. Paste this entire file into Code.gs and click Save.
 * 3. Select "createChalklineQuiz" and click Run.
 * 4. Open Execution Log at the bottom for your Quiz Editor & Live Form URLs.
 */

var QUIZ_CONFIG = ${safeJsonScript({
    title: safeTitle,
    description: safeDescription,
    shuffleQuestions: Boolean(quiz.shuffleQuestions),
    questions: serializedQuestions,
  })};

function cleanFormText_(text) {
  return String(text || '')
    .replace(/[\\r\\n\\t]+/g, ' ')
    .replace(/[\\u0000-\\u001F\\u007F]/g, '')
    .replace(/\\s{2,}/g, ' ')
    .trim();
}

function createChalklineQuiz() {
  var form = FormApp.create(QUIZ_CONFIG.title || 'Classroom Quiz');
  form.setIsQuiz(true);
  if (QUIZ_CONFIG.description) {
    form.setDescription(QUIZ_CONFIG.description);
  }

  // Some school Google Workspace domains enforce email/limit settings at the admin level.
  try { form.setCollectEmail(false); } catch (e) {}
  try { form.setLimitOneResponsePerUser(false); } catch (e) {}
  try { form.setShuffleQuestions(Boolean(QUIZ_CONFIG.shuffleQuestions)); } catch (e) {}

  var questions = QUIZ_CONFIG.questions || [];
  for (var i = 0; i < questions.length; i++) {
    var q = questions[i];
    var title = cleanFormText_(q.prompt) || ('Question ' + (i + 1));
    var pts = Math.max(0, Math.round(Number(q.points) || 0));

    if (q.type === 'multiple_choice' || q.type === 'checkbox') {
      var item = q.type === 'checkbox'
        ? form.addCheckboxItem()
        : form.addMultipleChoiceItem();

      item.setTitle(title);
      item.setRequired(Boolean(q.required));

      // Deduplicate and clean options strictly for Google Forms
      var seen = {};
      var cleanOpts = [];
      var correctMap = {};
      var rawIndices = q.correctIndices || [];
      for (var c = 0; c < rawIndices.length; c++) {
        correctMap[rawIndices[c]] = true;
      }

      var optEntries = [];
      var rawOpts = q.options || [];
      for (var j = 0; j < rawOpts.length; j++) {
        var optText = cleanFormText_(rawOpts[j]);
        if (!optText) continue;
        var key = optText.toLowerCase();
        if (seen[key]) continue;
        seen[key] = true;
        cleanOpts.push(optText);
        optEntries.push({ text: optText, isCorrect: Boolean(correctMap[j]) });
      }

      if (optEntries.length < 2) {
        optEntries = [
          { text: 'Option A', isCorrect: false },
          { text: 'Option B', isCorrect: false }
        ];
        cleanOpts = ['Option A', 'Option B'];
      }

      var hasCorrect = false;
      for (var k = 0; k < optEntries.length; k++) {
        if (optEntries[k].isCorrect) {
          hasCorrect = true;
          break;
        }
      }

      // Set choices BEFORE points & feedback to avoid Forms state-validation errors
      try {
        var choices = [];
        for (var m = 0; m < optEntries.length; m++) {
          choices.push(
            hasCorrect
              ? item.createChoice(optEntries[m].text, optEntries[m].isCorrect)
              : item.createChoice(optEntries[m].text)
          );
        }
        item.setChoices(choices);
      } catch (choiceErr) {
        Logger.log('Q' + (i + 1) + ' choice key fallback: ' + choiceErr.message);
        item.setChoiceValues(cleanOpts);
      }

      if (pts > 0) {
        try { item.setPoints(pts); } catch (ptErr) {
          Logger.log('Q' + (i + 1) + ' points note: ' + ptErr.message);
        }
      }

      if (hasCorrect && q.feedbackCorrect) {
        try {
          item.setFeedbackForCorrect(
            FormApp.createFeedback().setText(q.feedbackCorrect).build()
          );
        } catch (fbErr) {}
      }
      if (hasCorrect && q.feedbackIncorrect) {
        try {
          item.setFeedbackForIncorrect(
            FormApp.createFeedback().setText(q.feedbackIncorrect).build()
          );
        } catch (fbErr2) {}
      }
    } else if (q.type === 'short_answer') {
      var textItem = form.addTextItem();
      textItem.setTitle(title);
      textItem.setRequired(Boolean(q.required));
      if (pts > 0) {
        try { textItem.setPoints(pts); } catch (e) {}
      }
      var noteParts = [];
      if (q.expectedShortAnswers && q.expectedShortAnswers.length > 0) {
        noteParts.push('Expected answer(s): ' + q.expectedShortAnswers.join(', '));
      }
      if (q.feedbackCorrect) {
        noteParts.push(q.feedbackCorrect);
      }
      if (noteParts.length > 0) {
        try {
          textItem.setGeneralFeedback(
            FormApp.createFeedback().setText(noteParts.join(' · ')).build()
          );
        } catch (e) {}
      }
    } else {
      var paraItem = form.addParagraphTextItem();
      paraItem.setTitle(title);
      paraItem.setRequired(Boolean(q.required));
      if (pts > 0) {
        try { paraItem.setPoints(pts); } catch (e) {}
      }
      if (q.feedbackCorrect) {
        try {
          paraItem.setGeneralFeedback(
            FormApp.createFeedback().setText(q.feedbackCorrect).build()
          );
        } catch (e) {}
      }
    }

    if (i > 0 && i % 15 === 0) {
      Utilities.sleep(100);
    }
  }

  Logger.log('Quiz Editor URL: ' + form.getEditUrl());
  Logger.log('Student Quiz Link: ' + form.getPublishedUrl());
}
`;
}

/**
 * Generates a non-destructive Google Drive Organizer Apps Script (.gs) from reviewed moves,
 * including a Google Sheet Undo Log and one-click rollback function.
 */
export function generateDriveMoveAppsScript(moves: DriveMovePlanItem[]): string {
  const selected = moves.filter((m) => m.selected);
  const payload = selected.map((m) => ({
    fileId: m.fileId,
    fileName: m.fileName,
    targetFolderPath: m.targetFolderPath,
  }));

  return `/**
 * Chalkline — Non-Destructive Google Drive Organizer Script
 * Selected files to organize: ${selected.length}
 * Safety: NEVER deletes or trashes any file. Writes an Undo Log Sheet so every move can be reverted.
 *
 * How to run:
 * 1. Open https://script.google.com and create a new project.
 * 2. Paste this file into Code.gs and click Save.
 * 3. Run "organizeDriveFiles" to apply your reviewed moves.
 * 4. To revert later, run "undoLastDriveRun" using the logged Sheet ID.
 */

var PLANNED_MOVES = ${safeJsonScript(payload)};

function getOrCreateFolderPath_(pathString) {
  var parts = pathString.split('/').filter(function(p) { return p.trim().length > 0; });
  var current = DriveApp.getRootFolder();
  for (var i = 0; i < parts.length; i++) {
    var name = parts[i].trim();
    var it = current.getFoldersByName(name);
    current = it.hasNext() ? it.next() : current.createFolder(name);
  }
  return current;
}

function organizeDriveFiles() {
  var logSheet = SpreadsheetApp.create('Chalkline Drive Undo Log — ' + new Date().toISOString().slice(0, 10));
  var sheet = logSheet.getActiveSheet();
  sheet.appendRow(['File ID', 'File Name', 'Previous Folder ID', 'Destination Folder Path', 'Moved At']);

  var moved = 0;
  for (var i = 0; i < PLANNED_MOVES.length; i++) {
    var item = PLANNED_MOVES[i];
    try {
      var file = DriveApp.getFileById(item.fileId);
      var parents = file.getParents();
      var prevParentId = parents.hasNext() ? parents.next().getId() : DriveApp.getRootFolder().getId();
      var targetFolder = getOrCreateFolderPath_(item.targetFolderPath);
      file.moveTo(targetFolder);
      sheet.appendRow([item.fileId, item.fileName, prevParentId, item.targetFolderPath, new Date().toISOString()]);
      moved++;
    } catch (err) {
      Logger.log('Skipped "' + item.fileName + '": ' + err.message);
    }
  }

  Logger.log('Moved ' + moved + ' file(s) safely. Undo Log URL: ' + logSheet.getUrl());
  Logger.log('Undo Log Sheet ID: ' + logSheet.getId());
}

function undoLastDriveRun() {
  var UNDO_SHEET_ID = 'PASTE_UNDO_LOG_SHEET_ID_HERE';
  var sheet = SpreadsheetApp.openById(UNDO_SHEET_ID).getActiveSheet();
  var rows = sheet.getDataRange().getValues();
  var restored = 0;

  for (var i = 1; i < rows.length; i++) {
    var fileId = rows[i][0];
    var prevParentId = rows[i][2];
    if (!fileId || !prevParentId) continue;
    try {
      var file = DriveApp.getFileById(fileId);
      var origFolder = DriveApp.getFolderById(prevParentId);
      file.moveTo(origFolder);
      restored++;
    } catch (err) {
      Logger.log('Could not restore file ' + fileId + ': ' + err.message);
    }
  }
  Logger.log('Restored ' + restored + ' file(s) to their original folders.');
}
`;
}

/**
 * Generates a standalone rule-based Google Drive Organizer Apps Script (.gs) that works
 * WITHOUT signing in to Google inside Chalkline at all!
 */
export function generateStandaloneDriveRulesScript(options: {
  strategy: DriveStrategy;
  rootFolderName: string;
  useRootPrefix: boolean;
  rules: DriveKeywordRule[];
}): string {
  const cleanRoot = options.rootFolderName.trim().replace(/^\/+|\/+$/g, '');
  const prefix = options.useRootPrefix && cleanRoot ? `${cleanRoot}/` : '';
  const serializedRules = options.rules
    .filter((r) => r.targetFolder.trim() && r.keywords.trim())
    .map((r) => ({
      keywords: r.keywords
        .split(',')
        .map((k) => k.trim().toLowerCase())
        .filter(Boolean),
      targetFolder: r.targetFolder.trim().replace(/^\/+|\/+$/g, ''),
    }));

  return `/**
 * Chalkline — Standalone Non-Destructive Google Drive Organizer
 * Strategy: ${sanitizeCommentLine(options.strategy)}
 * Safety: NEVER deletes or trashes files. Organizes loose files in My Drive root and logs an Undo Sheet.
 *
 * How to run (free, zero API keys, runs inside your own Google account):
 * 1. Go to https://script.google.com and click "New project".
 * 2. Paste this entire file into Code.gs and click Save.
 * 3. Run "previewOrganization" first to see where files will move without changing anything.
 * 4. Run "applyOrganization" when ready to move files safely.
 */

var STRATEGY = ${escapeJs(options.strategy)};
var FOLDER_PREFIX = ${escapeJs(prefix)};
var KEYWORD_RULES = ${safeJsonScript(serializedRules)};

function classifyByType_(mime, name) {
  var m = (mime || '').toLowerCase();
  var lower = (name || '').toLowerCase();
  if (m.indexOf('form') >= 0) return '01 Quizzes & Google Forms';
  if (m.indexOf('document') >= 0 || /\\.(docx?|txt|md|rtf)$/.test(lower)) return '02 Documents & Worksheets';
  if (m.indexOf('presentation') >= 0 || /\\.(pptx?|key)$/.test(lower)) return '03 Slide Decks';
  if (m.indexOf('spreadsheet') >= 0 || /\\.(xlsx?|csv|tsv)$/.test(lower)) return '04 Spreadsheets & Trackers';
  if (m.indexOf('pdf') >= 0 || /\\.pdf$/.test(lower)) return '05 PDFs & Printable Handouts';
  if (m.indexOf('image/') === 0 || m.indexOf('video/') === 0 || m.indexOf('audio/') === 0) return '06 Images & Classroom Media';
  return '07 Other Resources';
}

function resolveDestination_(file) {
  var name = file.getName();
  var lower = name.toLowerCase();
  var mime = file.getMimeType();

  if (STRATEGY === 'file_type') {
    return FOLDER_PREFIX + classifyByType_(mime, name);
  }

  if (STRATEGY === 'year_term') {
    var yearMatch = name.match(/\\b(20\\d{2})(?:\\s*[-–]\\s*(?:20)?(\\d{2}))?\\b/);
    var yearLabel = yearMatch ? (yearMatch[2] ? yearMatch[1] + '-' + yearMatch[2] : yearMatch[1]) : String(file.getLastUpdated().getFullYear());
    var unitMatch = name.match(/\\b(?:unit|chapter|ch|module|week)\\s*0?(\\d{1,2})\\b/i);
    if (unitMatch) {
      var num = unitMatch[1].length === 1 ? '0' + unitMatch[1] : unitMatch[1];
      return FOLDER_PREFIX + yearLabel + '/Unit ' + num;
    }
    return FOLDER_PREFIX + yearLabel;
  }

  for (var i = 0; i < KEYWORD_RULES.length; i++) {
    var rule = KEYWORD_RULES[i];
    for (var j = 0; j < rule.keywords.length; j++) {
      if (lower.indexOf(rule.keywords[j]) >= 0) {
        return FOLDER_PREFIX + rule.targetFolder;
      }
    }
  }

  if (STRATEGY === 'custom_rules') return '';
  return FOLDER_PREFIX + classifyByType_(mime, name);
}

function getOrCreateFolderPath_(pathString) {
  var parts = pathString.split('/').filter(function(p) { return p.trim().length > 0; });
  var current = DriveApp.getRootFolder();
  for (var i = 0; i < parts.length; i++) {
    var name = parts[i].trim();
    var it = current.getFoldersByName(name);
    current = it.hasNext() ? it.next() : current.createFolder(name);
  }
  return current;
}

function previewOrganization() {
  var files = DriveApp.getRootFolder().getFiles();
  var count = 0;
  while (files.hasNext()) {
    var f = files.next();
    var dest = resolveDestination_(f);
    if (dest) {
      Logger.log('[PREVIEW] ' + f.getName() + '  -->  ' + dest);
      count++;
    }
  }
  Logger.log('Dry run complete. ' + count + ' loose file(s) would be organized.');
}

function applyOrganization() {
  var root = DriveApp.getRootFolder();
  var files = root.getFiles();
  var logSheet = SpreadsheetApp.create('Chalkline Drive Undo Log — ' + new Date().toISOString().slice(0, 10));
  var sheet = logSheet.getActiveSheet();
  sheet.appendRow(['File ID', 'File Name', 'Previous Folder ID', 'Destination Folder Path', 'Moved At']);

  var moved = 0;
  while (files.hasNext()) {
    var f = files.next();
    if (f.getId() === logSheet.getId()) continue;
    var dest = resolveDestination_(f);
    if (!dest) continue;
    try {
      var target = getOrCreateFolderPath_(dest);
      f.moveTo(target);
      sheet.appendRow([f.getId(), f.getName(), root.getId(), dest, new Date().toISOString()]);
      moved++;
    } catch (err) {
      Logger.log('Skipped "' + f.getName() + '": ' + err.message);
    }
  }
  Logger.log('Safely moved ' + moved + ' file(s). Undo Log: ' + logSheet.getUrl());
}
`;
}

/**
 * Generates a self-contained Google Apps Script (.gs) that builds a native Google Slides
 * presentation with title slide, content slides, and presenter speaker notes.
 */
export function generateSlidesAppsScript(deck: SlideDeckDraft): string {
  const safeTitleComment = sanitizeCommentLine(deck.title || 'Classroom Slide Deck');
  const slidesData = deck.slides.map((s) => ({
    title: s.title.trim() || 'Slide',
    bullets: s.bullets.map((b) => b.trim()).filter(Boolean),
    speakerNotes: s.speakerNotes.trim(),
  }));

  return `/**
 * Chalkline — Google Slides Presentation Builder Script
 * Title: ${safeTitleComment}
 * Slides: Title Slide + ${slidesData.length} Content Slide(s)
 * Privacy: Zero paid API keys and zero student data collected.
 *
 * How to run (free, runs inside your own Google account):
 * 1. Go to https://script.google.com and click "New project".
 * 2. Paste this entire file into Code.gs and click Save.
 * 3. Select "createChalklineSlideDeck" and click Run.
 * 4. Open Execution Log at the bottom for your Google Slides URL.
 */

var DECK_TITLE = ${escapeJs(deck.title || 'Classroom Slide Deck')};
var DECK_SUBTITLE = ${escapeJs(deck.subtitle || 'Created with Chalkline')};
var SLIDES_DATA = ${safeJsonScript(slidesData)};

function createChalklineSlideDeck() {
  var presentation = SlidesApp.create(DECK_TITLE);
  var firstSlide = presentation.getSlides()[0];

  // Style Title Slide
  firstSlide.getBackground().setSolidFill('#1E5641');
  var titleShapes = firstSlide.getShapes();
  if (titleShapes.length > 0) {
    var tRange = titleShapes[0].getText();
    tRange.setText(DECK_TITLE);
    tRange.getTextStyle().setForegroundColor('#FFFFFF').setBold(true);
  }
  if (titleShapes.length > 1) {
    var sRange = titleShapes[1].getText();
    sRange.setText(DECK_SUBTITLE);
    sRange.getTextStyle().setForegroundColor('#DCEEE5');
  }

  // Add Content Slides
  for (var i = 0; i < SLIDES_DATA.length; i++) {
    var item = SLIDES_DATA[i];
    var slide = presentation.appendSlide(SlidesApp.PredefinedLayout.TITLE_AND_BODY);
    slide.getBackground().setSolidFill('#F8FAFC');

    var shapes = slide.getShapes();
    if (shapes.length > 0) {
      var headingRange = shapes[0].getText();
      headingRange.setText(item.title);
      headingRange.getTextStyle().setForegroundColor('#0F172A').setBold(true);
    }

    if (shapes.length > 1 && item.bullets.length > 0) {
      var bodyRange = shapes[1].getText();
      bodyRange.setText(item.bullets.join('\\n'));
      bodyRange.getTextStyle().setForegroundColor('#1E293B').setFontSize(18);
      bodyRange.getListStyle().applyListPreset(SlidesApp.ListPreset.DISC_CIRCLE_SQUARE);
    }

    if (item.speakerNotes) {
      var notesShape = slide.getNotesPage().getSpeakerNotesShape();
      if (notesShape) {
        notesShape.getText().setText(item.speakerNotes);
      }
    }
  }

  Logger.log('Google Slides URL: ' + presentation.getUrl());
}
`;
}

/**
 * Generates a Google Apps Script (.gs) that creates a formatted Google Doc
 * containing the Student Worksheet followed by a separate Teacher Answer Key page.
 */
export function generateWorksheetAppsScript(sheet: WorksheetDraft): string {
  const safeTitleComment = sanitizeCommentLine(sheet.title || 'Classroom Worksheet');
  const sectionsData = sheet.sections.map((sec) => ({
    heading: sec.heading.trim() || 'Section',
    instructions: sec.instructions.trim(),
    items: sec.items.map((it) => ({
      prompt: it.prompt.trim(),
      answer: it.answer.trim(),
    })),
  }));

  return `/**
 * Chalkline — Google Docs Student Worksheet & Teacher Key Script
 * Title: ${safeTitleComment}
 * Privacy: Zero paid API keys and zero student data collected.
 *
 * How to run:
 * 1. Go to https://script.google.com and click "New project".
 * 2. Paste this entire file into Code.gs and click Save.
 * 3. Select "createChalklineWorksheet" and click Run.
 * 4. Open Execution Log at the bottom for your Google Doc URL.
 */

var WORKSHEET_TITLE = ${escapeJs(sheet.title || 'Classroom Worksheet')};
var DIRECTIONS = ${escapeJs(sheet.directions || '')};
var WORD_BANK = ${safeJsonScript(sheet.wordBank.map((w) => w.trim()).filter(Boolean))};
var SECTIONS = ${safeJsonScript(sectionsData)};

function createChalklineWorksheet() {
  var doc = DocumentApp.create(WORKSHEET_TITLE);
  var body = doc.getBody();

  var header = body.appendParagraph('Name: ____________________________        Date: __________________');
  header.setSpacingAfter(10);

  var titleP = body.appendParagraph(WORKSHEET_TITLE);
  titleP.setHeading(DocumentApp.ParagraphHeading.HEADING1);

  if (DIRECTIONS) {
    var dirP = body.appendParagraph('Directions: ' + DIRECTIONS);
    dirP.setSpacingAfter(8);
  }

  if (WORD_BANK.length > 0) {
    var wbP = body.appendParagraph('Word Bank: ' + WORD_BANK.join('   •   '));
    wbP.setBold(true);
    wbP.setSpacingAfter(12);
  }

  var qNum = 0;
  var answerRows = [];

  for (var s = 0; s < SECTIONS.length; s++) {
    var sec = SECTIONS[s];
    var secHeading = body.appendParagraph(sec.heading);
    secHeading.setHeading(DocumentApp.ParagraphHeading.HEADING2);
    if (sec.instructions) {
      var instP = body.appendParagraph(sec.instructions);
      instP.setItalic(true);
      instP.setSpacingAfter(6);
    }

    for (var i = 0; i < sec.items.length; i++) {
      var item = sec.items[i];
      qNum++;
      var qP = body.appendParagraph(qNum + '. ' + item.prompt);
      qP.setSpacingBefore(6);
      qP.setSpacingAfter(4);
      var lineP = body.appendParagraph('____________________________________________________________________');
      lineP.setSpacingAfter(10);
      answerRows.push(qNum + '. ' + (item.answer || '(Open-ended / teacher graded)'));
    }
  }

  // Separate Teacher Answer Key page
  body.appendPageBreak();
  var keyTitle = body.appendParagraph('Teacher Answer Key — ' + WORKSHEET_TITLE);
  keyTitle.setHeading(DocumentApp.ParagraphHeading.HEADING1);

  for (var k = 0; k < answerRows.length; k++) {
    var ansP = body.appendParagraph(answerRows[k]);
    ansP.setSpacingAfter(4);
  }

  doc.saveAndClose();
  Logger.log('Google Doc URL: ' + doc.getUrl());
}
`;
}

/**
 * Generates a Google Apps Script (.gs) that creates a formatted Lesson Plan
 * in Google Docs with objectives, materials, a timed sequence table, assessment, and differentiation.
 */
export function generateLessonAppsScript(plan: LessonPlanDraft): string {
  const safeTitleComment = sanitizeCommentLine(plan.title || 'Classroom Lesson Plan');
  const totalMinutes =
    plan.phases.reduce((sum, p) => sum + (Number(p.minutes) || 0), 0) ||
    plan.durationMinutes ||
    60;

  const payload = {
    title: plan.title || 'Classroom Lesson Plan',
    courseUnit: plan.courseUnit || 'Alberta Classroom Lesson Plan',
    durationMinutes: totalMinutes,
    objectives: plan.objectives.map((o) => o.trim()).filter(Boolean),
    materials: plan.materials.map((m) => m.trim()).filter(Boolean),
    phases: plan.phases.map((p) => ({
      name: p.name.trim() || 'Phase',
      minutes: Math.max(1, Number(p.minutes) || 10),
      teacherActions: p.teacherActions.trim(),
      studentActions: p.studentActions.trim(),
    })),
    assessment: plan.assessment.trim(),
    differentiation: plan.differentiation.trim(),
  };

  return `/**
 * Chalkline — Google Docs Lesson Plan Builder Script
 * Title: ${safeTitleComment}
 * Duration: ${totalMinutes} minutes
 * Privacy: Zero paid API keys and zero student data collected.
 *
 * How to run:
 * 1. Go to https://script.google.com and click "New project".
 * 2. Paste this entire file into Code.gs and click Save.
 * 3. Select "createChalklineLessonPlan" and click Run.
 * 4. Open Execution Log at the bottom for your Google Doc URL.
 */

var LESSON = ${safeJsonScript(payload)};

function createChalklineLessonPlan() {
  var doc = DocumentApp.create(LESSON.title);
  var body = doc.getBody();

  var titleP = body.appendParagraph(LESSON.title);
  titleP.setHeading(DocumentApp.ParagraphHeading.HEADING1);

  var metaP = body.appendParagraph(LESSON.courseUnit + '  ·  ' + LESSON.durationMinutes + ' minutes');
  metaP.setSpacingAfter(12);

  if (LESSON.objectives.length > 0) {
    body.appendParagraph('Learning Objectives').setHeading(DocumentApp.ParagraphHeading.HEADING2);
    for (var o = 0; o < LESSON.objectives.length; o++) {
      body.appendListItem(LESSON.objectives[o]);
    }
  }

  if (LESSON.materials.length > 0) {
    body.appendParagraph('Materials & Prep').setHeading(DocumentApp.ParagraphHeading.HEADING2);
    for (var m = 0; m < LESSON.materials.length; m++) {
      body.appendListItem(LESSON.materials[m]);
    }
  }

  body.appendParagraph('Lesson Sequence & Timing').setHeading(DocumentApp.ParagraphHeading.HEADING2);
  var rows = [['Phase & Time', 'Teacher Actions', 'Student Actions']];
  for (var i = 0; i < LESSON.phases.length; i++) {
    var p = LESSON.phases[i];
    rows.push([p.name + ' (' + p.minutes + ' min)', p.teacherActions, p.studentActions]);
  }
  var table = body.appendTable(rows);
  var headerRow = table.getRow(0);
  for (var c = 0; c < headerRow.getNumCells(); c++) {
    headerRow.getCell(c).setBackgroundColor('#EFF7F3');
    headerRow.getCell(c).editAsText().setBold(true);
  }

  if (LESSON.assessment) {
    body.appendParagraph('Formative Assessment / Exit Check').setHeading(DocumentApp.ParagraphHeading.HEADING2);
    body.appendParagraph(LESSON.assessment);
  }

  if (LESSON.differentiation) {
    body.appendParagraph('Differentiation & ELL Support').setHeading(DocumentApp.ParagraphHeading.HEADING2);
    body.appendParagraph(LESSON.differentiation);
  }

  doc.saveAndClose();
  Logger.log('Google Doc URL: ' + doc.getUrl());
}
`;
}

