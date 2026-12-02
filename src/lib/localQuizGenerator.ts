import type { QuestionType, QuizDraft, QuizQuestion } from '../types';

export const SAMPLE_NOTES_PASSAGE = `Photosynthesis & Cellular Energy Notes

Photosynthesis is the process by which plants, algae, and certain bacteria convert light energy into chemical energy stored in glucose. Inside plant cells, photosynthesis occurs within specialized organelles called chloroplasts. Chlorophyll is the green pigment in chloroplasts that absorbs sunlight, primarily in the blue and red wavelengths.

The overall process requires three main inputs: sunlight, water, and carbon dioxide. Water is absorbed through the plant's roots and transported to the leaves through xylem tissue. Carbon dioxide enters the leaves through tiny pores called stomata. Because stomata regulate gas exchange, closing them helps a plant reduce water loss during hot, dry conditions.

Photosynthesis takes place in two main stages: the light-dependent reactions and the Calvin cycle. The light-dependent reactions occur in the thylakoid membranes and produce ATP, NADPH, and oxygen gas as a byproduct. The Calvin cycle takes place in the stroma and uses ATP and NADPH to fix carbon dioxide into glucose molecules.

Cellular respiration is the complementary process in which organisms break down glucose in the presence of oxygen to release usable ATP energy. Most of cellular respiration occurs inside the mitochondria, often referred to as the powerhouse of the cell. When light intensity increases, the rate of photosynthesis generally increases until another factor such as carbon dioxide concentration or temperature becomes limiting.

In 1779, Jan Ingenhousz discovered that plants only release oxygen when exposed to light. Today, scientists estimate that marine algae and phytoplankton produce over 50% of Earth's atmospheric oxygen.
`;

export interface LocalGeneratorOptions {
  title?: string;
  targetCount?: number;
  questionTypes?: QuestionType[];
  defaultPoints?: number;
}

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'that', 'with', 'this', 'from', 'have', 'were', 'been',
  'which', 'their', 'there', 'about', 'would', 'could', 'should', 'these', 'those',
  'into', 'through', 'during', 'before', 'after', 'above', 'below', 'between',
  'under', 'again', 'further', 'then', 'once', 'here', 'when', 'where', 'while',
  'both', 'each', 'more', 'most', 'other', 'some', 'such', 'only', 'same', 'than',
  'very', 'also', 'many', 'much', 'often', 'usually', 'generally', 'primarily',
  'main', 'important', 'called', 'known', 'process', 'example', 'however',
  'therefore', 'because', 'although', 'since', 'until', 'using', 'used', 'make',
  'makes', 'made', 'take', 'takes', 'took', 'form', 'forms', 'help', 'helps',
  'within', 'inside', 'outside', 'along', 'around', 'over', 'into', 'onto',
  'what', 'does', 'they', 'them', 'your', 'will', 'just', 'like', 'well',
  'even', 'still', 'also', 'first', 'second', 'third', 'three', 'four', 'five',
  'today', 'scientists', 'estimate', 'often', 'referred', 'overall', 'certain',
]);

interface ExtractedDefinition {
  term: string;
  definition: string;
  sentence: string;
}

interface ExtractedList {
  stem: string;
  items: string[];
  sentence: string;
}

interface ExtractedCauseEffect {
  cause: string;
  effect: string;
  sentence: string;
}

function cleanWhitespace(text: string): string {
  return text.replace(/\r\n/g, '\n').replace(/[ \t]+/g, ' ').trim();
}

function splitSentences(text: string): { headings: string[]; sentences: string[] } {
  const headings: string[] = [];
  const bodyLines: string[] = [];

  for (const rawLine of text.split('\n')) {
    const line = rawLine.trim();
    if (!line) continue;
    const isMarkdownHeading = /^#{1,4}\s+/.test(line);
    const looksLikeHeading =
      isMarkdownHeading ||
      (line.length <= 80 &&
        !/[.!?]$/.test(line) &&
        line.split(/\s+/).length <= 12 &&
        !/^\s*[-•*]\s+/.test(line));

    if (looksLikeHeading) {
      headings.push(line.replace(/^#{1,4}\s+/, '').trim());
    } else {
      bodyLines.push(line.replace(/^[-•*]\s+/, ''));
    }
  }

  const joined = bodyLines.join(' ');
  // Protect common abbreviations and decimals before splitting
  const protectedText = joined
    .replace(/\b(Dr|Mr|Mrs|Ms|Prof|St|vs|etc|e\.g|i\.e|No|Fig|Ch)\./gi, '$1__DOT__')
    .replace(/(\d)\.(\d)/g, '$1__DOT__$2');

  const rawSentences = protectedText
    .split(/(?<=[.!?])\s+(?=[A-Z0-9"“])/)
    .map((s) => s.replace(/__DOT__/g, '.').trim())
    .filter((s) => s.length >= 32 && s.length <= 360 && /[a-zA-Z]{3,}/.test(s));

  return { headings, sentences: rawSentences };
}

function normalizeKey(str: string): string {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function capitalizeFirst(str: string): string {
  const t = str.trim();
  if (!t) return t;
  return t.charAt(0).toUpperCase() + t.slice(1);
}

function extractDefinitions(sentences: string[]): ExtractedDefinition[] {
  const defs: ExtractedDefinition[] = [];
  const seenTerms = new Set<string>();

  for (const sentence of sentences) {
    // Pattern 1: "Term is/are the/a/an <noun phrase definition>." OR explicit definition verbs
    const p1 = sentence.match(
      /^([A-Z][A-Za-z0-9' -]{2,42}?)\s+(?:(?:is|are)\s+((?:the|a|an)\s+[^.;]{16,190})|(?:refers to|means|is defined as|describes)\s+([^.;]{16,190}))\.?$/
    );
    if (p1) {
      const term = p1[1].replace(/^(?:The|A|An)\s+/i, '').trim();
      const rawDef = (p1[2] || p1[3] || '').trim().replace(/\.$/, '');
      const wordCount = term.split(/\s+/).length;
      const lower = term.toLowerCase();
      if (
        rawDef.length >= 16 &&
        wordCount >= 1 &&
        wordCount <= 5 &&
        !STOP_WORDS.has(lower) &&
        !/^(it|this|that|they|there|these|those|most|many|some|today|however|when|while|if)\b/i.test(term) &&
        !seenTerms.has(lower)
      ) {
        seenTerms.add(lower);
        defs.push({ term, definition: rawDef, sentence });
        continue;
      }
    }

    // Pattern 2: "... <noun phrase> called/known as/termed <Term>."
    const p2 = sentence.match(
      /^(.{18,170}?)\s+(?:often\s+|also\s+)?(?:called|known as|termed|referred to as)\s+([A-Za-z][A-Za-z0-9' -]{2,36})\.?$/i
    );
    if (p2) {
      const term = p2[2].replace(/^(?:the|a|an)\s+/i, '').trim();
      const lower = term.toLowerCase();
      if (
        term.split(/\s+/).length <= 4 &&
        !STOP_WORDS.has(lower) &&
        !seenTerms.has(lower)
      ) {
        seenTerms.add(lower);
        const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const blanked = sentence.replace(new RegExp(`\\b${escaped}\\b`, 'i'), '________');
        defs.push({ term, definition: `CLOZE::${blanked}`, sentence });
      }
    }
  }

  return defs;
}

function extractLists(sentences: string[]): ExtractedList[] {
  const lists: ExtractedList[] = [];

  for (const sentence of sentences) {
    // Prefer explicit colon-delimited lists first (e.g. "The process requires three main inputs: sunlight, water, and carbon dioxide.")
    const colonMatch = sentence.match(/^([^:]{12,115}):\s*([^.;]{10,160})\.?$/);
    const verbMatch = !colonMatch
      ? sentence.match(
          /^(.{12,110}?(?:requires|includes|contains|produces|uses|consists of|such as))\s+([^.;]{12,150})\.?$/i
        )
      : null;

    const m = colonMatch || verbMatch;
    if (!m) continue;

    const lead = m[1].trim();
    const rawList = m[2].trim();
    if (!rawList.includes(',') && !/\band\b/i.test(rawList)) continue;

    const parts = rawList
      .replace(/\s+as\s+a\s+byproduct$/i, '')
      .replace(/\s+and\s+/gi, ', ')
      .split(',')
      .map((item) =>
        item
          .trim()
          .replace(/^(?:the|a|an)\s+/i, '')
          .replace(/\.$/, '')
          .trim()
      )
      .filter((item) => item.length >= 2 && item.length <= 45 && item.split(/\s+/).length <= 5 && !item.includes(':'));

    const unique = Array.from(new Set(parts));
    if (unique.length >= 2 && unique.length <= 5) {
      lists.push({ stem: lead, items: unique, sentence });
    }
  }

  return lists;
}

function extractCauseEffects(sentences: string[]): ExtractedCauseEffect[] {
  const out: ExtractedCauseEffect[] = [];
  for (const sentence of sentences) {
    // "Because <cause>, <effect>."
    const m1 = sentence.match(/^Because\s+([^,]{12,110}),\s+([^.]{15,150})\.?$/i);
    if (m1) {
      out.push({ cause: m1[1].trim(), effect: m1[2].trim(), sentence });
      continue;
    }
    // "When <cause>, <effect>."
    const m2 = sentence.match(/^When\s+([^,]{12,110}),\s+([^.]{15,150})\.?$/i);
    if (m2) {
      out.push({ cause: m2[1].trim(), effect: m2[2].trim(), sentence });
      continue;
    }
    // "<effect> because <cause>."
    const m3 = sentence.match(/^([^.]{15,120}?)\s+because\s+([^.]{12,120})\.?$/i);
    if (m3) {
      out.push({ cause: m3[2].trim(), effect: m3[1].trim(), sentence });
    }
  }
  return out;
}

function buildVocabularyPool(
  sentences: string[],
  definitions: ExtractedDefinition[],
  lists: ExtractedList[]
): string[] {
  const scores = new Map<string, { display: string; score: number }>();

  const bump = (raw: string, amount: number) => {
    const cleaned = raw.trim().replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9%]+$/g, '');
    const lower = cleaned.toLowerCase();
    if (cleaned.length < 3 || cleaned.length > 42 || STOP_WORDS.has(lower)) return;
    if (/^\d+$/.test(cleaned)) return;
    const existing = scores.get(lower);
    if (existing) {
      existing.score += amount;
    } else {
      scores.set(lower, { display: cleaned, score: amount });
    }
  };

  definitions.forEach((d) => bump(d.term, 8));
  lists.forEach((l) => l.items.forEach((it) => bump(it, 5)));

  for (const s of sentences) {
    // Multi-word capitalized concepts (not starting sentence)
    const afterStart = s.slice(1);
    const properMatches = afterStart.match(/\b[A-Z][a-z]+(?:\s+[A-Z][a-z]+){0,2}\b/g) || [];
    for (const pm of properMatches) {
      bump(pm, 4);
    }

    // Technical / domain single nouns (>= 5 chars, non-stop)
    const words = s.match(/\b[A-Za-z][a-z]{4,}\b/g) || [];
    for (const w of words) {
      const lower = w.toLowerCase();
      if (!STOP_WORDS.has(lower) && !/(?:ing|ly|ed)$/.test(lower)) {
        bump(lower, 1.5);
      }
    }
  }

  return Array.from(scores.values())
    .sort((a, b) => b.score - a.score)
    .map((entry) => entry.display);
}

function pickDistractors(
  correct: string,
  pool: string[],
  count: number,
  seed: number
): string[] {
  const correctKey = normalizeKey(correct);
  const candidates = pool.filter((item) => {
    const k = normalizeKey(item);
    return (
      k.length >= 2 &&
      k !== correctKey &&
      !k.includes(correctKey) &&
      !correctKey.includes(k)
    );
  });

  const picked: string[] = [];
  if (candidates.length > 0) {
    for (let i = 0; i < candidates.length && picked.length < count; i++) {
      const item = candidates[(seed + i) % candidates.length];
      if (!picked.some((p) => normalizeKey(p) === normalizeKey(item))) {
        picked.push(item);
      }
    }
  }
  return picked;
}

function rotateOptions(options: string[], seed: number): string[] {
  if (options.length <= 1) return options;
  const shift = seed % options.length;
  return [...options.slice(shift), ...options.slice(0, shift)];
}

function generateNumericDistractors(answer: string, seed: number): string[] {
  const pctMatch = answer.match(/^(\d+(?:\.\d+)?)%$/);
  if (pctMatch) {
    const base = Number(pctMatch[1]);
    const offsets = [-25, -10, 15, 25, -15, 30];
    const out: string[] = [];
    for (let i = 0; i < offsets.length && out.length < 3; i++) {
      const val = Math.max(1, Math.min(99, Math.round(base + offsets[(seed + i) % offsets.length])));
      const label = `${val}%`;
      if (label !== answer && !out.includes(label)) out.push(label);
    }
    return out;
  }

  const yearMatch = answer.match(/^(1[5-9]\d{2}|20[0-2]\d)$/);
  if (yearMatch) {
    const yr = Number(yearMatch[1]);
    const deltas = [-12, -5, 7, 14, -20, 10];
    const out: string[] = [];
    for (let i = 0; i < deltas.length && out.length < 3; i++) {
      const candidate = String(yr + deltas[(seed + i) % deltas.length]);
      if (candidate !== answer && !out.includes(candidate)) out.push(candidate);
    }
    return out;
  }

  return [];
}

function mutateStatementForFalse(
  sentence: string,
  vocabPool: string[],
  seed: number
): { mutated: string; explanation: string } | null {
  // Strategy 1: Flip directional/polarity words cleanly
  const swaps: Array<[RegExp, string]> = [
    [/\bincreases\b/i, 'decreases'],
    [/\bdecreases\b/i, 'increases'],
    [/\breduce\b/i, 'increase'],
    [/\brequires\b/i, 'does not require'],
    [/\bonly\b/i, 'never'],
    [/\bmostly\b/i, 'rarely'],
    [/\balways\b/i, 'never'],
  ];

  for (const [regex, replacement] of swaps) {
    if (regex.test(sentence)) {
      const mutated = sentence.replace(regex, replacement);
      if (mutated !== sentence) {
        return {
          mutated,
          explanation: `False — according to the notes: "${sentence}"`,
        };
      }
    }
  }

  // Strategy 2: Swap a key term in the sentence with another domain term from the passage
  for (const term of vocabPool) {
    if (term.length < 5) continue;
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const termRe = new RegExp(`\\b${escaped}\\b`);
    if (termRe.test(sentence)) {
      const [alt] = pickDistractors(term, vocabPool, 1, seed + 3);
      if (alt) {
        return {
          mutated: sentence.replace(termRe, alt),
          explanation: `False — the correct term from the notes is "${term}" ("${sentence}")`,
        };
      }
    }
  }

  return null;
}

export function generateQuizFromNotes(
  rawText: string,
  options: LocalGeneratorOptions = {}
): QuizDraft {
  const cleaned = cleanWhitespace(rawText);
  const targetCount = Math.max(1, Math.min(50, options.targetCount ?? 10));
  const defaultPoints = Math.max(0, Math.min(100, options.defaultPoints ?? 2));
  const allowedTypes = new Set<QuestionType>(
    options.questionTypes && options.questionTypes.length > 0
      ? options.questionTypes
      : ['multiple_choice', 'checkbox', 'short_answer']
  );

  const { headings, sentences } = splitSentences(cleaned);
  const title =
    options.title?.trim() ||
    headings[0] ||
    'Reading Comprehension & Concepts Quiz';

  if (sentences.length === 0) {
    return {
      title,
      description: 'Answer each question based on the class reading and notes.',
      shuffleQuestions: false,
      questions: [],
    };
  }

  const definitions = extractDefinitions(sentences);
  const lists = extractLists(sentences);
  const causeEffects = extractCauseEffects(sentences);
  const vocabPool = buildVocabularyPool(sentences, definitions, lists);

  const now = Date.now();
  const questions: QuizQuestion[] = [];
  const usedSentences = new Set<string>();
  const usedPromptKeys = new Set<string>();

  const pushQuestion = (q: Omit<QuizQuestion, 'id'>, sourceSentence?: string) => {
    const key = normalizeKey(q.prompt);
    if (!key || usedPromptKeys.has(key)) return false;
    usedPromptKeys.add(key);
    if (sourceSentence) usedSentences.add(sourceSentence);
    questions.push({
      ...q,
      id: `q_${now}_${questions.length}_${Math.random().toString(36).slice(2, 5)}`,
    });
    return true;
  };

  // 1. Definition-based Multiple Choice & Short Answer questions (highest classroom quality)
  for (let i = 0; i < definitions.length && questions.length < targetCount; i++) {
    const def = definitions[i];
    const isClozeDef = def.definition.startsWith('CLOZE::');
    const clozeBody = isClozeDef ? def.definition.slice('CLOZE::'.length) : '';
    const cleanDef = def.definition.replace(/^(?:the|a|an)\s+/i, '');

    if (allowedTypes.has('multiple_choice') && vocabPool.length >= 3) {
      const distractors = pickDistractors(def.term, vocabPool, 3, i * 3 + 1);
      if (distractors.length >= 2) {
        const opts = rotateOptions([def.term, ...distractors].map(capitalizeFirst), i + 1);
        const correctOpt = capitalizeFirst(def.term);
        const promptText = isClozeDef
          ? `Which term best completes this statement from the notes? "${clozeBody}"`
          : `According to the notes, which term best refers to ${def.definition.charAt(0).toLowerCase()}${def.definition.slice(1)}?`;
        pushQuestion(
          {
            type: 'multiple_choice',
            prompt: promptText,
            options: opts,
            correctAnswers: [correctOpt],
            points: defaultPoints,
            required: true,
            feedbackCorrect: `Correct! ${def.sentence}`,
            feedbackIncorrect: `Review the notes: ${def.sentence}`,
          },
          def.sentence
        );
        continue;
      }
    }

    if (allowedTypes.has('short_answer')) {
      const shortPrompt = isClozeDef
        ? `Fill in the blank based on the notes: "${clozeBody}"`
        : `Identify the term described as: ${cleanDef}.`;
      pushQuestion(
        {
          type: 'short_answer',
          prompt: shortPrompt,
          options: [],
          correctAnswers: [def.term],
          points: defaultPoints,
          required: true,
          feedbackCorrect: `Correct! ${def.sentence}`,
          feedbackIncorrect: `Expected term: ${def.term}.`,
        },
        def.sentence
      );
    }
  }

  // 2. Multi-Select (Checkboxes) from enumerated lists in the passage
  if (allowedTypes.has('checkbox')) {
    for (let i = 0; i < lists.length && questions.length < targetCount; i++) {
      const lst = lists[i];
      const distractors = pickDistractors(
        lst.items.join(' '),
        vocabPool.filter(
          (v) => !lst.items.some((it) => normalizeKey(it) === normalizeKey(v))
        ),
        2,
        i * 2 + 5
      );
      const allOptions = rotateOptions(
        Array.from(new Set([...lst.items, ...distractors].map(capitalizeFirst))),
        i + 2
      );
      const correctList = lst.items.map(capitalizeFirst).filter((c) => allOptions.includes(c));
      if (allOptions.length >= 3 && correctList.length >= 2) {
        const cleanStem = lst.stem.replace(/^(?:the\s+overall\s+|the\s+)/i, '');
        pushQuestion(
          {
            type: 'checkbox',
            prompt: `Based on the notes, select all items connected to "${cleanStem}":`,
            options: allOptions,
            correctAnswers: correctList,
            points: defaultPoints,
            required: true,
            feedbackCorrect: `Correct! ${lst.sentence}`,
            feedbackIncorrect: `Check the reading: ${lst.sentence}`,
          },
          lst.sentence
        );
      }
    }
  }

  // 3. Cause & Effect / Process Multiple Choice
  if (allowedTypes.has('multiple_choice')) {
    const effectPool = causeEffects.map((ce) => capitalizeFirst(ce.effect));
    const fallbackClauses = sentences
      .filter((s) => s.length <= 120)
      .map((s) => s.replace(/\.$/, ''));

    for (let i = 0; i < causeEffects.length && questions.length < targetCount; i++) {
      const ce = causeEffects[i];
      if (usedSentences.has(ce.sentence)) continue;

      const correctAnswer = capitalizeFirst(ce.effect.replace(/\.$/, ''));
      const distractorPool = [
        ...effectPool,
        ...definitions
          .filter((d) => !d.definition.startsWith('CLOZE::'))
          .map((d) => capitalizeFirst(d.definition)),
        ...fallbackClauses,
      ].filter((c) => c.length >= 16 && c.length <= 130 && !normalizeKey(ce.sentence).includes(normalizeKey(c)));

      const distractors = pickDistractors(correctAnswer, distractorPool, 3, i + 2);
      if (distractors.length >= 2) {
        const opts = rotateOptions([correctAnswer, ...distractors], i + 3);
        pushQuestion(
          {
            type: 'multiple_choice',
            prompt: `According to the reading, what happens when or because ${ce.cause.charAt(0).toLowerCase()}${ce.cause.slice(1)}?`,
            options: opts,
            correctAnswers: [correctAnswer],
            points: defaultPoints,
            required: true,
            feedbackCorrect: `Correct! ${ce.sentence}`,
            feedbackIncorrect: `Re-read this key point: ${ce.sentence}`,
          },
          ce.sentence
        );
      }
    }
  }

  // 4. Contextual Cloze / Fill-in-the-Blank (Years, Percentages, and Key Domain Terms)
  const unusedSentences = sentences.filter((s) => !usedSentences.has(s));
  for (let i = 0; i < unusedSentences.length && questions.length < targetCount; i++) {
    const s = unusedSentences[i];

    // Check for year or percentage first
    const numMatch = s.match(/\b(1[5-9]\d{2}|20[0-2]\d|\d+(?:\.\d+)?%)\b/);
    if (numMatch && (allowedTypes.has('multiple_choice') || allowedTypes.has('short_answer'))) {
      const target = numMatch[1];
      const blanked = s.replace(target, '________');
      if (allowedTypes.has('multiple_choice')) {
        const numDistractors = generateNumericDistractors(target, i);
        if (numDistractors.length >= 2) {
          const opts = rotateOptions([target, ...numDistractors], i + 1);
          pushQuestion(
            {
              type: 'multiple_choice',
              prompt: `Complete this fact from the passage: "${blanked}"`,
              options: opts,
              correctAnswers: [target],
              points: defaultPoints,
              required: true,
              feedbackCorrect: `Correct! ${s}`,
              feedbackIncorrect: `From the notes: ${s}`,
            },
            s
          );
          continue;
        }
      }
      if (allowedTypes.has('short_answer')) {
        pushQuestion(
          {
            type: 'short_answer',
            prompt: `Fill in the missing value from the notes: "${blanked}"`,
            options: [],
            correctAnswers: [target],
            points: defaultPoints,
            required: true,
            feedbackCorrect: `Correct! ${s}`,
            feedbackIncorrect: `The expected answer is ${target}.`,
          },
          s
        );
        continue;
      }
    }

    // Otherwise find a high-salience vocabulary term inside this sentence
    let chosenTerm: string | null = null;
    for (const term of vocabPool) {
      if (term.length < 4) continue;
      const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const re = new RegExp(`\\b${escaped}\\b`, 'i');
      if (re.test(s)) {
        chosenTerm = s.match(re)?.[0] || term;
        break;
      }
    }

    if (!chosenTerm) continue;
    const escapedTerm = chosenTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const blankedSentence = s.replace(new RegExp(`\\b${escapedTerm}\\b`), '________');

    // Alternate between Short Answer and Multiple Choice Cloze if both are enabled
    const preferShort =
      allowedTypes.has('short_answer') &&
      (!allowedTypes.has('multiple_choice') || questions.length % 3 === 1);

    if (preferShort) {
      pushQuestion(
        {
          type: 'short_answer',
          prompt: `Fill in the blank based on the notes: "${blankedSentence}"`,
          options: [],
          correctAnswers: [chosenTerm],
          points: defaultPoints,
          required: true,
          feedbackCorrect: `Correct! ${s}`,
          feedbackIncorrect: `Expected answer: ${chosenTerm}.`,
        },
        s
      );
    } else if (allowedTypes.has('multiple_choice')) {
      const distractors = pickDistractors(chosenTerm, vocabPool, 3, i * 2 + 4);
      if (distractors.length >= 2) {
        const displayAnswer =
          chosenTerm[0] === chosenTerm[0].toUpperCase()
            ? chosenTerm
            : capitalizeFirst(chosenTerm);
        const opts = rotateOptions(
          [displayAnswer, ...distractors.map(capitalizeFirst)],
          i + 2
        );
        pushQuestion(
          {
            type: 'multiple_choice',
            prompt: `Which term best completes this statement from the reading? "${blankedSentence}"`,
            options: opts,
            correctAnswers: [displayAnswer],
            points: defaultPoints,
            required: true,
            feedbackCorrect: `Correct! ${s}`,
            feedbackIncorrect: `Review the notes: ${s}`,
          },
          s
        );
      }
    }
  }

  // 5. True / False Fact-Check Questions (using remaining sentences so we hit targetCount cleanly)
  if (allowedTypes.has('multiple_choice') && questions.length < targetCount) {
    const remaining = sentences.filter((s) => !usedSentences.has(s));
    const poolForTf = remaining.length > 0 ? remaining : sentences;

    for (let i = 0; i < poolForTf.length && questions.length < targetCount; i++) {
      const s = poolForTf[i];
      const makeFalse = i % 2 === 1;
      if (makeFalse) {
        const mutated = mutateStatementForFalse(s, vocabPool, i);
        if (mutated) {
          pushQuestion(
            {
              type: 'multiple_choice',
              prompt: `True or False: ${mutated.mutated}`,
              options: ['True', 'False'],
              correctAnswers: ['False'],
              points: defaultPoints,
              required: true,
              feedbackCorrect: mutated.explanation,
              feedbackIncorrect: mutated.explanation,
            },
            s
          );
          continue;
        }
      }

      pushQuestion(
        {
          type: 'multiple_choice',
          prompt: `True or False: ${s}`,
          options: ['True', 'False'],
          correctAnswers: ['True'],
          points: defaultPoints,
          required: true,
          feedbackCorrect: 'Correct! This statement is directly supported by the notes.',
          feedbackIncorrect: `This statement is True according to the notes: "${s}"`,
        },
        s
      );
    }
  }

  // 6. Open-Ended Paragraph Synthesis Questions (if enabled)
  if (allowedTypes.has('paragraph') && questions.length < targetCount) {
    const topics = [
      ...definitions.map((d) => ({ topic: d.term, evidence: d.sentence })),
      ...headings.map((h) => ({ topic: h, evidence: sentences[0] || '' })),
      ...vocabPool.slice(0, 4).map((v) => ({
        topic: v,
        evidence: sentences.find((s) => s.toLowerCase().includes(v.toLowerCase())) || '',
      })),
    ];

    for (let i = 0; i < topics.length && questions.length < targetCount; i++) {
      const item = topics[i];
      pushQuestion({
        type: 'paragraph',
        prompt: `In your own words, explain the role or significance of ${item.topic} using at least two details from the reading.`,
        options: [],
        correctAnswers: [],
        points: Math.max(defaultPoints, 4),
        required: true,
        feedbackCorrect: item.evidence
          ? `Key reference from notes: ${item.evidence}`
          : 'Check for accurate explanation supported by details from the text.',
        feedbackIncorrect: '',
      });
    }
  }

  return {
    title,
    description: 'Answer each question carefully based on your class notes and reading.',
    shuffleQuestions: false,
    questions,
  };
}
