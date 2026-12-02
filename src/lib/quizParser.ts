import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import type { QuestionType, QuizDraft, QuizQuestion } from '../types';
import { cleanAiMathText, cleanQuizDraftText } from './mathTextCleaner';

export const SAMPLE_WORKSHEET_TEXT = `Cell Structure & Photosynthesis Check-In

1. Which organelle is responsible for carrying out photosynthesis in plant cells?
A. Mitochondria
*B. Chloroplast
C. Ribosome
D. Golgi apparatus

2. Which of the following are inputs required for photosynthesis? (Select all that apply)
A. Sunlight
B. Oxygen
C. Carbon dioxide
D. Water
Answer: A, C, D

3. True or False: The Calvin cycle occurs in the stroma of the chloroplast.
Answer: True

4. What green pigment inside chloroplasts absorbs light energy?
Answer: Chlorophyll

5. Briefly explain how cellular respiration and photosynthesis depend on each other.
`;

function decodeXmlEntities(str: string): string {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, num) => String.fromCharCode(Number(num)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)));
}

function stripRtf(rtf: string): string {
  return rtf
    .replace(/\\par[d]?/g, '\n')
    .replace(/\\tab/g, '\t')
    .replace(/\{\*?\\[^{}]+}|[{}]|\\\n?[A-Za-z]+\n?(?:-?\d+)?[ ]?/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

const MAX_UPLOAD_BYTES = 25 * 1024 * 1024; // 25 MB browser-safe upload limit
const MAX_ZIP_ENTRY_BYTES = 10 * 1024 * 1024; // 10 MB per extracted XML entry
const MAX_ZIP_TOTAL_BYTES = 20 * 1024 * 1024; // 20 MB total extracted XML
const MAX_ZIP_ENTRIES = 500;

async function inflateRawBytes(
  compressed: Uint8Array,
  maxBytes: number = MAX_ZIP_ENTRY_BYTES
): Promise<Uint8Array> {
  if (typeof DecompressionStream === 'undefined') {
    throw new Error(
      'This browser cannot decompress Office (.docx / .pptx) files locally. Export as PDF or .txt, or copy-paste the text instead.'
    );
  }
  const copy = new Uint8Array(compressed.byteLength);
  copy.set(compressed);
  const stream = new Blob([copy]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
  const reader = stream.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value) continue;
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel();
        throw new Error(
          'This document contains an unusually large compressed section and was stopped to protect browser memory.'
        );
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const out = new Uint8Array(total);
  let pos = 0;
  for (const chunk of chunks) {
    out.set(chunk, pos);
    pos += chunk.byteLength;
  }
  return out;
}

async function extractZipTextEntries(
  buffer: ArrayBuffer,
  predicate: (entryName: string) => boolean
): Promise<Map<string, string>> {
  const bytes = new Uint8Array(buffer);
  const view = new DataView(buffer);

  // Locate End of Central Directory (EOCD)
  let eocdOffset = -1;
  const minSearch = Math.max(0, bytes.length - 65557);
  for (let i = bytes.length - 22; i >= minSearch; i--) {
    if (view.getUint32(i, true) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset < 0) {
    throw new Error(
      'Could not read Office archive structure. Make sure the file is a valid .docx or .pptx document.'
    );
  }

  const cdSize = view.getUint32(eocdOffset + 12, true);
  const cdOffset = view.getUint32(eocdOffset + 16, true);
  const cdEnd = Math.min(bytes.length, cdOffset + cdSize);
  const decoder = new TextDecoder('utf-8');
  const results = new Map<string, string>();
  let offset = cdOffset;
  let scannedEntries = 0;
  let totalDecodedBytes = 0;

  while (offset + 46 <= cdEnd && scannedEntries < MAX_ZIP_ENTRIES) {
    if (view.getUint32(offset, true) !== 0x02014b50) break;
    scannedEntries += 1;
    const compressionMethod = view.getUint16(offset + 10, true);
    const compressedSize = view.getUint32(offset + 20, true);
    const uncompressedSize = view.getUint32(offset + 24, true);
    const nameLen = view.getUint16(offset + 28, true);
    const extraLen = view.getUint16(offset + 30, true);
    const commentLen = view.getUint16(offset + 32, true);
    const localHeaderOffset = view.getUint32(offset + 42, true);
    const name = decoder.decode(bytes.subarray(offset + 46, offset + 46 + nameLen));
    offset += 46 + nameLen + extraLen + commentLen;

    if (!predicate(name)) continue;
    if (uncompressedSize > MAX_ZIP_ENTRY_BYTES) {
      throw new Error('Document XML entry exceeds safe browser memory limit (10 MB).');
    }
    if (localHeaderOffset + 30 > bytes.length) continue;
    const localNameLen = view.getUint16(localHeaderOffset + 26, true);
    const localExtraLen = view.getUint16(localHeaderOffset + 28, true);
    const dataStart = localHeaderOffset + 30 + localNameLen + localExtraLen;
    const dataEnd = dataStart + compressedSize;
    if (dataEnd > bytes.length) continue;

    const remainingBudget = MAX_ZIP_TOTAL_BYTES - totalDecodedBytes;
    if (remainingBudget <= 0) {
      throw new Error('Document exceeds safe total extraction limit (20 MB).');
    }

    const rawEntry = bytes.subarray(dataStart, dataEnd);
    const xmlBytes =
      compressionMethod === 0
        ? rawEntry.byteLength <= Math.min(MAX_ZIP_ENTRY_BYTES, remainingBudget)
          ? rawEntry
          : null
        : compressionMethod === 8
        ? await inflateRawBytes(rawEntry, Math.min(MAX_ZIP_ENTRY_BYTES, remainingBudget))
        : null;

    if (!xmlBytes) continue;
    totalDecodedBytes += xmlBytes.byteLength;
    results.set(name, decoder.decode(xmlBytes));
  }

  return results;
}

export async function extractDocxTextInBrowser(buffer: ArrayBuffer): Promise<string> {
  const entries = await extractZipTextEntries(buffer, (name) => name === 'word/document.xml');
  const xml = entries.get('word/document.xml');
  if (!xml) {
    throw new Error('No readable text found inside this Word file.');
  }
  return decodeXmlEntities(
    xml
      .replace(/<w:br\s*\/?>|<\/w:p>|<\/w:tr>/gi, '\n')
      .replace(/<w:tab\s*\/?>/gi, '\t')
      .replace(/<[^>]+>/g, '')
  )
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function extractDrawingMlText(xml: string): string {
  const paragraphs = xml.match(/<a:p\b[\s\S]*?<\/a:p>/gi) || [];
  const lines: string[] = [];

  for (const p of paragraphs) {
    const withBreaks = p.replace(/<a:br\s*\/>/gi, '\n');
    const runs = Array.from(withBreaks.matchAll(/<a:t(?:\s[^>]*)?>([\s\S]*?)<\/a:t>/gi))
      .map((m) => decodeXmlEntities(m[1]))
      .join('');
    const cleaned = runs.replace(/[ \t]+/g, ' ').trim();
    if (cleaned) {
      lines.push(cleaned);
    }
  }

  return lines.join('\n').trim();
}

export async function extractPptxTextInBrowser(
  buffer: ArrayBuffer
): Promise<{ text: string; slideCount: number }> {
  const entries = await extractZipTextEntries(
    buffer,
    (name) =>
      /^ppt\/slides\/slide\d+\.xml$/i.test(name) ||
      /^ppt\/notesSlides\/notesSlide\d+\.xml$/i.test(name)
  );

  const slideEntries = Array.from(entries.entries())
    .filter(([name]) => /^ppt\/slides\/slide\d+\.xml$/i.test(name))
    .map(([name, xml]) => ({
      num: Number(name.match(/slide(\d+)\.xml$/i)?.[1] || 0),
      xml,
    }))
    .sort((a, b) => a.num - b.num);

  if (slideEntries.length === 0) {
    throw new Error('No readable slides were found inside this PowerPoint (.pptx) file.');
  }

  const sections: string[] = [];
  for (const slide of slideEntries) {
    const slideText = extractDrawingMlText(slide.xml);
    const notesXml = entries.get(`ppt/notesSlides/notesSlide${slide.num}.xml`);
    const rawNotes = notesXml ? extractDrawingMlText(notesXml) : '';
    // Ignore bare slide-number-only notes placeholders
    const notesText =
      rawNotes && rawNotes !== String(slide.num) ? rawNotes : '';

    if (!slideText && !notesText) continue;

    const parts = [`Slide ${slide.num}`];
    if (slideText) parts.push(slideText);
    if (notesText) parts.push(`Speaker Notes: ${notesText}`);
    sections.push(parts.join('\n'));
  }

  const combined = sections.join('\n\n').trim();
  if (!combined) {
    throw new Error(
      'This PowerPoint deck appears to contain only images without selectable slide text.'
    );
  }

  return { text: combined, slideCount: slideEntries.length };
}

export async function extractPdfTextInBrowser(
  buffer: ArrayBuffer
): Promise<{ text: string; pageCount: number }> {
  const pdfjs = await import('pdfjs-dist');
  pdfjs.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

  const loadingTask = pdfjs.getDocument({
    data: new Uint8Array(buffer),
    useSystemFonts: true,
  });

  const pdf = await loadingTask.promise;
  const maxPages = Math.min(pdf.numPages, 60);
  const pageBlocks: string[] = [];

  for (let pageNum = 1; pageNum <= maxPages; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const textContent = await page.getTextContent();

    let currentLine = '';
    const lines: string[] = [];
    let lastY: number | null = null;

    for (const item of textContent.items) {
      if (!('str' in item)) continue;
      const str = item.str;
      const y = Array.isArray(item.transform) ? Math.round(item.transform[5]) : null;

      if (lastY !== null && y !== null && Math.abs(y - lastY) > 4 && currentLine.trim()) {
        lines.push(currentLine.trim());
        currentLine = '';
      }

      if (str) {
        currentLine += currentLine && !currentLine.endsWith(' ') && !str.startsWith(' ') ? ` ${str}` : str;
      }

      if ('hasEOL' in item && item.hasEOL && currentLine.trim()) {
        lines.push(currentLine.trim());
        currentLine = '';
      }
      lastY = y;
    }

    if (currentLine.trim()) {
      lines.push(currentLine.trim());
    }

    const pageText = lines.join('\n').replace(/[ \t]+/g, ' ').trim();
    if (pageText) {
      pageBlocks.push(pageText);
    }
  }

  const combined = pageBlocks.join('\n\n').trim();
  if (combined.replace(/\s+/g, '').length < 15) {
    throw new Error(
      'No selectable text was found in this PDF. It may be a scanned image PDF—try copying text or running OCR first.'
    );
  }

  return { text: combined, pageCount: pdf.numPages };
}

export async function readLocalQuizFile(
  file: File
): Promise<{ title: string; text: string; sourceDetail?: string }> {
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error(
      `"${file.name}" is larger than 25 MB. Split the file or export the relevant pages/slides first.`
    );
  }

  const lower = file.name.toLowerCase();
  const baseTitle =
    file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim() || 'Imported Quiz';

  if (lower.endsWith('.pdf') || file.type === 'application/pdf') {
    const ab = await file.arrayBuffer();
    const { text, pageCount } = await extractPdfTextInBrowser(ab);
    return {
      title: baseTitle,
      text,
      sourceDetail: `${pageCount} PDF page${pageCount === 1 ? '' : 's'}`,
    };
  }

  if (
    lower.endsWith('.pptx') ||
    file.type ===
      'application/vnd.openxmlformats-officedocument.presentationml.presentation'
  ) {
    const ab = await file.arrayBuffer();
    const { text, slideCount } = await extractPptxTextInBrowser(ab);
    return {
      title: baseTitle,
      text,
      sourceDetail: `${slideCount} slide${slideCount === 1 ? '' : 's'}`,
    };
  }

  if (lower.endsWith('.ppt')) {
    throw new Error(
      'Legacy .ppt files cannot be read directly in the browser. Open it in PowerPoint or Google Slides and save/export as .pptx or .pdf first.'
    );
  }

  if (
    lower.endsWith('.docx') ||
    file.type ===
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ) {
    const ab = await file.arrayBuffer();
    const text = await extractDocxTextInBrowser(ab);
    return { title: baseTitle, text, sourceDetail: 'Word document' };
  }

  if (lower.endsWith('.rtf')) {
    const raw = await file.text();
    return { title: baseTitle, text: stripRtf(raw), sourceDetail: 'RTF document' };
  }

  if (
    lower.endsWith('.txt') ||
    lower.endsWith('.md') ||
    lower.endsWith('.csv') ||
    lower.endsWith('.tsv') ||
    file.type.startsWith('text/')
  ) {
    const text = (await file.text()).trim();
    return { title: baseTitle, text, sourceDetail: 'Text file' };
  }

  throw new Error(
    `Unsupported file format "${file.name}". Drop a .pdf, .pptx, .docx, .txt, .md, .csv, .tsv, or .rtf file, or paste your content directly.`
  );
}

function parseCsvLine(line: string, delimiter: ',' | '\t'): string[] {
  if (delimiter === '\t') {
    return line.split('\t').map((cell) => cell.trim());
  }
  const cells: string[] = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      cells.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  cells.push(current.trim());
  return cells;
}

function parseVocabOrTableLines(
  rawText: string,
  vocabStyle: 'multiple_choice' | 'short_answer',
  defaultPoints: number
): QuizQuestion[] | null {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) return null;

  const isTsv = lines.filter((l) => l.includes('\t')).length >= Math.ceil(lines.length * 0.7);
  const isCsv =
    !isTsv &&
    lines.filter((l) => l.includes(',')).length >= Math.ceil(lines.length * 0.7) &&
    !lines.some((l) => /^\s*(?:Q?\d+[\.\)]|[A-Da-d][\.\)])\s+/.test(l));

  // Case A: Full Quiz CSV/TSV (Question, Option A, Option B, Option C, Option D, Answer, Points)
  if (isTsv || isCsv) {
    const delim: ',' | '\t' = isTsv ? '\t' : ',';
    const rows = lines.map((l) => parseCsvLine(l, delim));
    const firstRowLower = rows[0].map((c) => c.toLowerCase());
    const hasHeader =
      firstRowLower[0].includes('question') ||
      firstRowLower[0].includes('term') ||
      firstRowLower[0].includes('prompt') ||
      firstRowLower[0].includes('word');
    const dataRows = hasHeader ? rows.slice(1) : rows;
    if (dataRows.length === 0) return null;

    // 2-column Term / Definition CSV
    if (dataRows.every((r) => r.length === 2 && r[0] && r[1])) {
      return buildVocabQuestions(
        dataRows.map(([term, def]) => ({ term, definition: def })),
        vocabStyle,
        defaultPoints
      );
    }

    // Multi-column Quiz CSV: Question | Opt A | Opt B | Opt C | Opt D | Answer | (optional) Points
    const now = Date.now();
    const out: QuizQuestion[] = [];
    dataRows.forEach((cols, idx) => {
      const prompt = cols[0]?.trim();
      if (!prompt) return;
      const potentialOptions = cols.slice(1, Math.min(cols.length - 1, 5)).filter(Boolean);
      const rawAnswer = cols[cols.length - 1] || '';
      const maybePoints = Number(rawAnswer);
      let answerCell = rawAnswer;
      let points = defaultPoints;
      if (!Number.isNaN(maybePoints) && cols.length >= 4 && maybePoints >= 0 && maybePoints <= 100) {
        points = maybePoints;
        answerCell = cols[cols.length - 2] || '';
      }

      const uniqueOptions = Array.from(new Set(potentialOptions));
      if (uniqueOptions.length >= 2) {
        const matched = resolveAnswerMatches(answerCell, uniqueOptions);
        const type: QuestionType = matched.length > 1 ? 'checkbox' : 'multiple_choice';
        out.push({
          id: `q_${now}_${idx}`,
          type,
          prompt,
          options: uniqueOptions,
          correctAnswers: matched.length > 0 ? matched : [uniqueOptions[0]],
          points,
          required: true,
          feedbackCorrect: '',
          feedbackIncorrect: '',
        });
      } else {
        const answers = answerCell
          .split(/[;|]/)
          .map((s) => s.trim())
          .filter(Boolean);
        out.push({
          id: `q_${now}_${idx}`,
          type: answers.length > 0 ? 'short_answer' : 'paragraph',
          prompt,
          options: [],
          correctAnswers: answers,
          points,
          required: true,
          feedbackCorrect: '',
          feedbackIncorrect: '',
        });
      }
    });
    return out.length > 0 ? out : null;
  }

  // Case B: Term - Definition or Term : Definition list (no A./B. options)
  const hasOptionLines = lines.some((l) => /^\s*\*?[A-Ea-e][\.\)]\s+/.test(l));
  if (hasOptionLines) return null;

  const pairs: Array<{ term: string; definition: string }> = [];
  for (const line of lines) {
    const cleaned = line.replace(/^\d+[\.\)]\s+/, '').replace(/^[-•*]\s+/, '').trim();
    const match = cleaned.match(/^([^:–—-]{2,65}?)\s*(?::|—|–|\s-\s)\s*(.{6,})$/);
    if (match) {
      pairs.push({ term: match[1].trim(), definition: match[2].trim() });
    }
  }

  if (pairs.length >= 2 && pairs.length >= Math.floor(lines.length * 0.6)) {
    return buildVocabQuestions(pairs, vocabStyle, defaultPoints);
  }

  return null;
}

function buildVocabQuestions(
  pairs: Array<{ term: string; definition: string }>,
  vocabStyle: 'multiple_choice' | 'short_answer',
  defaultPoints: number
): QuizQuestion[] {
  const now = Date.now();
  const allTerms = Array.from(new Set(pairs.map((p) => p.term)));

  return pairs.map((pair, idx) => {
    if (vocabStyle === 'multiple_choice' && allTerms.length >= 2) {
      const distractors: string[] = [];
      for (let step = 1; step < allTerms.length && distractors.length < 3; step++) {
        const candidate = allTerms[(idx + step) % allTerms.length];
        if (candidate !== pair.term && !distractors.includes(candidate)) {
          distractors.push(candidate);
        }
      }
      const options = [pair.term, ...distractors];
      // Deterministic rotation so the correct answer isn't always Option A
      const shift = idx % options.length;
      const rotated = [...options.slice(shift), ...options.slice(0, shift)];

      return {
        id: `q_${now}_${idx}`,
        type: 'multiple_choice',
        prompt: `Which term best matches this definition? "${pair.definition}"`,
        options: rotated,
        correctAnswers: [pair.term],
        points: defaultPoints,
        required: true,
        feedbackCorrect: '',
        feedbackIncorrect: '',
      };
    }

    return {
      id: `q_${now}_${idx}`,
      type: 'short_answer',
      prompt: `Identify the term for this definition: "${pair.definition}"`,
      options: [],
      correctAnswers: [pair.term],
      points: defaultPoints,
      required: true,
      feedbackCorrect: '',
      feedbackIncorrect: '',
    };
  });
}

function resolveAnswerMatches(rawAnswer: string, options: string[]): string[] {
  const trimmed = rawAnswer.trim();
  if (!trimmed) return [];
  const cleanedTrimmed = cleanAiMathText(trimmed).toLowerCase();

  // Check exact match first (raw or Unicode-cleaned)
  const exact = options.find(
    (o) =>
      o.toLowerCase() === trimmed.toLowerCase() ||
      cleanAiMathText(o).toLowerCase() === cleanedTrimmed
  );
  if (exact) return [exact];

  // Check comma/and-separated tokens (letters like "A, C" or full text)
  const parts = trimmed
    .split(/[,;&]|\band\b/i)
    .map((p) => p.trim())
    .filter(Boolean);

  const matched: string[] = [];
  for (const part of parts) {
    const letterMatch = part.match(/^([A-Fa-f])(?:[\.\)])?$/);
    if (letterMatch) {
      const idx = letterMatch[1].toUpperCase().charCodeAt(0) - 65;
      if (idx >= 0 && idx < options.length && !matched.includes(options[idx])) {
        matched.push(options[idx]);
        continue;
      }
    }
    const cleanPart = cleanAiMathText(part).toLowerCase();
    const textMatch = options.find((o) => {
      const cleanOpt = cleanAiMathText(o).toLowerCase();
      return (
        o.toLowerCase() === part.toLowerCase() ||
        o.toLowerCase().startsWith(part.toLowerCase()) ||
        cleanOpt === cleanPart ||
        cleanOpt.startsWith(cleanPart)
      );
    });
    if (textMatch && !matched.includes(textMatch)) {
      matched.push(textMatch);
    }
  }
  return matched;
}

const TYPE_WEIGHT_ORDER: Record<QuestionType, number> = {
  paragraph: 4,
  short_answer: 3,
  checkbox: 2,
  multiple_choice: 1,
};

export const MAX_QUIZ_POINTS = 100;

/**
 * Distributes a target integer point total across quiz questions so their sum
 * matches targetTotalPoints exactly (weighting open-ended / multi-select items
 * slightly higher when the total does not divide evenly).
 */
export function distributeQuizPoints(
  questions: QuizQuestion[],
  targetTotalPoints: number
): QuizQuestion[] {
  const count = questions.length;
  if (count === 0) return questions;

  const safeTotal = Math.max(0, Math.min(MAX_QUIZ_POINTS, Math.round(targetTotalPoints)));
  const base = Math.floor(safeTotal / count);
  const remainder = safeTotal - base * count;

  const pointsByIdx = new Array<number>(count).fill(base);

  if (remainder > 0) {
    const rankedIndices = questions
      .map((q, idx) => ({ idx, weight: TYPE_WEIGHT_ORDER[q.type] ?? 1 }))
      .sort((a, b) => (b.weight !== a.weight ? b.weight - a.weight : b.idx - a.idx));

    for (let i = 0; i < remainder; i++) {
      pointsByIdx[rankedIndices[i].idx] += 1;
    }
  }

  return questions.map((q, idx) => ({
    ...q,
    points: pointsByIdx[idx],
  }));
}

export function parseWorksheetToQuiz(
  rawText: string,
  options: {
    defaultTitle?: string;
    defaultPoints?: number;
    targetTotalPoints?: number;
    vocabStyle?: 'multiple_choice' | 'short_answer';
  } = {}
): QuizDraft {
  const defaultPoints = Math.max(0, Math.min(100, options.defaultPoints ?? 2));
  const vocabStyle = options.vocabStyle ?? 'multiple_choice';
  const normalized = rawText.replace(/\r\n/g, '\n').trim();

  if (!normalized) {
    return {
      title: options.defaultTitle || 'New Classroom Quiz',
      description: 'Answer each question carefully. Points are displayed next to each item.',
      shuffleQuestions: false,
      questions: [],
    };
  }

  // First check if input is a CSV/TSV or Term-Definition vocabulary list
  const tableOrVocab = parseVocabOrTableLines(normalized, vocabStyle, defaultPoints);
  if (tableOrVocab && tableOrVocab.length > 0) {
    const sliced = tableOrVocab.slice(0, 150);
    const weighted =
      typeof options.targetTotalPoints === 'number'
        ? distributeQuizPoints(sliced, options.targetTotalPoints)
        : sliced;
    return cleanQuizDraftText({
      title: options.defaultTitle || 'Vocabulary & Concept Quiz',
      description: 'Answer each question carefully. Points are displayed next to each item.',
      shuffleQuestions: false,
      questions: weighted,
    });
  }

  // Separate optional trailing "Answer Key" section
  let bodyText = normalized;
  const externalKeyMap = new Map<number, string>();
  const keySectionMatch = normalized.match(/\n\s*(?:answer\s*key|answers|key)\s*:?\s*\n([\s\S]+)$/i);
  if (keySectionMatch && typeof keySectionMatch.index === 'number') {
    bodyText = normalized.slice(0, keySectionMatch.index).trim();
    const keyLines = keySectionMatch[1].split('\n');
    for (const kl of keyLines) {
      // Support multiple pairs on one line ("1. B   2. A   3. D") or one per line
      const pairRegex = /(?:^|\s)(\d{1,3})\s*[\.\):\-]\s*([^\n]+?)(?=(?:\s+\d{1,3}\s*[\.\):\-])|$)/g;
      let m: RegExpExecArray | null;
      while ((m = pairRegex.exec(kl)) !== null) {
        externalKeyMap.set(Number(m[1]), m[2].trim());
      }
    }
  }

  const lines = bodyText.split('\n');
  let detectedTitle = options.defaultTitle || '';

  // If the first non-empty line isn't a question number or option, treat it as the quiz title
  let startLineIdx = 0;
  for (let i = 0; i < lines.length; i++) {
    const trimmed = lines[i].trim();
    if (!trimmed) continue;
    const looksLikeQuestion =
      /^(?:Q(?:uestion)?\s*)?\d+[\.\):]\s+/i.test(trimmed) ||
      trimmed.endsWith('?') ||
      /^[-•*]\s+/.test(trimmed);
    if (!looksLikeQuestion && trimmed.length <= 100) {
      if (!detectedTitle) detectedTitle = trimmed.replace(/^#+\s*/, '');
      startLineIdx = i + 1;
    }
    break;
  }

  interface RawBlock {
    number: number;
    promptLines: string[];
    options: Array<{ text: string; starred: boolean }>;
    inlineAnswer: string;
    feedbackCorrect: string;
    feedbackIncorrect: string;
    explicitPoints?: number;
  }

  const blocks: RawBlock[] = [];
  let current: RawBlock | null = null;
  const questionStartRe = /^(?:Q(?:uestion)?\s*)?(\d{1,3})[\.\):]\s+(.*)$/i;
  const optionRe = /^(\*)?\s*(?:\(([A-Fa-f])\)|([A-Fa-f])[\.\)]|-\s*\[([xX ])\])\s+(.*)$/;
  const inlineAnswerRe = /^(?:answer|correct\s*answer|correct|key)\s*[:\-]\s*(.+)$/i;
  const feedbackRe = /^(?:feedback|explanation|note|rubric|grading\s*rubric)\s*[:\-]\s*(.+)$/i;
  const pointsLineRe = /^(?:points?|pts?|marks?|value)\s*[:\-]\s*(\d{1,3})(?:\s*(?:pts?|points?|marks?))?$/i;

  for (let i = startLineIdx; i < lines.length; i++) {
    const rawTrimmed = lines[i].trim();
    if (!rawTrimmed) {
      // Blank line terminates an unnumbered question if the next line is a new question
      continue;
    }

    // Strip common markdown bold wrappers (e.g. **1. Question** or **Answer:** B)
    const trimmed = rawTrimmed
      .replace(/^\*\*(.+?)\*\*$/g, '$1')
      .replace(/^\*\*([A-Za-z0-9.\s():\-]+?)\*\*\s*/g, '$1 ')
      .replace(/^__(.+?)__$/g, '$1')
      .trim();

    const qMatch = trimmed.match(questionStartRe);
    if (qMatch) {
      if (current) blocks.push(current);
      current = {
        number: Number(qMatch[1]),
        promptLines: [qMatch[2].trim()],
        options: [],
        inlineAnswer: '',
        feedbackCorrect: '',
        feedbackIncorrect: '',
      };
      continue;
    }

    if (!current) {
      // Unnumbered question line
      current = {
        number: blocks.length + 1,
        promptLines: [trimmed],
        options: [],
        inlineAnswer: '',
        feedbackCorrect: '',
        feedbackIncorrect: '',
      };
      continue;
    }

    const ansMatch = trimmed.match(inlineAnswerRe);
    if (ansMatch) {
      current.inlineAnswer = ansMatch[1].trim();
      continue;
    }

    const fbMatch = trimmed.match(feedbackRe);
    if (fbMatch) {
      current.feedbackCorrect = fbMatch[1].trim();
      continue;
    }

    const ptsMatch = trimmed.match(pointsLineRe);
    if (ptsMatch) {
      current.explicitPoints = Math.max(0, Math.min(100, Number(ptsMatch[1]) || 0));
      continue;
    }

    const optMatch = trimmed.match(optionRe);
    if (optMatch) {
      const starred = Boolean(optMatch[1]) || (optMatch[4]?.toLowerCase() === 'x');
      let optText = optMatch[5].trim();
      let suffixStar = false;
      if (/\*\s*$/.test(optText) || /\(correct\)\s*$/i.test(optText)) {
        suffixStar = true;
        optText = optText.replace(/\*\s*$/, '').replace(/\(correct\)\s*$/i, '').trim();
      }
      if (optText) {
        current.options.push({ text: optText, starred: starred || suffixStar });
      }
      continue;
    }

    // If we already have options or an inline answer and hit a plain line ending in "?", start a new question
    if ((current.options.length > 0 || current.inlineAnswer) && trimmed.endsWith('?')) {
      blocks.push(current);
      current = {
        number: blocks.length + 1,
        promptLines: [trimmed],
        options: [],
        inlineAnswer: '',
        feedbackCorrect: '',
        feedbackIncorrect: '',
      };
      continue;
    }

    // Otherwise append to prompt or last option
    if (current.options.length === 0) {
      current.promptLines.push(trimmed);
    } else {
      current.options[current.options.length - 1].text += ` ${trimmed}`;
    }
  }

  if (current) blocks.push(current);

  const now = Date.now();
  const questions: QuizQuestion[] = blocks.slice(0, 150).map((b, idx) => {
    const prompt = b.promptLines.join(' ').trim();
    const keySource = b.inlineAnswer || externalKeyMap.get(b.number) || externalKeyMap.get(idx + 1) || '';
    const uniqueOpts = Array.from(new Set(b.options.map((o) => o.text.trim()).filter(Boolean)));
    const starredTexts = b.options.filter((o) => o.starred).map((o) => o.text.trim());
    const itemPoints = b.explicitPoints ?? defaultPoints;

    // True / False detection
    const isTrueFalse =
      uniqueOpts.length === 0 &&
      (/\btrue\s*(?:or|\/)\s*false\b/i.test(prompt) ||
        /^\s*(?:true|false|t|f)\s*$/i.test(keySource));

    if (isTrueFalse) {
      const tfOpts = ['True', 'False'];
      const lowerKey = keySource.trim().toLowerCase();
      const correct =
        lowerKey === 'false' || lowerKey === 'f' ? ['False'] : ['True'];
      return {
        id: `q_${now}_${idx}`,
        type: 'multiple_choice',
        prompt,
        options: tfOpts,
        correctAnswers: correct,
        points: itemPoints,
        required: true,
        feedbackCorrect: b.feedbackCorrect,
        feedbackIncorrect: b.feedbackIncorrect,
      };
    }

    if (uniqueOpts.length >= 2) {
      const fromKey = resolveAnswerMatches(keySource, uniqueOpts);
      const correct = Array.from(new Set([...starredTexts, ...fromKey])).filter((a) =>
        uniqueOpts.includes(a)
      );
      const isMulti =
        correct.length > 1 ||
        /select\s+all|check\s+all|choose\s+(?:two|three|all)/i.test(prompt);

      return {
        id: `q_${now}_${idx}`,
        type: isMulti ? 'checkbox' : 'multiple_choice',
        prompt,
        options: uniqueOpts,
        correctAnswers: correct.length > 0 ? correct : [uniqueOpts[0]],
        points: itemPoints,
        required: true,
        feedbackCorrect: b.feedbackCorrect,
        feedbackIncorrect: b.feedbackIncorrect,
      };
    }

    // No options -> Short Answer (if concise key provided) or Paragraph (open-ended)
    const isExplicitOpenEnded =
      /^(?:open[\s-]?ended|paragraph|written\s*response|answers?\s*(?:will\s*)?vary|see\s*rubric|rubric|n\/a|none)$/i.test(
        keySource.trim()
      ) || keySource.trim().length > 90;

    const answers = isExplicitOpenEnded
      ? []
      : keySource
          .split(/[;|]/)
          .map((s) => s.trim())
          .filter(Boolean);

    const isLongOpen =
      isExplicitOpenEnded ||
      (answers.length === 0 &&
        /\b(explain|describe|compare|contrast|discuss|analyze|essay|paragraph|justify|summarize)\b/i.test(
          prompt
        ));

    const feedbackNote =
      b.feedbackCorrect || (isExplicitOpenEnded && keySource.length > 90 ? keySource : '');

    return {
      id: `q_${now}_${idx}`,
      type: isLongOpen ? 'paragraph' : answers.length > 0 ? 'short_answer' : 'paragraph',
      prompt,
      options: [],
      correctAnswers: answers,
      points: itemPoints,
      required: true,
      feedbackCorrect: feedbackNote,
      feedbackIncorrect: b.feedbackIncorrect,
    };
  });

  const explicitSum = questions.reduce((acc, q) => acc + q.points, 0);
  const hasAllExplicitPoints =
    blocks.length > 0 && blocks.slice(0, 150).every((b) => typeof b.explicitPoints === 'number');

  const cappedTarget =
    typeof options.targetTotalPoints === 'number'
      ? Math.max(0, Math.min(MAX_QUIZ_POINTS, Math.round(options.targetTotalPoints)))
      : undefined;

  const finalQuestions =
    typeof cappedTarget === 'number'
      ? hasAllExplicitPoints && explicitSum === cappedTarget
        ? questions
        : distributeQuizPoints(questions, cappedTarget)
      : explicitSum > MAX_QUIZ_POINTS
      ? distributeQuizPoints(questions, MAX_QUIZ_POINTS)
      : questions;

  return cleanQuizDraftText({
    title: detectedTitle || 'Classroom Assessment',
    description: 'Answer each question carefully. Points are shown next to each item.',
    shuffleQuestions: false,
    questions: finalQuestions,
  });
}

export function exportQuizAsCsv(quiz: QuizDraft): string {
  const escapeCsv = (val: string) => {
    const raw = val ?? '';
    // Prevent Excel/Sheets formula execution while keeping normal negative numbers intact
    const safe =
      /^[=+@\t\r]/.test(raw) || /^-[A-Za-z(=+@]/.test(raw) ? `'${raw}` : raw;
    if (/[",\n\r]/.test(safe)) return `"${safe.replace(/"/g, '""')}"`;
    return safe;
  };
  const header = ['Number', 'Type', 'Points', 'Question', 'Options', 'Answer Key', 'Feedback'];
  const rows = quiz.questions.map((q, idx) => [
    String(idx + 1),
    q.type,
    String(q.points),
    q.prompt,
    q.options.join(' | '),
    q.correctAnswers.join(' | '),
    q.feedbackCorrect,
  ]);
  return [header, ...rows].map((r) => r.map(escapeCsv).join(',')).join('\n');
}
