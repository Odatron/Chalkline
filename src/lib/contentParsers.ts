import type {
  LessonPhase,
  LessonPlanDraft,
  SlideDeckDraft,
  SlideItem,
  WorksheetDraft,
  WorksheetSection,
} from '../types';
import {
  cleanLessonDraftText,
  cleanSlidesDraftText,
  cleanWorksheetDraftText,
} from './mathTextCleaner';

export const SAMPLE_SLIDES_OUTPUT = `Science 9 — Biological Diversity
Subtitle: Grade 9 Alberta Curriculum Lesson Deck

Slide 1: Learning Targets & Essential Question
- Explain how variation within a species supports survival in changing environments
- Distinguish between structural and behavioural adaptations
- Essential Question: Why does biodiversity strengthen Alberta ecosystems?
Speaker Notes: Open with a 2-minute think-pair-share asking students to name three species native to Alberta's boreal forest or prairies.

Slide 2: What Is Biological Diversity?
- Ecosystem diversity: variety of habitats such as wetlands, prairies, and foothills
- Species diversity: number and abundance of different species in an area
- Genetic diversity: differences in DNA traits within a single species
Speaker Notes: Emphasize that diversity operates at three nested scales—not just counting species.

Slide 3: Structural vs. Behavioural Adaptations
- Structural adaptation: physical feature (e.g., snowshoe hare white winter coat)
- Behavioural adaptation: action or habit (e.g., Canada geese migrating south)
- Both types increase an organism's chances of surviving and reproducing
Speaker Notes: Ask students to suggest one additional Alberta animal example for each category before moving on.

Slide 4: Check for Understanding
- Scenario: A sudden drought reduces grass height on the southern Alberta prairie
- Which variation gives burrowing owls or ground squirrels an advantage?
- Turn to a partner and explain your reasoning in one sentence
Speaker Notes: Circulate for 90 seconds and listen for cause-and-effect connections between trait variation and survival.

Slide 5: Exit Ticket — Wrap-Up
- Name one structural adaptation and one behavioural adaptation from today
- Explain in 2 sentences why low genetic diversity puts a population at risk
Speaker Notes: Collect responses on paper slips or verbally at the door—no digital student info required.
`;

export const SAMPLE_WORKSHEET_OUTPUT = `Science 9 — Biological Diversity Practice Worksheet
Directions: Use your class notes to complete Parts A and B carefully.
Word Bank: Adaptation, Niche, Symbiosis, Variation, Natural Selection, Biodiversity

Section: Part A — Key Vocabulary
Instructions: Fill in each blank with the best term from the word bank.
1. The specific role an organism plays in its ecosystem, including what it eats and where it lives, is its ________.
Answer: Niche
2. Inherited differences among individuals of the same species are known as ________.
Answer: Variation
3. A close ecological relationship between two different species living together is called ________.
Answer: Symbiosis

Section: Part B — Short Answer & Alberta Scenarios
Instructions: Answer each question in 1–2 complete sentences.
4. Give one example of a structural adaptation in an Alberta animal and explain how it helps survival.
Answer: Example: A snowshoe hare grows white fur in winter, providing camouflage from predators in the snow.
5. Why is an ecosystem with high biodiversity more resilient to a new plant disease than a single-crop farm?
Answer: High biodiversity means multiple species can fill similar roles, so one disease will not collapse the entire food web.
`;

export const SAMPLE_LESSON_OUTPUT = `Science 9: Variation & Natural Selection in Alberta Ecosystems

Objectives:
- Define variation, adaptation, and natural selection using Alberta Science 9 outcomes
- Analyze how environmental pressures shift trait frequencies in a population
- Construct an evidence-based explanation using an Alberta wildlife scenario

Materials:
- Slide deck and projector
- Printed practice worksheet (student copies)
- Sticky notes or index cards for exit ticket

Phase: Hook & Activating Prior Knowledge (10 min)
Teacher: Show a photo of a white winter snowshoe hare on brown snow-free ground and ask what challenges the hare faces during a warm winter.
Students: Pair-share predictions and list traits that might help an animal survive changing winter conditions.

Phase: Direct Instruction & Modeling (15 min)
Teacher: Introduce structural vs. behavioural adaptations and walk through the 3 conditions required for natural selection (variation, inheritance, selection pressure).
Students: Record key definitions and highlight Alberta examples on their note sheet.

Phase: Guided Scenario Practice (20 min)
Teacher: Facilitate small-group analysis of two Alberta ecosystem case cards (prairie drought and mountain pine beetle) while circulating to prompt reasoning.
Students: Work in pairs to identify the selection pressure, advantageous trait, and predicted population shift after 10 generations.

Phase: Independent Practice & Exit Ticket (15 min)
Teacher: Assign the short-answer check and collect an anonymous 2-sentence exit ticket to gauge readiness for tomorrow's lab.
Students: Complete Part B independently and turn in their exit slip before dismissal.

Assessment: Formative check via circulated pair discussions plus a 2-sentence exit ticket identifying variation and selection pressure.
Differentiation: Provide a visual vocabulary bank and sentence frames for ELL learners; challenge early finishers to compare natural selection with artificial selection in Alberta agriculture.
`;

function stripMarkdownWrapper(line: string): string {
  return line
    .trim()
    .replace(/^#{1,4}\s+/, '')
    .replace(/^\*\*(.+?)\*\*$/, '$1')
    .replace(/^\*\*([A-Za-z0-9\s\-–—.:()]+?)\*\*\s*/, '$1 ')
    .replace(/^__(.+?)__$/, '$1')
    .trim();
}

export function escapeHtml(value: string): string {
  return (value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// ============================================================================
// SLIDE DECK PARSER & PRINTABLE HANDOUT BUILDER
// ============================================================================

export function parseSlidesOutput(rawText: string, fallbackTitle?: string): SlideDeckDraft {
  const normalized = rawText.replace(/\r\n/g, '\n').trim();
  if (!normalized) {
    return {
      title: fallbackTitle || 'Classroom Slide Deck',
      subtitle: '',
      slides: [],
    };
  }

  const lines = normalized.split('\n');
  let title = fallbackTitle?.trim() || '';
  let subtitle = '';
  const slides: SlideItem[] = [];
  let current: SlideItem | null = null;
  const now = Date.now();

  const slideHeaderRe = /^slide\s*\d+\s*[:\-–—.]\s*(.+)$/i;
  const subtitleRe = /^subtitle\s*[:\-]\s*(.+)$/i;
  const notesRe = /^(?:speaker\s*notes?|teacher\s*notes?|notes?)\s*[:\-]\s*(.*)$/i;
  const bulletRe = /^(?:[-•*]|\d+[\.\)])\s+(.+)$/;

  let collectingNotes = false;

  for (const rawLine of lines) {
    const trimmed = stripMarkdownWrapper(rawLine);
    if (!trimmed) continue;

    const slideMatch = trimmed.match(slideHeaderRe);
    if (slideMatch) {
      if (current) slides.push(current);
      current = {
        id: `slide_${now}_${slides.length}`,
        title: slideMatch[1].trim(),
        bullets: [],
        speakerNotes: '',
      };
      collectingNotes = false;
      continue;
    }

    if (!current) {
      const subMatch = trimmed.match(subtitleRe);
      if (subMatch) {
        subtitle = subMatch[1].trim();
        continue;
      }
      if (!title && trimmed.length <= 120) {
        title = trimmed.replace(/^title\s*[:\-]\s*/i, '').trim();
        continue;
      }
      // Fallback: treat unlabelled first heading as Slide 1
      current = {
        id: `slide_${now}_${slides.length}`,
        title: trimmed,
        bullets: [],
        speakerNotes: '',
      };
      continue;
    }

    const notesMatch = trimmed.match(notesRe);
    if (notesMatch) {
      collectingNotes = true;
      const body = notesMatch[1].trim();
      if (body) {
        current.speakerNotes = current.speakerNotes
          ? `${current.speakerNotes} ${body}`
          : body;
      }
      continue;
    }

    const bulletMatch = trimmed.match(bulletRe);
    if (bulletMatch) {
      collectingNotes = false;
      current.bullets.push(bulletMatch[1].trim());
      continue;
    }

    if (collectingNotes) {
      current.speakerNotes = current.speakerNotes
        ? `${current.speakerNotes} ${trimmed}`
        : trimmed;
    } else {
      current.bullets.push(trimmed);
    }
  }

  if (current) slides.push(current);

  return cleanSlidesDraftText({
    title: title || 'Classroom Slide Deck',
    subtitle,
    slides: slides.slice(0, 50),
  });
}

export function buildPrintableSlidesHtml(deck: SlideDeckDraft): string {
  const slideCards = deck.slides
    .map(
      (s, i) => `
      <section class="slide">
        <div class="slide-num">Slide ${i + 1} of ${deck.slides.length}</div>
        <h2>${escapeHtml(s.title)}</h2>
        <ul>
          ${s.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}
        </ul>
        ${
          s.speakerNotes.trim()
            ? `<div class="notes"><strong>Speaker Notes:</strong> ${escapeHtml(s.speakerNotes)}</div>`
            : ''
        }
      </section>`
    )
    .join('\n');

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(deck.title)}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #0f172a; background: #f8fafc; margin: 0; padding: 32px; }
    .wrap { max-width: 900px; margin: 0 auto; }
    header { border-bottom: 2px solid #1e5641; padding-bottom: 16px; margin-bottom: 24px; }
    h1 { margin: 0; font-size: 26px; }
    .sub { color: #475569; margin-top: 6px; font-size: 14px; }
    .slide { background: #fff; border: 1px solid #cbd5e1; border-radius: 10px; padding: 24px 28px; margin-bottom: 20px; page-break-inside: avoid; }
    .slide-num { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; color: #1e5641; }
    h2 { margin: 6px 0 14px; font-size: 20px; }
    ul { margin: 0; padding-left: 22px; line-height: 1.6; }
    li { margin-bottom: 6px; font-size: 15px; }
    .notes { margin-top: 16px; padding-top: 12px; border-top: 1px dashed #cbd5e1; font-size: 13px; color: #475569; }
    @media print { body { background: #fff; padding: 0; } .slide { box-shadow: none; } }
  </style>
</head>
<body>
  <div class="wrap">
    <header>
      <h1>${escapeHtml(deck.title)}</h1>
      ${deck.subtitle ? `<div class="sub">${escapeHtml(deck.subtitle)}</div>` : ''}
    </header>
    ${slideCards}
  </div>
</body>
</html>`;
}

// ============================================================================
// WORKSHEET PARSER & PRINTABLE HANDOUT BUILDER
// ============================================================================

export function parseWorksheetOutput(rawText: string, fallbackTitle?: string): WorksheetDraft {
  const normalized = rawText.replace(/\r\n/g, '\n').trim();
  if (!normalized) {
    return {
      title: fallbackTitle || 'Classroom Worksheet',
      courseLine: '',
      directions: '',
      wordBank: [],
      sections: [],
    };
  }

  // Optional trailing Answer Key block
  let body = normalized;
  const externalAnswers = new Map<number, string>();
  const keyMatch = normalized.match(/\n\s*(?:teacher\s*)?answer\s*key\s*:?\s*\n([\s\S]+)$/i);
  if (keyMatch && typeof keyMatch.index === 'number') {
    body = normalized.slice(0, keyMatch.index).trim();
    for (const line of keyMatch[1].split('\n')) {
      const m = stripMarkdownWrapper(line).match(/^(\d{1,3})\s*[\.\):\-]\s*(.+)$/);
      if (m) externalAnswers.set(Number(m[1]), m[2].trim());
    }
  }

  const lines = body.split('\n');
  let title = fallbackTitle?.trim() || '';
  let directions = '';
  let wordBank: string[] = [];
  const sections: WorksheetSection[] = [];
  let currentSection: WorksheetSection | null = null;
  let globalItemNum = 0;
  const now = Date.now();

  const ensureSection = (heading = 'Questions') => {
    if (!currentSection) {
      currentSection = {
        id: `sec_${now}_${sections.length}`,
        heading,
        instructions: '',
        items: [],
      };
      sections.push(currentSection);
    }
    return currentSection;
  };

  for (const rawLine of lines) {
    const trimmed = stripMarkdownWrapper(rawLine);
    if (!trimmed) continue;

    const dirMatch = trimmed.match(/^(?:directions?|student\s*directions?)\s*[:\-]\s*(.+)$/i);
    if (dirMatch) {
      directions = dirMatch[1].trim();
      continue;
    }

    const wbMatch = trimmed.match(/^word\s*bank\s*[:\-]\s*(.+)$/i);
    if (wbMatch) {
      wordBank = wbMatch[1]
        .split(/[,;|•]/)
        .map((w) => w.trim())
        .filter(Boolean);
      continue;
    }

    const secMatch = trimmed.match(/^(?:section|part)\s*[:\-]\s*(.+)$/i);
    if (secMatch) {
      currentSection = {
        id: `sec_${now}_${sections.length}`,
        heading: secMatch[1].trim(),
        instructions: '',
        items: [],
      };
      sections.push(currentSection);
      continue;
    }

    const instMatch = trimmed.match(/^instructions?\s*[:\-]\s*(.+)$/i);
    if (instMatch && currentSection) {
      currentSection.instructions = instMatch[1].trim();
      continue;
    }

    const ansMatch = trimmed.match(/^(?:answer|key|sample\s*answer)\s*[:\-]\s*(.+)$/i);
    if (ansMatch && currentSection && currentSection.items.length > 0) {
      currentSection.items[currentSection.items.length - 1].answer = ansMatch[1].trim();
      continue;
    }

    const itemMatch = trimmed.match(/^(\d{1,3})[\.\)]\s+(.+)$/);
    if (itemMatch) {
      globalItemNum = Number(itemMatch[1]);
      const sec = ensureSection();
      sec.items.push({
        id: `item_${now}_${sections.length}_${sec.items.length}`,
        prompt: itemMatch[2].trim(),
        answer: externalAnswers.get(globalItemNum) || '',
      });
      continue;
    }

    if (!title && sections.length === 0 && trimmed.length <= 120) {
      title = trimmed.replace(/^title\s*[:\-]\s*/i, '').trim();
      continue;
    }

    // Append continuation text to last item or treat as a new item
    const sec = ensureSection();
    if (sec.items.length > 0 && !trimmed.endsWith('?')) {
      sec.items[sec.items.length - 1].prompt += ` ${trimmed}`;
    } else {
      globalItemNum += 1;
      sec.items.push({
        id: `item_${now}_${sections.length}_${sec.items.length}`,
        prompt: trimmed.replace(/^[-•*]\s+/, ''),
        answer: externalAnswers.get(globalItemNum) || '',
      });
    }
  }

  return cleanWorksheetDraftText({
    title: title || 'Classroom Worksheet',
    courseLine: '',
    directions,
    wordBank,
    sections: sections.filter((s) => s.items.length > 0),
  });
}

export function buildPrintableWorksheetHtml(
  sheet: WorksheetDraft,
  includeAnswerKey: boolean
): string {
  let num = 0;
  const studentSectionsHtml = sheet.sections
    .map((sec) => {
      const itemsHtml = sec.items
        .map((item) => {
          num += 1;
          return `<div class="item">
            <div class="prompt"><strong>${num}.</strong> ${escapeHtml(item.prompt)}</div>
            <div class="line"></div>
          </div>`;
        })
        .join('');
      return `<section class="sec">
        <h2>${escapeHtml(sec.heading)}</h2>
        ${sec.instructions ? `<p class="inst">${escapeHtml(sec.instructions)}</p>` : ''}
        ${itemsHtml}
      </section>`;
    })
    .join('\n');

  let keyNum = 0;
  const keyRows = sheet.sections
    .flatMap((sec) =>
      sec.items.map((item) => {
        keyNum += 1;
        return `<li><strong>${keyNum}.</strong> ${escapeHtml(item.answer || '(Open-ended / teacher graded)')}</li>`;
      })
    )
    .join('');

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(sheet.title)}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #0f172a; margin: 0; padding: 32px; }
    .wrap { max-width: 820px; margin: 0 auto; }
    .meta-row { display: flex; justify-content: space-between; font-size: 13px; color: #475569; margin-bottom: 18px; }
    h1 { margin: 0 0 8px; font-size: 24px; border-bottom: 2px solid #0f172a; padding-bottom: 10px; }
    .dir { font-size: 14px; color: #334155; margin-bottom: 16px; }
    .wb { border: 1px solid #94a3b8; border-radius: 6px; padding: 10px 14px; margin-bottom: 22px; background: #f8fafc; font-size: 13px; }
    .sec { margin-bottom: 24px; }
    h2 { font-size: 16px; margin: 0 0 6px; color: #1e5641; }
    .inst { font-size: 13px; color: #475569; margin: 0 0 12px; font-style: italic; }
    .item { margin-bottom: 18px; page-break-inside: avoid; }
    .prompt { font-size: 14px; line-height: 1.55; }
    .line { border-bottom: 1px solid #cbd5e1; height: 24px; margin-top: 6px; }
    .key-page { page-break-before: always; margin-top: 36px; border-top: 2px dashed #94a3b8; padding-top: 24px; }
    .key-list { list-style: none; padding: 0; margin: 12px 0 0; line-height: 1.7; font-size: 14px; }
    @media print { body { padding: 0; } }
  </style>
</head>
<body>
  <div class="wrap">
    <div class="meta-row">
      <span>Name: ____________________________</span>
      <span>Date: ___________________</span>
    </div>
    <h1>${escapeHtml(sheet.title)}</h1>
    ${sheet.directions ? `<p class="dir">${escapeHtml(sheet.directions)}</p>` : ''}
    ${
      sheet.wordBank.length > 0
        ? `<div class="wb"><strong>Word Bank:</strong> ${sheet.wordBank.map(escapeHtml).join(' &nbsp;·&nbsp; ')}</div>`
        : ''
    }
    ${studentSectionsHtml}
    ${
      includeAnswerKey
        ? `<div class="key-page"><h2>Teacher Answer Key — ${escapeHtml(sheet.title)}</h2><ul class="key-list">${keyRows}</ul></div>`
        : ''
    }
  </div>
</body>
</html>`;
}

// ============================================================================
// LESSON PLAN PARSER & PRINTABLE HANDOUT BUILDER
// ============================================================================

export function parseLessonOutput(
  rawText: string,
  fallbackTitle?: string,
  fallbackCourseUnit = ''
): LessonPlanDraft {
  const normalized = rawText.replace(/\r\n/g, '\n').trim();
  if (!normalized) {
    return {
      title: fallbackTitle || 'Classroom Lesson Plan',
      courseUnit: fallbackCourseUnit,
      durationMinutes: 60,
      objectives: [],
      materials: [],
      phases: [],
      assessment: '',
      differentiation: '',
    };
  }

  const lines = normalized.split('\n');
  let title = fallbackTitle?.trim() || '';
  const objectives: string[] = [];
  const materials: string[] = [];
  const phases: LessonPhase[] = [];
  let assessment = '';
  let differentiation = '';

  let mode: 'none' | 'objectives' | 'materials' | 'phase' | 'assessment' | 'differentiation' =
    'none';
  let currentPhase: LessonPhase | null = null;
  const now = Date.now();

  for (const rawLine of lines) {
    const trimmed = stripMarkdownWrapper(rawLine);
    if (!trimmed) continue;

    if (/^(?:learning\s*)?objectives?\s*:?\s*$/i.test(trimmed)) {
      mode = 'objectives';
      continue;
    }
    const objInline = trimmed.match(/^(?:learning\s*)?objectives?\s*[:\-]\s*(.+)$/i);
    if (objInline) {
      mode = 'objectives';
      objectives.push(objInline[1].trim());
      continue;
    }

    if (/^materials?\s*:?\s*$/i.test(trimmed)) {
      mode = 'materials';
      continue;
    }
    const matInline = trimmed.match(/^materials?\s*[:\-]\s*(.+)$/i);
    if (matInline) {
      mode = 'materials';
      materials.push(matInline[1].trim());
      continue;
    }

    const phaseMatch = trimmed.match(
      /^(?:phase|step|part|activity)\s*\d*\s*[:\-]\s*(.+?)(?:\s*\((\d+)\s*(?:min|mins|minutes)\))?$/i
    );
    if (phaseMatch) {
      if (currentPhase) phases.push(currentPhase);
      currentPhase = {
        id: `phase_${now}_${phases.length}`,
        name: phaseMatch[1].trim(),
        minutes: Number(phaseMatch[2]) || 15,
        teacherActions: '',
        studentActions: '',
      };
      mode = 'phase';
      continue;
    }

    const teacherMatch = trimmed.match(/^teacher(?:\s*actions?)?\s*[:\-]\s*(.+)$/i);
    if (teacherMatch && currentPhase) {
      currentPhase.teacherActions = teacherMatch[1].trim();
      continue;
    }

    const studentMatch = trimmed.match(/^students?(?:\s*actions?)?\s*[:\-]\s*(.+)$/i);
    if (studentMatch && currentPhase) {
      currentPhase.studentActions = studentMatch[1].trim();
      continue;
    }

    const assessMatch = trimmed.match(/^(?:assessment|formative\s*assessment|exit\s*ticket)\s*[:\-]\s*(.*)$/i);
    if (assessMatch) {
      if (currentPhase) {
        phases.push(currentPhase);
        currentPhase = null;
      }
      mode = 'assessment';
      if (assessMatch[1].trim()) {
        assessment = assessMatch[1].trim();
      }
      continue;
    }

    const diffMatch = trimmed.match(/^(?:differentiation|accommodations?|ell\s*support)\s*[:\-]\s*(.*)$/i);
    if (diffMatch) {
      if (currentPhase) {
        phases.push(currentPhase);
        currentPhase = null;
      }
      mode = 'differentiation';
      if (diffMatch[1].trim()) {
        differentiation = diffMatch[1].trim();
      }
      continue;
    }

    const bulletText = trimmed.replace(/^(?:[-•*]|\d+[\.\)])\s+/, '').trim();
    if (mode === 'objectives') {
      objectives.push(bulletText);
    } else if (mode === 'materials') {
      materials.push(bulletText);
    } else if (mode === 'phase' && currentPhase) {
      if (!currentPhase.teacherActions) {
        currentPhase.teacherActions = bulletText;
      } else {
        currentPhase.studentActions = currentPhase.studentActions
          ? `${currentPhase.studentActions} ${bulletText}`
          : bulletText;
      }
    } else if (mode === 'assessment') {
      assessment = assessment ? `${assessment} ${bulletText}` : bulletText;
    } else if (mode === 'differentiation') {
      differentiation = differentiation ? `${differentiation} ${bulletText}` : bulletText;
    } else if (!title && trimmed.length <= 120) {
      title = trimmed.replace(/^title\s*[:\-]\s*/i, '').trim();
    }
  }

  if (currentPhase) phases.push(currentPhase);

  const totalMinutes = phases.reduce((sum, p) => sum + (Number(p.minutes) || 0), 0);

  return cleanLessonDraftText({
    title: title || 'Classroom Lesson Plan',
    courseUnit: fallbackCourseUnit,
    durationMinutes: totalMinutes > 0 ? totalMinutes : 60,
    objectives,
    materials,
    phases,
    assessment,
    differentiation,
  });
}

export function buildPrintableLessonHtml(plan: LessonPlanDraft): string {
  const phaseRows = plan.phases
    .map(
      (p) => `<tr>
        <td><strong>${escapeHtml(p.name)}</strong><br/><span class="min">${p.minutes} min</span></td>
        <td>${escapeHtml(p.teacherActions)}</td>
        <td>${escapeHtml(p.studentActions)}</td>
      </tr>`
    )
    .join('');

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(plan.title)}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #0f172a; margin: 0; padding: 32px; }
    .wrap { max-width: 880px; margin: 0 auto; }
    h1 { margin: 0; font-size: 24px; }
    .sub { color: #475569; font-size: 13px; margin: 6px 0 20px; border-bottom: 2px solid #1e5641; padding-bottom: 12px; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; margin-bottom: 22px; }
    .box { border: 1px solid #cbd5e1; border-radius: 8px; padding: 14px 16px; }
    h2 { margin: 0 0 8px; font-size: 14px; color: #1e5641; text-transform: uppercase; letter-spacing: 0.04em; }
    ul { margin: 0; padding-left: 18px; font-size: 13px; line-height: 1.55; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 22px; font-size: 13px; }
    th, td { border: 1px solid #cbd5e1; padding: 10px 12px; text-align: left; vertical-align: top; line-height: 1.5; }
    th { background: #f1f5f9; font-size: 12px; }
    .min { color: #1e5641; font-weight: 600; font-size: 12px; }
    @media print { body { padding: 0; } }
  </style>
</head>
<body>
  <div class="wrap">
    <h1>${escapeHtml(plan.title)}</h1>
    <div class="sub">${escapeHtml(plan.courseUnit || 'Alberta Classroom Lesson Plan')} &nbsp;·&nbsp; ${plan.durationMinutes} minutes</div>
    <div class="grid">
      <div class="box">
        <h2>Learning Objectives</h2>
        <ul>${plan.objectives.map((o) => `<li>${escapeHtml(o)}</li>`).join('')}</ul>
      </div>
      <div class="box">
        <h2>Materials</h2>
        <ul>${plan.materials.map((m) => `<li>${escapeHtml(m)}</li>`).join('')}</ul>
      </div>
    </div>
    <table>
      <thead>
        <tr><th style="width:24%">Phase &amp; Time</th><th style="width:38%">Teacher Actions</th><th style="width:38%">Student Actions</th></tr>
      </thead>
      <tbody>${phaseRows}</tbody>
    </table>
    ${plan.assessment ? `<div class="box" style="margin-bottom:14px"><h2>Assessment</h2><p style="margin:0;font-size:13px;line-height:1.55">${escapeHtml(plan.assessment)}</p></div>` : ''}
    ${plan.differentiation ? `<div class="box"><h2>Differentiation &amp; ELL Support</h2><p style="margin:0;font-size:13px;line-height:1.55">${escapeHtml(plan.differentiation)}</p></div>` : ''}
  </div>
</body>
</html>`;
}
