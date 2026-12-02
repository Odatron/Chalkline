import type {
  LessonPlanDraft,
  QuizDraft,
  SlideDeckDraft,
  WorksheetDraft,
} from '../types';

const SUPERSCRIPT_MAP: Record<string, string> = {
  '0': '⁰',
  '1': '¹',
  '2': '²',
  '3': '³',
  '4': '⁴',
  '5': '⁵',
  '6': '⁶',
  '7': '⁷',
  '8': '⁸',
  '9': '⁹',
  '+': '⁺',
  '-': '⁻',
  '−': '⁻',
  '=': '⁼',
  '(': '⁽',
  ')': '⁾',
  n: 'ⁿ',
  i: 'ⁱ',
};

const SUBSCRIPT_MAP: Record<string, string> = {
  '0': '₀',
  '1': '₁',
  '2': '₂',
  '3': '₃',
  '4': '₄',
  '5': '₅',
  '6': '₆',
  '7': '₇',
  '8': '₈',
  '9': '₉',
  '+': '₊',
  '-': '₋',
  '−': '₋',
  '=': '₌',
  '(': '₍',
  ')': '₎',
  a: 'ₐ',
  e: 'ₑ',
  h: 'ₕ',
  i: 'ᵢ',
  k: 'ₖ',
  l: 'ₗ',
  m: 'ₘ',
  n: 'ₙ',
  o: 'ₒ',
  p: 'ₚ',
  r: 'ᵣ',
  s: 'ₛ',
  t: 'ₜ',
  u: 'ᵤ',
  v: 'ᵥ',
  x: 'ₓ',
};

const LATEX_SYMBOLS: Record<string, string> = {
  // Degrees & geometry
  circ: '°',
  degree: '°',
  deg: '°',
  angle: '∠',
  measuredangle: '∡',
  triangle: '△',
  bigtriangleup: '△',
  perp: '⊥',
  parallel: '∥',
  cong: '≅',
  sim: '~',
  prime: '′',

  // Arithmetic & algebra operators
  times: '×',
  cdot: '·',
  ast: '∗',
  div: '÷',
  pm: '±',
  mp: '∓',
  le: '≤',
  leq: '≤',
  leqslant: '≤',
  ge: '≥',
  geq: '≥',
  geqslant: '≥',
  ne: '≠',
  neq: '≠',
  approx: '≈',
  equiv: '≡',
  propto: '∝',
  infty: '∞',

  // Arrows (math & chemistry)
  to: '→',
  rightarrow: '→',
  longrightarrow: '→',
  leftarrow: '←',
  longleftarrow: '←',
  leftrightarrow: '↔',
  longleftrightarrow: '↔',
  Rightarrow: '⇒',
  Leftarrow: '⇐',
  Leftrightarrow: '⇔',
  iff: '⇔',
  rightleftharpoons: '⇌',
  uparrow: '↑',
  downarrow: '↓',

  // Set theory, logic & calculus
  in: '∈',
  notin: '∉',
  subset: '⊂',
  subseteq: '⊆',
  supset: '⊃',
  supseteq: '⊇',
  cup: '∪',
  cap: '∩',
  emptyset: '∅',
  varnothing: '∅',
  therefore: '∴',
  because: '∵',
  forall: '∀',
  exists: '∃',
  neg: '¬',
  land: '∧',
  lor: '∨',
  partial: '∂',
  int: '∫',
  sum: 'Σ',
  prod: 'Π',
  nabla: '∇',
  ldots: '…',
  cdots: '…',
  dots: '…',
  bullet: '•',

  // Greek lowercase
  alpha: 'α',
  beta: 'β',
  gamma: 'γ',
  delta: 'δ',
  epsilon: 'ε',
  varepsilon: 'ε',
  zeta: 'ζ',
  eta: 'η',
  theta: 'θ',
  vartheta: 'θ',
  iota: 'ι',
  kappa: 'κ',
  lambda: 'λ',
  mu: 'μ',
  nu: 'ν',
  xi: 'ξ',
  pi: 'π',
  varpi: 'π',
  rho: 'ρ',
  varrho: 'ρ',
  sigma: 'σ',
  varsigma: 'ς',
  tau: 'τ',
  upsilon: 'υ',
  phi: 'φ',
  varphi: 'φ',
  chi: 'χ',
  psi: 'ψ',
  omega: 'ω',

  // Greek uppercase
  Gamma: 'Γ',
  Delta: 'Δ',
  Theta: 'Θ',
  Lambda: 'Λ',
  Xi: 'Ξ',
  Pi: 'Π',
  Sigma: 'Σ',
  Upsilon: 'Υ',
  Phi: 'Φ',
  Psi: 'Ψ',
  Omega: 'Ω',

  // Named math functions (rendered cleanly as plain text)
  sin: 'sin',
  cos: 'cos',
  tan: 'tan',
  csc: 'csc',
  sec: 'sec',
  cot: 'cot',
  arcsin: 'arcsin',
  arccos: 'arccos',
  arctan: 'arctan',
  sinh: 'sinh',
  cosh: 'cosh',
  tanh: 'tanh',
  log: 'log',
  ln: 'ln',
  lim: 'lim',
  max: 'max',
  min: 'min',
  det: 'det',
  exp: 'exp',
  mod: 'mod',

  // Spacing / layout directives
  quad: ' ',
  qquad: ' ',
  displaystyle: '',
  textstyle: '',
  scriptstyle: '',
  limits: '',
  nolimits: '',
  left: '',
  right: '',
  big: '',
  Big: '',
  bigg: '',
  Bigg: '',
  bigl: '',
  bigr: '',
  Bigl: '',
  Bigr: '',
};

const TEXT_WRAPPER_COMMANDS = new Set([
  'text',
  'textrm',
  'textbf',
  'textit',
  'textsf',
  'texttt',
  'mathrm',
  'mathbf',
  'mathit',
  'mathsf',
  'mathtt',
  'mathcal',
  'mathbb',
  'operatorname',
  'mbox',
  'hbox',
  'unit',
  'si',
]);

function readBracedGroup(str: string, openBraceIdx: number): { content: string; endIdx: number } | null {
  if (str[openBraceIdx] !== '{') return null;
  let depth = 0;
  for (let i = openBraceIdx; i < str.length; i++) {
    const ch = str[i];
    if (ch === '\\' && i + 1 < str.length) {
      i += 1;
      continue;
    }
    if (ch === '{') depth += 1;
    else if (ch === '}') {
      depth -= 1;
      if (depth === 0) {
        return { content: str.slice(openBraceIdx + 1, i), endIdx: i + 1 };
      }
    }
  }
  return null;
}

function toUnicodeSuper(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (trimmed === '\\circ' || trimmed === '°') return '°';
  if (trimmed === '\\prime' || trimmed === "'") return '′';
  if (trimmed === '\\prime\\prime' || trimmed === "''") return '″';

  let out = '';
  for (const ch of trimmed) {
    if (ch === ' ') continue;
    const mapped = SUPERSCRIPT_MAP[ch];
    if (!mapped) return null;
    out += mapped;
  }
  return out;
}

function toUnicodeSub(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  let out = '';
  for (const ch of trimmed) {
    if (ch === ' ') continue;
    const mapped = SUBSCRIPT_MAP[ch];
    if (!mapped) return null;
    out += mapped;
  }
  return out;
}

function formatChemicalFormula(raw: string): string {
  let s = raw.trim();
  s = s.replace(/<->|<=>/g, '⇌').replace(/->/g, '→').replace(/<-/g, '←');
  // Explicit superscript charges like Fe^{2+} or SO4^{2-}
  s = s.replace(/\^\{([^}]+)\}/g, (_, charge: string) => toUnicodeSuper(charge) ?? `^(${charge})`);
  // Element/paren followed by digits -> subscript digits (e.g., H2O -> H₂O, Ca(OH)2 -> Ca(OH)₂)
  s = s.replace(/([A-Za-z)\]])(\d+)/g, (_, prefix: string, digits: string) => {
    const sub = toUnicodeSub(digits);
    return sub ? `${prefix}${sub}` : `${prefix}${digits}`;
  });
  return s;
}

function needsFractionParens(part: string): boolean {
  const t = part.trim();
  if (!t) return false;
  if (t.startsWith('(') && t.endsWith(')')) return false;
  return /[+\-−\s/]/.test(t);
}

/**
 * Converts a single LaTeX math expression (without outer $ delimiters) into crisp plain Unicode.
 */
export function convertLatexExpression(rawExpr: string): string {
  let expr = rawExpr.trim();
  if (!expr) return '';

  // Remove explicit LaTeX spacing escapes and normalize degree/prime superscripts first
  // (must run before \text{C} unwrapping so $100^\circ\text{C}$ becomes 100°C, not 100^\circC)
  expr = expr
    .replace(/\\[,;:!]/g, ' ')
    .replace(/\\ /g, ' ')
    .replace(/\\\\/g, '; ')
    .replace(/\^\s*\{\s*\\circ\s*\}/g, '°')
    .replace(/\^\s*\\circ\b/g, '°')
    .replace(/\^\s*\{\s*\\prime\s*\\prime\s*\}/g, '″')
    .replace(/\^\s*\{\s*\\prime\s*\}/g, '′')
    .replace(/\^\s*\\prime\b/g, '′');

  // Process structural commands iteratively (handles nested \frac, \sqrt, \text, \ce, etc.)
  for (let pass = 0; pass < 8; pass++) {
    let changed = false;

    // \ce{...} chemistry formulas
    const ceIdx = expr.indexOf('\\ce{');
    if (ceIdx !== -1) {
      const grp = readBracedGroup(expr, ceIdx + 3);
      if (grp) {
        const converted = formatChemicalFormula(grp.content);
        expr = expr.slice(0, ceIdx) + converted + expr.slice(grp.endIdx);
        changed = true;
        continue;
      }
    }

    // \frac{a}{b}, \dfrac{a}{b}, \tfrac{a}{b}, \cfrac{a}{b}
    const fracMatch = expr.match(/\\(?:d|t|c)?frac\s*\{/);
    if (fracMatch && typeof fracMatch.index === 'number') {
      const firstOpen = expr.indexOf('{', fracMatch.index);
      const numGrp = readBracedGroup(expr, firstOpen);
      if (numGrp) {
        let nextIdx = numGrp.endIdx;
        while (nextIdx < expr.length && /\s/.test(expr[nextIdx])) nextIdx++;
        const denGrp = readBracedGroup(expr, nextIdx);
        if (denGrp) {
          const numClean = convertLatexExpression(numGrp.content);
          const denClean = convertLatexExpression(denGrp.content);
          const numStr = needsFractionParens(numClean) ? `(${numClean})` : numClean;
          const denStr = needsFractionParens(denClean) ? `(${denClean})` : denClean;
          expr = expr.slice(0, fracMatch.index) + `${numStr}/${denStr}` + expr.slice(denGrp.endIdx);
          changed = true;
          continue;
        }
      }
    }

    // \sqrt[n]{x} or \sqrt{x}
    const sqrtMatch = expr.match(/\\sqrt(?:\s*\[([^\]]+)\])?\s*\{/);
    if (sqrtMatch && typeof sqrtMatch.index === 'number') {
      const openIdx = expr.indexOf('{', sqrtMatch.index);
      const grp = readBracedGroup(expr, openIdx);
      if (grp) {
        const rootIdx = sqrtMatch[1] ? convertLatexExpression(sqrtMatch[1]) : '';
        const inner = convertLatexExpression(grp.content);
        const simpleInner = /^[A-Za-z0-9.πθ]+$/.test(inner);
        const body = simpleInner ? inner : `(${inner})`;
        let prefix = '√';
        if (rootIdx === '3') prefix = '∛';
        else if (rootIdx === '4') prefix = '∜';
        else if (rootIdx) {
          const sup = toUnicodeSuper(rootIdx);
          prefix = sup ? `${sup}√` : `${rootIdx}√`;
        }
        expr = expr.slice(0, sqrtMatch.index) + `${prefix}${body}` + expr.slice(grp.endIdx);
        changed = true;
        continue;
      }
    }

    // Text & styling wrappers like \text{m/s}, \mathrm{cm}, \overline{AB}, \vec{v}, \hat{x}, \bar{x}
    const cmdMatch = expr.match(/\\([a-zA-Z]+)\s*\{/);
    if (cmdMatch && typeof cmdMatch.index === 'number') {
      const cmd = cmdMatch[1];
      const openIdx = expr.indexOf('{', cmdMatch.index);
      const grp = readBracedGroup(expr, openIdx);
      if (grp) {
        if (TEXT_WRAPPER_COMMANDS.has(cmd)) {
          expr = expr.slice(0, cmdMatch.index) + grp.content + expr.slice(grp.endIdx);
          changed = true;
          continue;
        }
        if (cmd === 'vec' || cmd === 'overrightarrow' || cmd === 'overline' || cmd === 'bar' || cmd === 'hat') {
          const inner = convertLatexExpression(grp.content);
          expr = expr.slice(0, cmdMatch.index) + inner + expr.slice(grp.endIdx);
          changed = true;
          continue;
        }
        if (cmd === 'binom') {
          let nextIdx = grp.endIdx;
          while (nextIdx < expr.length && /\s/.test(expr[nextIdx])) nextIdx++;
          const secondGrp = readBracedGroup(expr, nextIdx);
          if (secondGrp) {
            const top = convertLatexExpression(grp.content);
            const bot = convertLatexExpression(secondGrp.content);
            expr = expr.slice(0, cmdMatch.index) + `C(${top}, ${bot})` + expr.slice(secondGrp.endIdx);
            changed = true;
            continue;
          }
        }
      }
    }

    if (!changed) break;
  }

  // Degrees & primes before general superscript conversion
  expr = expr
    .replace(/\^\s*\{\s*\\circ\s*\}/g, '°')
    .replace(/\^\s*\\circ\b/g, '°')
    .replace(/\^\s*\{\s*\\prime\s*\\prime\s*\}/g, '″')
    .replace(/\^\s*\{\s*\\prime\s*\}/g, '′')
    .replace(/\^\s*\\prime\b/g, '′');

  // Replace named LaTeX symbols & functions
  expr = expr.replace(/\\([a-zA-Z]+)/g, (full, name: string) => {
    if (name in LATEX_SYMBOLS) {
      return LATEX_SYMBOLS[name];
    }
    return full;
  });

  // Escaped punctuation inside math
  expr = expr
    .replace(/\\%/g, '%')
    .replace(/\\\$/g, '$')
    .replace(/\\&/g, '&')
    .replace(/\\#/g, '#')
    .replace(/\\_/g, '_')
    .replace(/\\\{/g, '{')
    .replace(/\\\}/g, '}');

  // Superscripts: ^{...} then single-char ^x
  let supGuard = 0;
  while (expr.includes('^{') && supGuard++ < 20) {
    const idx = expr.indexOf('^{');
    const grp = readBracedGroup(expr, idx + 1);
    if (!grp) break;
    const inner = grp.content.trim();
    const uni = toUnicodeSuper(inner);
    const replacement =
      uni !== null
        ? uni
        : inner.length === 1
        ? `^${inner}`
        : `^(${inner})`;
    expr = expr.slice(0, idx) + replacement + expr.slice(grp.endIdx);
  }
  expr = expr.replace(/\^([0-9ni+\-=])/g, (_, ch: string) => SUPERSCRIPT_MAP[ch] ?? `^${ch}`);

  // Subscripts: _{...} then single-char _x
  let subGuard = 0;
  while (expr.includes('_{') && subGuard++ < 20) {
    const idx = expr.indexOf('_{');
    const grp = readBracedGroup(expr, idx + 1);
    if (!grp) break;
    const inner = grp.content.trim();
    const uni = toUnicodeSub(inner);
    const replacement =
      uni !== null
        ? uni
        : inner.length === 1
        ? `_${inner}`
        : `_(${inner})`;
    expr = expr.slice(0, idx) + replacement + expr.slice(grp.endIdx);
  }
  expr = expr.replace(/_([0-9aehiklmnoprstuvx])/g, (_, ch: string) => SUBSCRIPT_MAP[ch] ?? `_${ch}`);

  // Strip stray unescaped LaTeX grouping braces (e.g., {45}°)
  expr = expr.replace(/\{([^{}]*)\}/g, '$1');

  // Tidy whitespace around punctuation/symbols
  return expr
    .replace(/\s+°/g, '°')
    .replace(/\s+%/g, '%')
    .replace(/\(\s+/g, '(')
    .replace(/\s+\)/g, ')')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}

const CURRENCY_PROSE_WORD_RE =
  /\b(?:and|or|to|for|from|with|per|each|cost|costs|paid|spent|total|more|less|than|plus|minus|is|are|was|were|the|of|in|on|at|if|when|while|saves|earns|worth|price|tax|discount|buy|buys|bought|sell|sells|sold)\b/i;

function looksLikeInlineLatex(inner: string): boolean {
  if (!inner || /^\s|\s$/.test(inner)) return false;
  // Reject ranges like "$45-$60" where inner is "45-" or "45–"
  if (/^\d+(?:[.,]\d+)?\s*[-–—]$/.test(inner)) return false;
  // If it contains an explicit LaTeX command like \circ, \frac, \text, etc., definitely LaTeX
  if (/\\[a-zA-Z%$]/.test(inner)) return true;
  // Reject currency prose spans like "$45 and $60" or "$10 for a book and $5"
  if (CURRENCY_PROSE_WORD_RE.test(inner)) return false;
  // Contains math syntax (^, _, =, <, >, +, *, /, parentheses, brackets, unicode math)
  if (/[\^_=<>+*\/()[\]|°±×÷≤≥≠≈πθ]/.test(inner)) return true;
  // Single variable, negative number, short algebraic term (e.g. "x", "-5", "2x", "3.14", "AB")
  if (/^-?[A-Za-z0-9.,']{1,12}$/.test(inner)) return true;
  return false;
}

/**
 * Converts LaTeX math ($45^\circ$, \frac{1}{2}, $$...$$, \(...\), \[...\]) and
 * stray inline markdown (**bold**, `code`) into clean plain-text Unicode suitable
 * for Chalkline, Google Forms, Google Slides, Google Docs, CSV, and printable HTML.
 * Preserves real currency values like "$45 and $60" or "$12.50".
 */
export function cleanAiMathText(input: string): string {
  if (!input) return '';

  let text = input;

  // 1. Protect escaped currency dollar signs (\$) temporarily
  const ESCAPED_DOLLAR = '\uE001';
  text = text.replace(/\\\$/g, ESCAPED_DOLLAR);

  // 2. Display math $$...$$ (unambiguous LaTeX)
  text = text.replace(/\$\$([\s\S]+?)\$\$/g, (_, inner: string) => convertLatexExpression(inner));

  // 3. Explicit LaTeX delimiters \[...\] and \(...\)
  text = text.replace(/\\\[([\s\S]+?)\\\]/g, (_, inner: string) => convertLatexExpression(inner));
  text = text.replace(/\\\(([\s\S]+?)\\\)/g, (_, inner: string) => convertLatexExpression(inner));

  // 4. Inline $...$ math (currency-safe)
  text = text.replace(/\$([^\n$]+?)\$/g, (full, inner: string, offset: number, source: string) => {
    const nextChar = source[offset + full.length];
    // Never treat "$5$6" as math
    if (nextChar && /\d/.test(nextChar)) return full;
    if (!looksLikeInlineLatex(inner)) return full;
    return convertLatexExpression(inner);
  });

  // 5. Bare LaTeX commands left outside $...$ (e.g., "45^\circ", "\frac{3}{4}", "\sqrt{16}", "\theta")
  text = text
    .replace(/\^\s*\{\s*\\circ\s*\}/g, '°')
    .replace(/\^\s*\\circ\b/g, '°')
    .replace(/\\(?:degree|deg)\b/g, '°');

  // Bare \frac{a}{b} or \sqrt{x} outside $...$
  if (/\\(?:[dtc]?frac|sqrt|ce|text|mathrm)\s*[\[{]/.test(text)) {
    text = text.replace(
      /\\(?:(?:[dtc]?frac\s*\{[^{}]*\}\s*\{[^{}]*\})|(?:sqrt(?:\s*\[[^\]]+\])?\s*\{[^{}]*\})|(?:(?:ce|text|mathrm)\s*\{[^{}]*\}))/g,
      (match) => convertLatexExpression(match)
    );
  }

  // Bare Greek / operator LaTeX tokens outside $...$ (only well-known math tokens)
  text = text.replace(
    /\\(times|div|pm|mp|leq?|geq?|neq?|approx|equiv|infty|rightarrow|leftarrow|leftrightarrow|rightleftharpoons|angle|triangle|perp|parallel|theta|pi|alpha|beta|gamma|delta|Delta|lambda|mu|sigma|omega|Omega|phi|circ)\b/g,
    (_, name: string) => LATEX_SYMBOLS[name] ?? `\\${name}`
  );

  // Bare scientific / math exponents like 10^{-3} or cm^{2}
  text = text.replace(/([A-Za-z0-9)\]])\^\{([0-9ni+\-=()]+)\}/g, (full, base: string, exp: string) => {
    const sup = toUnicodeSuper(exp);
    return sup ? `${base}${sup}` : full;
  });

  // 6. Strip inline markdown bold/code wrappers (**term** -> term, `code` -> code)
  text = text
    .replace(/\*\*([^*\n]+?)\*\*/g, '$1')
    .replace(/__([^_\n]+?)__/g, '$1')
    .replace(/`([^`\n]+?)`/g, '$1');

  // 7. Restore escaped dollar signs
  text = text.replace(new RegExp(ESCAPED_DOLLAR, 'g'), '$');

  return text;
}

export function cleanQuizDraftText(quiz: QuizDraft): QuizDraft {
  return {
    ...quiz,
    title: cleanAiMathText(quiz.title),
    description: cleanAiMathText(quiz.description),
    questions: quiz.questions.map((q) => ({
      ...q,
      prompt: cleanAiMathText(q.prompt),
      options: q.options.map((o) => cleanAiMathText(o)),
      correctAnswers: q.correctAnswers.map((a) => cleanAiMathText(a)),
      feedbackCorrect: cleanAiMathText(q.feedbackCorrect),
      feedbackIncorrect: cleanAiMathText(q.feedbackIncorrect),
    })),
  };
}

export function cleanSlidesDraftText(deck: SlideDeckDraft): SlideDeckDraft {
  return {
    ...deck,
    title: cleanAiMathText(deck.title),
    subtitle: cleanAiMathText(deck.subtitle),
    slides: deck.slides.map((s) => ({
      ...s,
      title: cleanAiMathText(s.title),
      bullets: s.bullets.map((b) => cleanAiMathText(b)),
      speakerNotes: cleanAiMathText(s.speakerNotes),
    })),
  };
}

export function cleanWorksheetDraftText(sheet: WorksheetDraft): WorksheetDraft {
  return {
    ...sheet,
    title: cleanAiMathText(sheet.title),
    courseLine: cleanAiMathText(sheet.courseLine),
    directions: cleanAiMathText(sheet.directions),
    wordBank: sheet.wordBank.map((w) => cleanAiMathText(w)),
    sections: sheet.sections.map((sec) => ({
      ...sec,
      heading: cleanAiMathText(sec.heading),
      instructions: cleanAiMathText(sec.instructions),
      items: sec.items.map((item) => ({
        ...item,
        prompt: cleanAiMathText(item.prompt),
        answer: cleanAiMathText(item.answer),
      })),
    })),
  };
}

export function cleanLessonDraftText(plan: LessonPlanDraft): LessonPlanDraft {
  return {
    ...plan,
    title: cleanAiMathText(plan.title),
    courseUnit: cleanAiMathText(plan.courseUnit),
    objectives: plan.objectives.map((o) => cleanAiMathText(o)),
    materials: plan.materials.map((m) => cleanAiMathText(m)),
    phases: plan.phases.map((p) => ({
      ...p,
      name: cleanAiMathText(p.name),
      teacherActions: cleanAiMathText(p.teacherActions),
      studentActions: cleanAiMathText(p.studentActions),
    })),
    assessment: cleanAiMathText(plan.assessment),
    differentiation: cleanAiMathText(plan.differentiation),
  };
}
