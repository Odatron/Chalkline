import type {
  ClassroomBlueprint,
  DriveMovePlanItem,
  QuizDraft,
  SlideDeckDraft,
} from '../types';
import { SLIDE_THEMES } from './googleWorkspace';

function jsStr(value: string): string {
  return JSON.stringify(value ?? '');
}

/**
 * Generates a standalone, copy-ready Google Apps Script (.gs) that builds an
 * auto-graded Google Forms Quiz without collecting student emails or PII.
 */
export function generateQuizAppsScript(quiz: QuizDraft): string {
  const lines: string[] = [
    '/**',
    ' * Chalkline — Google Quiz Builder Script',
    ` * Quiz Title: ${quiz.title || 'Untitled Quiz'}`,
    ` * Questions: ${quiz.questions.length} | Privacy: Collects zero student emails or personal data`,
    ' *',
    ' * How to run:',
    ' * 1. Open https://script.google.com and click "New project".',
    ' * 2. Paste this script and press Save.',
    ' * 3. Select "buildGoogleQuiz" in the toolbar and click Run.',
    ' * 4. Open Execution Log to copy your new Google Quiz edit & share links.',
    ' */',
    '',
    'function buildGoogleQuiz() {',
    `  const form = FormApp.create(${jsStr(quiz.title.trim() || 'Untitled Teacher Quiz')});`,
    '  form.setIsQuiz(true);',
    '  form.setCollectEmail(false); // Privacy guardrail: do not collect student emails',
    `  form.setShuffleQuestions(${quiz.shuffleQuestions ? 'true' : 'false'});`,
  ];

  if (quiz.description.trim()) {
    lines.push(`  form.setDescription(${jsStr(quiz.description.trim())});`);
  }

  lines.push('');

  quiz.questions.forEach((q, idx) => {
    const varName = `q${idx + 1}`;
    const prompt = q.prompt.trim() || `Question ${idx + 1}`;
    const points = Math.max(0, Math.round(q.points || 0));

    lines.push(`  // Question ${idx + 1} (${q.type.replace('_', ' ')})`);

    if (q.type === 'multiple_choice' || q.type === 'checkbox') {
      const addMethod =
        q.type === 'multiple_choice' ? 'addMultipleChoiceItem' : 'addCheckboxItem';
      const uniqueOptions = Array.from(
        new Set(q.options.map((o) => o.trim()).filter(Boolean))
      );
      const finalOptions =
        uniqueOptions.length >= 2 ? uniqueOptions : ['Option A', 'Option B'];

      const trimmedCorrect = new Set(
        q.correctAnswers.map((a) => a.trim()).filter(Boolean)
      );
      const hasAnyMatch = finalOptions.some((opt) => trimmedCorrect.has(opt));

      lines.push(`  const ${varName} = form.${addMethod}();`);
      lines.push(`  ${varName}.setTitle(${jsStr(prompt)})`);
      lines.push(`    .setRequired(${q.required ? 'true' : 'false'})`);
      lines.push(`    .setPoints(${points})`);
      lines.push('    .setChoices([');

      finalOptions.forEach((opt, optIdx) => {
        const isCorrect = hasAnyMatch ? trimmedCorrect.has(opt) : optIdx === 0;
        const comma = optIdx < finalOptions.length - 1 ? ',' : '';
        lines.push(`      ${varName}.createChoice(${jsStr(opt)}, ${isCorrect ? 'true' : 'false'})${comma}`);
      });

      lines.push('    ]);');

      if (q.feedbackCorrect.trim()) {
        lines.push(
          `  ${varName}.setFeedbackForCorrect(FormApp.createFeedback().setText(${jsStr(q.feedbackCorrect.trim())}).build());`
        );
      }
      if (q.feedbackIncorrect.trim()) {
        lines.push(
          `  ${varName}.setFeedbackForIncorrect(FormApp.createFeedback().setText(${jsStr(q.feedbackIncorrect.trim())}).build());`
        );
      }
    } else if (q.type === 'short_answer') {
      lines.push(`  const ${varName} = form.addTextItem();`);
      lines.push(`  ${varName}.setTitle(${jsStr(prompt)})`);
      lines.push(`    .setRequired(${q.required ? 'true' : 'false'})`);
      lines.push(`    .setPoints(${points});`);
      if (q.correctAnswers.length > 0) {
        lines.push(
          `  // Expected answer key reference: ${q.correctAnswers.join(' / ')}`
        );
        lines.push(
          `  ${varName}.setGeneralFeedback(FormApp.createFeedback().setText(${jsStr(
            q.feedbackCorrect.trim() || `Accepted answer(s): ${q.correctAnswers.join(', ')}`
          )}).build());`
        );
      }
    } else {
      lines.push(`  const ${varName} = form.addParagraphTextItem();`);
      lines.push(`  ${varName}.setTitle(${jsStr(prompt)})`);
      lines.push(`    .setRequired(${q.required ? 'true' : 'false'})`);
      lines.push(`    .setPoints(${points});`);
      if (q.feedbackCorrect.trim()) {
        lines.push(
          `  ${varName}.setGeneralFeedback(FormApp.createFeedback().setText(${jsStr(q.feedbackCorrect.trim())}).build());`
        );
      }
    }

    lines.push('');
  });

  lines.push('  Logger.log("Quiz created successfully!");');
  lines.push('  Logger.log("Edit URL: " + form.getEditUrl());');
  lines.push('  Logger.log("Published URL: " + form.getPublishedUrl());');
  lines.push('  return { editUrl: form.getEditUrl(), publishedUrl: form.getPublishedUrl() };');
  lines.push('}');

  return lines.join('\n');
}

/**
 * Generates a strictly non-destructive Google Drive Organizer Apps Script (.gs)
 * with an embedded rollback manifest and undoOrganization() function.
 * Never calls setTrashed() or any deletion method.
 */
export function generateDriveOrganizerAppsScript(
  rootFolderName: string,
  moves: DriveMovePlanItem[],
  strategyLabel: string
): string {
  const selected = moves.filter((m) => m.selected);
  const planJson = JSON.stringify(
    selected.map((m) => ({
      fileId: m.fileId,
      fileName: m.fileName,
      targetFolderPath: m.targetFolderPath,
      originalParentId: m.currentParentIds[0] || 'root',
    })),
    null,
    2
  );

  return `/**
 * Chalkline — Non-Destructive Google Drive Organizer
 * Strategy: ${strategyLabel}
 * Root Folder: ${rootFolderName}
 * Files Planned: ${selected.length}
 *
 * SAFETY GUARANTEE:
 * - Zero files are ever deleted or moved to Trash.
 * - Every move is recorded to PropertiesService so you can run undoOrganization() at any time.
 *
 * How to run:
 * 1. Open https://script.google.com and create a new project.
 * 2. Paste this code and click Save.
 * 3. Run "organizeDriveNonDestructively" to move files into their structured folders.
 * 4. To revert every move, select "undoOrganization" and click Run.
 */

const MOVE_PLAN = ${planJson};

function getOrCreateFolderPath_(pathStr) {
  const segments = pathStr.split('/').map((s) => s.trim()).filter(Boolean);
  let current = DriveApp.getRootFolder();
  segments.forEach((segment) => {
    const existing = current.getFoldersByName(segment);
    current = existing.hasNext() ? existing.next() : current.createFolder(segment);
  });
  return current;
}

function findFileSafely_(entry) {
  // Prefer exact Drive file ID when available; otherwise fall back to exact name lookup.
  if (entry.fileId && !entry.fileId.startsWith('manual_') && !entry.fileId.startsWith('csv_')) {
    try {
      return DriveApp.getFileById(entry.fileId);
    } catch (e) {
      Logger.log('ID lookup skipped for ' + entry.fileName + ', trying name lookup...');
    }
  }
  const byName = DriveApp.getFilesByName(entry.fileName);
  return byName.hasNext() ? byName.next() : null;
}

function organizeDriveNonDestructively() {
  const undoLog = [];
  let movedCount = 0;

  MOVE_PLAN.forEach((entry) => {
    const file = findFileSafely_(entry);
    if (!file) {
      Logger.log('Skipped (not found): ' + entry.fileName);
      return;
    }

    const parents = file.getParents();
    const previousParentId = parents.hasNext() ? parents.next().getId() : DriveApp.getRootFolder().getId();
    const targetFolder = getOrCreateFolderPath_(entry.targetFolderPath);

    // Strictly non-destructive move (never calls setTrashed)
    file.moveTo(targetFolder);
    movedCount++;

    undoLog.push({
      fileId: file.getId(),
      fileName: file.getName(),
      previousParentId: previousParentId,
      movedToFolderId: targetFolder.getId(),
      movedToPath: entry.targetFolderPath
    });
  });

  // Save undo log in 7KB chunks to safely stay under Google Apps Script's 9KB per-property limit
  const props = PropertiesService.getUserProperties();
  const prevCount = Number(props.getProperty('CHALKLINE_UNDO_COUNT') || '0');
  for (let i = 0; i < prevCount; i++) {
    props.deleteProperty('CHALKLINE_UNDO_' + i);
  }
  const serialized = JSON.stringify(undoLog);
  const chunkSize = 7000;
  const totalChunks = Math.ceil(serialized.length / chunkSize);
  for (let i = 0; i < totalChunks; i++) {
    props.setProperty('CHALKLINE_UNDO_' + i, serialized.slice(i * chunkSize, (i + 1) * chunkSize));
  }
  props.setProperty('CHALKLINE_UNDO_COUNT', String(totalChunks));

  Logger.log('Non-destructive organization complete! Moved ' + movedCount + ' file(s).');
  Logger.log('Run undoOrganization() anytime to move all files back to their original folders.');
}

function undoOrganization() {
  const props = PropertiesService.getUserProperties();
  const totalChunks = Number(props.getProperty('CHALKLINE_UNDO_COUNT') || '0');
  let raw = '';
  if (totalChunks > 0) {
    for (let i = 0; i < totalChunks; i++) {
      raw += props.getProperty('CHALKLINE_UNDO_' + i) || '';
    }
  } else {
    raw = props.getProperty('CHALKLINE_LAST_UNDO_LOG') || '';
  }

  if (!raw) {
    Logger.log('No recorded organization run found to undo.');
    return;
  }

  const undoLog = JSON.parse(raw);
  let restored = 0;

  undoLog.forEach((record) => {
    try {
      const file = DriveApp.getFileById(record.fileId);
      const originalFolder =
        record.previousParentId === 'root'
          ? DriveApp.getRootFolder()
          : DriveApp.getFolderById(record.previousParentId);
      file.moveTo(originalFolder);
      restored++;
    } catch (err) {
      Logger.log('Could not restore ' + record.fileName + ': ' + err.message);
    }
  });

  Logger.log('Undo complete! Restored ' + restored + ' of ' + undoLog.length + ' file(s) to their original folders.');
}`;
}

/**
 * Generates a Google Apps Script (.gs) that scaffolds a draft Google Classroom
 * course, ordered Topics, and non-graded CourseWorkMaterials with zero student data.
 */
export function generateClassroomAppsScript(blueprint: ClassroomBlueprint): string {
  const coursePayload = {
    name: blueprint.name.trim() || 'New Course',
    section: blueprint.section.trim() || undefined,
    descriptionHeading: blueprint.descriptionHeading.trim() || undefined,
    description: blueprint.description.trim() || undefined,
    room: blueprint.room.trim() || undefined,
    ownerId: 'me',
    courseState: 'PROVISIONED',
  };

  const topicsPayload = blueprint.topics.map((t) => ({
    name: t.name.trim() || 'Untitled Topic',
    materials: t.materials.map((m) => ({
      title: m.title.trim() || 'Course Material',
      description: m.description.trim(),
      linkUrl: m.linkUrl.trim(),
    })),
  }));

  return `/**
 * Chalkline — Google Classroom Course Builder Script
 * Course: ${coursePayload.name}
 * Topics: ${topicsPayload.length} | Privacy: Zero student rosters or student emails
 *
 * IMPORTANT ONE-TIME SETUP IN APPS SCRIPT:
 * 1. Open https://script.google.com and create a new project.
 * 2. In the left sidebar, click "+" next to "Services".
 * 3. Select "Google Classroom API" and click "Add".
 * 4. Paste this script, click Save, and run "buildGoogleClassroom".
 *
 * Note: The course is created in PROVISIONED (draft) state so you can review
 * every topic and material inside Google Classroom before publishing.
 */

const COURSE_CONFIG = ${JSON.stringify(coursePayload, null, 2)};

const TOPICS_CONFIG = ${JSON.stringify(topicsPayload, null, 2)};

function buildGoogleClassroom() {
  // 1. Create the course in draft (PROVISIONED) state
  const createdCourse = Classroom.Courses.create(COURSE_CONFIG);
  const courseId = createdCourse.id;
  Logger.log('Created draft course: ' + createdCourse.name + ' (ID: ' + courseId + ')');

  // 2. Create ordered topics and non-graded reference materials
  TOPICS_CONFIG.forEach((topicSpec) => {
    const createdTopic = Classroom.Courses.Topics.create(
      { name: topicSpec.name },
      courseId
    );
    Logger.log('  + Topic: ' + createdTopic.name);

    (topicSpec.materials || []).forEach((mat) => {
      const materialBody = {
        title: mat.title,
        description: mat.description || undefined,
        topicId: createdTopic.topicId,
        state: 'DRAFT'
      };

      if (mat.linkUrl && /^https?:\\/\\//i.test(mat.linkUrl)) {
        materialBody.materials = [
          {
            link: {
              url: mat.linkUrl,
              title: mat.title
            }
          }
        ];
      }

      Classroom.Courses.CourseWorkMaterials.create(materialBody, courseId);
      Logger.log('      - Material: ' + mat.title);
    });
  });

  Logger.log('Done! Review your new draft classroom here: ' + createdCourse.alternateLink);
  return createdCourse.alternateLink;
}`;
}

/**
 * Generates a standalone Google Apps Script (.gs) that builds a themed
 * Google Slides presentation with formatted layouts and teacher speaker notes.
 */
export function generateSlidesAppsScript(deck: SlideDeckDraft): string {
  const palette = SLIDE_THEMES[deck.theme] || SLIDE_THEMES.parchment_sage;
  const deckData = {
    title: deck.title.trim() || 'Untitled Lesson Presentation',
    subtitle: deck.subtitle.trim(),
    sourceName: deck.sourceName.trim(),
    theme: palette,
    slides: deck.slides.map((s) => ({
      layout: s.layout,
      heading: s.heading,
      subheading: s.subheading,
      bullets: s.bullets.filter((b) => b.trim()),
      rightColumnTitle: s.rightColumnTitle || '',
      rightColumnBullets: (s.rightColumnBullets || []).filter((b) => b.trim()),
      speakerNotes: s.speakerNotes || '',
    })),
  };

  return `/**
 * Chalkline — Google Slides Lesson Deck Builder Script
 * Presentation: ${deckData.title}
 * Slides: ${deckData.slides.length} | Theme: ${palette.label}
 * Privacy: Zero student data collected
 *
 * How to run:
 * 1. Open https://script.google.com and click "New project".
 * 2. Paste this script and click Save.
 * 3. Select "buildGoogleSlidesDeck" and click Run.
 * 4. Open Execution Log to copy your new Google Slides URL.
 */

const DECK_CONFIG = ${JSON.stringify(deckData, null, 2)};

function buildGoogleSlidesDeck() {
  const presentation = SlidesApp.create(DECK_CONFIG.title);
  const theme = DECK_CONFIG.theme;

  DECK_CONFIG.slides.forEach((spec, idx) => {
    const slide = presentation.appendSlide(SlidesApp.PredefinedLayout.BLANK);
    const isHero = spec.layout === 'title' || spec.layout === 'section';
    const bgHex = isHero ? theme.titleBgHex : theme.bgHex;
    const headHex = isHero ? theme.titleTextHex : theme.textHex;
    const bodyHex = isHero ? theme.titleMutedHex : theme.textHex;
    const accentHex = isHero ? theme.titleMutedHex : theme.accentHex;

    slide.getBackground().setSolidFill(bgHex);

    function addBox(x, y, w, h, text, sizePt, bold, colorHex, bullets) {
      if (!text || !text.trim()) return;
      const box = slide.insertTextBox(text, x, y, w, h);
      const range = box.getText();
      range.getTextStyle()
        .setFontFamily(bold ? 'Georgia' : 'Arial')
        .setFontSize(sizePt)
        .setBold(bold)
        .setForegroundColor(colorHex);
      if (bullets) {
        range.getListStyle().applyListPreset(SlidesApp.ListPreset.DISC_CIRCLE_SQUARE);
      }
    }

    if (spec.layout === 'title') {
      addBox(56, 96, 608, 28, DECK_CONFIG.sourceName || 'Lesson Presentation', 13, false, accentHex, false);
      addBox(56, 130, 608, 110, spec.heading, 36, true, headHex, false);
      addBox(56, 246, 560, 70, spec.subheading || DECK_CONFIG.subtitle, 17, false, bodyHex, false);
    } else if (spec.layout === 'section') {
      addBox(56, 125, 200, 26, 'Section ' + String(idx).padStart(2, '0'), 14, false, accentHex, false);
      addBox(56, 158, 608, 95, spec.heading, 32, true, headHex, false);
      addBox(56, 258, 560, 60, spec.subheading, 16, false, bodyHex, false);
    } else if (spec.layout === 'two_column') {
      addBox(48, 34, 624, 52, spec.heading, 25, true, headHex, false);
      addBox(48, 96, 292, 28, spec.subheading, 15, true, accentHex, false);
      addBox(48, 128, 292, 235, (spec.bullets || []).join('\\n'), 14, false, bodyHex, true);
      addBox(376, 96, 296, 28, spec.rightColumnTitle, 15, true, accentHex, false);
      addBox(376, 128, 296, 235, (spec.rightColumnBullets || []).join('\\n'), 14, false, bodyHex, true);
    } else {
      const eyebrow =
        spec.layout === 'question'
          ? 'Check for Understanding'
          : spec.layout === 'summary'
          ? 'Key Takeaways'
          : spec.subheading;
      addBox(48, 28, 624, 24, eyebrow, 12, true, accentHex, false);
      addBox(48, eyebrow ? 52 : 34, 624, 54, spec.heading, 25, true, headHex, false);
      addBox(48, 118, 624, 245, (spec.bullets || []).join('\\n'), 16, false, bodyHex, true);
    }

    if (spec.speakerNotes) {
      try {
        slide.getNotesPage().getSpeakerNotesShape().getText().setText(spec.speakerNotes);
      } catch (e) {
        Logger.log('Skipped speaker notes on slide ' + (idx + 1) + ': ' + e.message);
      }
    }
  });

  // Remove initial default blank slide
  const allSlides = presentation.getSlides();
  if (allSlides.length > DECK_CONFIG.slides.length) {
    allSlides[0].remove();
  }

  Logger.log('Google Slides deck created!');
  Logger.log('Open presentation: ' + presentation.getUrl());
  return presentation.getUrl();
}`;
}

