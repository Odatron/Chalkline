import 'dotenv/config';
import express from 'express';
import multer from 'multer';
import mammoth from 'mammoth';
import path from 'path';
import fs from 'fs';
import zlib from 'zlib';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT || 3000);

app.use(express.json({ limit: '25mb' }));

// Allow static frontends (e.g. GitHub Pages) configured with VITE_API_BASE_URL to reach /api/*
app.use('/api', (req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }
  next();
});

// Strictly in-memory upload handling: uploaded teacher documents are never written to disk.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 25 * 1024 * 1024 },
});

const MODEL_FALLBACK_CHAIN = ['gemini-4-hydrogen', 'gemini-3.1-flash-lite'] as const;
const MODEL_COOLDOWN_MS = 3 * 60 * 1000;
const modelCooldownUntil = new Map<string, number>();

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      'Gemini API key is not configured on the server. Please configure GEMINI_API_KEY in Settings > Secrets.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function extractReadableErrorMessage(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err);
  const trimmed = raw.trim();
  if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
    try {
      const parsed = JSON.parse(trimmed) as { error?: { message?: string }; message?: string };
      if (parsed?.error?.message) return String(parsed.error.message);
      if (parsed?.message) return String(parsed.message);
    } catch {
      // Ignore JSON parse fallback
    }
  }
  return raw;
}

function isTransientGeminiError(err: unknown): boolean {
  const raw = (err instanceof Error ? err.message : String(err)).toLowerCase();
  const status = (err as { status?: number; code?: number })?.status ??
    (err as { code?: number })?.code;
  if (status === 503 || status === 429 || status === 500 || status === 502 || status === 504) {
    return true;
  }
  return (
    raw.includes('503') ||
    raw.includes('unavailable') ||
    raw.includes('high demand') ||
    raw.includes('overloaded') ||
    raw.includes('429') ||
    raw.includes('resource_exhausted') ||
    raw.includes('502') ||
    raw.includes('504') ||
    raw.includes('etimedout') ||
    raw.includes('econnreset') ||
    raw.includes('fetch failed')
  );
}

function getOrderedCandidateModels(): string[] {
  const now = Date.now();
  const ready: string[] = [];
  const cooling: string[] = [];
  for (const model of MODEL_FALLBACK_CHAIN) {
    const until = modelCooldownUntil.get(model) ?? 0;
    if (until > now) {
      cooling.push(model);
    } else {
      ready.push(model);
    }
  }
  return [...ready, ...cooling];
}

function withTimeout<T>(promise: Promise<T>, timeoutMs: number, label: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  return new Promise<T>((resolve, reject) => {
    timer = setTimeout(() => {
      const err = new Error(`Request timed out after ${Math.round(timeoutMs / 1000)}s (${label})`) as Error & {
        status?: number;
      };
      err.status = 504;
      reject(err);
    }, timeoutMs);
    promise
      .then((val) => {
        if (timer) clearTimeout(timer);
        resolve(val);
      })
      .catch((err) => {
        if (timer) clearTimeout(timer);
        reject(err);
      });
  });
}

async function generateContentWithRetry(
  ai: GoogleGenAI,
  params: Omit<Parameters<GoogleGenAI['models']['generateContent']>[0], 'model'>,
  timeoutMs = 24000
) {
  let lastError: unknown;
  const candidates = getOrderedCandidateModels();

  for (let modelIdx = 0; modelIdx < candidates.length; modelIdx++) {
    const model = candidates[modelIdx];
    const maxAttempts = modelIdx === 0 ? 2 : 1;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        const response = await withTimeout(
          ai.models.generateContent({
            ...params,
            model,
            config: {
              ...params.config,
              thinkingConfig: params.config?.thinkingConfig ?? {
                thinkingLevel: ThinkingLevel.LOW,
              },
            },
          }),
          timeoutMs,
          model
        );
        modelCooldownUntil.delete(model);
        return response;
      } catch (err) {
        lastError = err;
        const isTimeout =
          err instanceof Error && err.message.toLowerCase().includes('timed out');
        if (!isTimeout && !isTransientGeminiError(err)) {
          throw err;
        }
        // If a model timed out, fail over immediately to the faster fallback model instead of stalling again
        if (isTimeout) {
          modelCooldownUntil.set(model, Date.now() + MODEL_COOLDOWN_MS);
          break;
        }
        if (attempt < maxAttempts) {
          const delayMs = 450 * attempt + Math.floor(Math.random() * 200);
          await sleep(delayMs);
        } else {
          modelCooldownUntil.set(model, Date.now() + MODEL_COOLDOWN_MS);
        }
      }
    }
  }

  throw lastError;
}

function stripRtf(rtf: string): string {
  return rtf
    .replace(/\\par[d]?/g, '\n')
    .replace(/\\tab/g, '\t')
    .replace(/\{\*?\\[^{}]+}|[{}]|\\\n?[A-Za-z]+\n?(?:-?\d+)?[ ]?/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function getFileExtension(fileName: string): string {
  const idx = fileName.lastIndexOf('.');
  return idx >= 0 ? fileName.slice(idx + 1).toLowerCase() : '';
}

function mapGeminiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  const lower = raw.toLowerCase();

  if (
    lower.includes('permission_denied') ||
    lower.includes('api_key_invalid') ||
    lower.includes('403')
  ) {
    return {
      status: 403,
      message:
        'Unable to authenticate with Gemini API. Please verify your API key in Settings > Secrets.',
    };
  }
  if (
    lower.includes('503') ||
    lower.includes('unavailable') ||
    lower.includes('high demand') ||
    lower.includes('overloaded')
  ) {
    return {
      status: 503,
      message:
        'The AI service is experiencing a temporary spike in traffic. Please wait a few seconds and try again.',
    };
  }
  if (lower.includes('resource_exhausted') || lower.includes('429')) {
    return {
      status: 429,
      message:
        'Rate limit reached for the Gemini API. Wait a moment and try again, or review your quota in Settings > Secrets.',
    };
  }
  if (lower.includes('timed out') || lower.includes('504')) {
    return {
      status: 504,
      message:
        'That AI request took longer than expected. Click Try Again or Continue to resume right where you left off.',
    };
  }
  return {
    status: 500,
    message:
      extractReadableErrorMessage(err) ||
      'Unexpected server error while processing document.',
  };
}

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

// Pure-Node ZIP XML text extractor for PPTX, XLSX, ODT, ODP, ODS, EPUB, and similar archives
function extractTextFromZipArchive(buffer: Buffer): string {
  const chunks: string[] = [];
  let offset = 0;
  let totalChars = 0;
  const MAX_CHARS = 90000;

  // Locate End of Central Directory (EOCD) for reliable compressed sizes (handles data descriptors)
  let eocdOffset = -1;
  const minSearch = Math.max(0, buffer.length - 65557);
  for (let i = buffer.length - 22; i >= minSearch; i--) {
    if (buffer.readUInt32LE(i) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }

  const readEntryXml = (name: string, raw: Buffer) => {
    const lower = name.toLowerCase();
    const isContentXml =
      (lower.endsWith('.xml') || lower.endsWith('.xhtml') || lower.endsWith('.html') || lower.endsWith('.txt')) &&
      !lower.includes('rels') &&
      !lower.includes('theme') &&
      !lower.includes('styles.xml') &&
      !lower.includes('fonttable') &&
      !lower.includes('numbering') &&
      !lower.includes('settings.xml') &&
      !lower.includes('[content_types]');
    if (!isContentXml) return;

    const xml = raw.toString('utf8');
    const text = decodeXmlEntities(
      xml
        .replace(/<a:br\s*\/?>|<w:br\s*\/?>|<br\s*\/?>|<\/a:p>|<\/w:p>|<\/text:p>|<\/p>|<\/row>|<\/tr>/gi, '\n')
        .replace(/<[^>]+>/g, ' ')
    )
      .replace(/[ \t]+/g, ' ')
      .replace(/\n{3,}/g, '\n\n')
      .trim();

    if (text.length > 2) {
      chunks.push(text);
      totalChars += text.length;
    }
  };

  if (eocdOffset >= 0) {
    const cdSize = buffer.readUInt32LE(eocdOffset + 12);
    const cdOffset = buffer.readUInt32LE(eocdOffset + 16);
    offset = cdOffset;
    const cdEnd = Math.min(buffer.length, cdOffset + cdSize);

    while (offset + 46 <= cdEnd && totalChars < MAX_CHARS) {
      if (buffer.readUInt32LE(offset) !== 0x02014b50) break;
      const compressionMethod = buffer.readUInt16LE(offset + 10);
      const compressedSize = buffer.readUInt32LE(offset + 20);
      const nameLen = buffer.readUInt16LE(offset + 28);
      const extraLen = buffer.readUInt16LE(offset + 30);
      const commentLen = buffer.readUInt16LE(offset + 32);
      const localHeaderOffset = buffer.readUInt32LE(offset + 42);
      const name = buffer.toString('utf8', offset + 46, offset + 46 + nameLen);
      offset += 46 + nameLen + extraLen + commentLen;

      if (localHeaderOffset + 30 > buffer.length) continue;
      if (buffer.readUInt32LE(localHeaderOffset) !== 0x04034b50) continue;
      const localNameLen = buffer.readUInt16LE(localHeaderOffset + 26);
      const localExtraLen = buffer.readUInt16LE(localHeaderOffset + 28);
      const dataStart = localHeaderOffset + 30 + localNameLen + localExtraLen;
      const dataEnd = dataStart + compressedSize;
      if (dataEnd > buffer.length) continue;

      try {
        const compressed = buffer.subarray(dataStart, dataEnd);
        const inflated =
          compressionMethod === 0
            ? compressed
            : compressionMethod === 8
            ? zlib.inflateRawSync(compressed)
            : null;
        if (inflated) readEntryXml(name, inflated);
      } catch {
        // Skip unreadable ZIP entry
      }
    }
  }

  return chunks.join('\n\n').trim();
}

function isLikelyUtf8Text(buffer: Buffer): boolean {
  const sampleLen = Math.min(buffer.length, 4096);
  if (sampleLen === 0) return false;
  let nonPrintable = 0;
  for (let i = 0; i < sampleLen; i++) {
    const b = buffer[i];
    if (b === 0) return false;
    if (b < 9 || (b > 13 && b < 32)) nonPrintable++;
  }
  return nonPrintable / sampleLen < 0.08;
}

function extractFallbackReadableStrings(buffer: Buffer): string {
  const asciiMatches = buffer.toString('latin1').match(/[\x20-\x7E]{6,}/g) || [];
  const filtered = asciiMatches
    .map((s) => s.trim())
    .filter((s) => /[a-zA-Z]{3,}/.test(s) && !/^[_/\\=-]{6,}$/.test(s));
  return filtered.slice(0, 600).join('\n').trim();
}

function resolveMultimodalMime(ext: string, mimeType: string): string | null {
  const m = mimeType.toLowerCase();
  if (ext === 'pdf' || m === 'application/pdf') return 'application/pdf';
  if (m.startsWith('image/') && !m.includes('svg')) return m;
  if (['png', 'jpg', 'jpeg', 'webp', 'gif', 'heic', 'heif', 'bmp', 'tif', 'tiff'].includes(ext)) {
    if (ext === 'jpg' || ext === 'jpeg') return 'image/jpeg';
    if (ext === 'heif') return 'image/heic';
    if (ext === 'tif') return 'image/tiff';
    return `image/${ext}`;
  }
  if (m.startsWith('audio/')) return m;
  if (['mp3', 'wav', 'm4a', 'aac', 'ogg', 'flac', 'opus'].includes(ext)) {
    if (ext === 'mp3') return 'audio/mpeg';
    if (ext === 'm4a') return 'audio/mp4';
    return `audio/${ext}`;
  }
  if (m.startsWith('video/')) return m;
  if (['mp4', 'mov', 'webm', 'mpeg', 'mpg', 'avi', 'm4v'].includes(ext)) {
    if (ext === 'mov') return 'video/quicktime';
    if (ext === 'mpg') return 'video/mpeg';
    if (ext === 'avi') return 'video/x-msvideo';
    if (ext === 'm4v') return 'video/mp4';
    return `video/${ext}`;
  }
  return null;
}

interface ParsedDocOutput {
  fileName: string;
  fileType: string;
  charCount: number;
  wordCount: number;
  extractedText: string;
  suggestedWorkflow: 'quiz' | 'classroom' | 'slides';
  detectedQuestionsCount: number;
  summary: string;
}

const MAX_DOCUMENT_BYTES = 25 * 1024 * 1024;

function safeParseModelJson<T extends Record<string, unknown>>(rawText: string | undefined): T {
  const cleaned = String(rawText || '{}')
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  try {
    return JSON.parse(cleaned) as T;
  } catch {
    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');
    if (firstBrace >= 0 && lastBrace > firstBrace) {
      return JSON.parse(cleaned.slice(firstBrace, lastBrace + 1)) as T;
    }
    throw new Error('The AI returned an incomplete response. Please try again.');
  }
}

async function parseDocumentBuffer(
  buffer: Buffer,
  fileName: string,
  mimeType: string
): Promise<ParsedDocOutput> {
  const ext = getFileExtension(fileName);
  let extractedText = '';
  let suggestedWorkflow: 'quiz' | 'classroom' | 'slides' = 'quiz';
  let detectedQuestionsCount = 0;
  let summary = '';

  const isDocx =
    ext === 'docx' ||
    mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  const isRtf = ext === 'rtf' || mimeType === 'application/rtf' || mimeType === 'text/rtf';
  const isZipMagic =
    buffer.length >= 4 &&
    buffer[0] === 0x50 &&
    buffer[1] === 0x4b &&
    buffer[2] === 0x03 &&
    buffer[3] === 0x04;
  const multimodalMime = resolveMultimodalMime(ext, mimeType);

  const interpretSchema = {
    type: Type.OBJECT,
    properties: {
      extractedText: {
        type: Type.STRING,
        description:
          'Full faithfully extracted or transcribed instructional content preserving questions, choices, answer keys, key concepts, and headings. Exclude any accidental student names/PII (replace with [REDACTED]).',
      },
      suggestedWorkflow: {
        type: Type.STRING,
        description:
          'Best Google tool output for this file: "quiz" (worksheets, practice problems, tests, study questions), "slides" (lesson notes, readings, articles, whiteboard photos, diagrams, audio/video lectures, presentations), or "classroom" (course syllabus, pacing guide, unit calendar, curriculum outline).',
      },
      detectedQuestionsCount: {
        type: Type.INTEGER,
        description: 'Estimated number of existing quiz/worksheet questions detected in the content, or 0 if none.',
      },
      summary: {
        type: Type.STRING,
        description:
          'One concise sentence describing what AI interpreted from the file and why the suggested output fits.',
      },
    },
    required: ['extractedText', 'suggestedWorkflow', 'detectedQuestionsCount', 'summary'],
  };

  if (multimodalMime) {
    // PDFs, images, whiteboard photos, screenshots, voice memos, audio lectures, and short videos
    const ai = getAiClient();
    const response = await generateContentWithRetry(ai, {
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: multimodalMime,
              data: buffer.toString('base64'),
            },
          },
          {
            text: `File name: "${fileName}". Carefully interpret this uploaded teacher file (it may be a PDF, photo, whiteboard image, diagram, worksheet scan, audio recording, or video clip). Transcribe or extract all instructional text, visual concepts, diagrams, questions, answer keys, and unit topics faithfully so we can generate a ready-to-review Google Quiz, Google Slides deck, or Google Classroom outline. Exclude any student names or personal identifiers (replace with [REDACTED]). Choose the single best suggestedWorkflow ("quiz", "slides", or "classroom") and return structured JSON.`,
          },
        ],
      },
      config: {
        responseMimeType: 'application/json',
        responseSchema: interpretSchema,
      },
    }, 40000);

    const parsed = safeParseModelJson<Record<string, unknown>>(response.text);
    extractedText = String(parsed.extractedText || '').trim();
    suggestedWorkflow =
      parsed.suggestedWorkflow === 'classroom'
        ? 'classroom'
        : parsed.suggestedWorkflow === 'slides'
        ? 'slides'
        : 'quiz';
    detectedQuestionsCount = Number(parsed.detectedQuestionsCount || 0);
    summary = String(parsed.summary || '').trim();
  } else {
    // Extract raw text from DOCX, ZIP-based Office/OpenDocument (PPTX/XLSX/ODT/ODP/ODS/EPUB), RTF, any text/code/markup, or legacy binary
    let rawText = '';
    if (isDocx) {
      const result = await mammoth.extractRawText({ buffer });
      rawText = (result.value || '').trim();
    } else if (isRtf) {
      rawText = stripRtf(buffer.toString('utf8'));
    } else if (isZipMagic) {
      rawText = extractTextFromZipArchive(buffer);
    } else if (isLikelyUtf8Text(buffer)) {
      const utf8 = buffer.toString('utf8');
      rawText =
        ['html', 'htm', 'xml', 'svg'].includes(ext) || mimeType.includes('html') || mimeType.includes('xml')
          ? decodeXmlEntities(utf8.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' '))
              .replace(/\s+/g, ' ')
              .trim()
          : utf8.trim();
    } else {
      rawText = extractFallbackReadableStrings(buffer);
    }

    if (!rawText || rawText.length < 10) {
      const emptyErr = new Error(
        `We couldn't find readable instructional content inside "${fileName}". Try exporting it as a PDF, image, or text document.`
      ) as Error & { statusCode?: number };
      emptyErr.statusCode = 422;
      throw emptyErr;
    }

    extractedText = rawText;

    // Let Gemini interpret the extracted content to choose the smartest workflow & summary
    try {
      const ai = getAiClient();
      const response = await generateContentWithRetry(ai, {
        contents: `File name: "${fileName}" (format: ${ext || mimeType || 'text'})
Inspect this uploaded teaching file and decide the single best output to draft first for the teacher to review:
- "quiz": if it contains existing worksheet/test questions, vocabulary lists, or short factual practice material
- "slides": if it is lesson notes, a reading passage, lecture transcript, presentation outline, or spreadsheet/data overview to teach in class
- "classroom": if it is a course syllabus, pacing guide, semester calendar, or multi-unit curriculum map

Return JSON with suggestedWorkflow, detectedQuestionsCount, and a concise 1-sentence summary of what was interpreted.

CONTENT PREVIEW:
${rawText.slice(0, 14000)}`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              suggestedWorkflow: {
                type: Type.STRING,
                description: 'One of: "quiz", "slides", or "classroom".',
              },
              detectedQuestionsCount: {
                type: Type.INTEGER,
                description: 'Number of existing questions found, or 0.',
              },
              summary: {
                type: Type.STRING,
                description: 'One concise sentence explaining what AI detected in the file.',
              },
            },
            required: ['suggestedWorkflow', 'detectedQuestionsCount', 'summary'],
          },
        },
      });
      const parsed = safeParseModelJson<Record<string, unknown>>(response.text);
      suggestedWorkflow =
        parsed.suggestedWorkflow === 'classroom'
          ? 'classroom'
          : parsed.suggestedWorkflow === 'slides'
          ? 'slides'
          : 'quiz';
      detectedQuestionsCount = Number(parsed.detectedQuestionsCount || 0);
      summary = String(parsed.summary || '').trim();
    } catch {
      const lower = extractedText.toLowerCase();
      const syllabusSignals = [
        'syllabus',
        'course outline',
        'unit 1',
        'week 1',
        'grading policy',
        'course schedule',
        'office hours',
        'learning objectives',
      ].filter((s) => lower.includes(s)).length;
      const questionMatches = extractedText.match(/(?:^|\n)\s*(?:Q?\d+[\.\)]\s+|\?\s*$)/gm) || [];
      detectedQuestionsCount = Math.min(questionMatches.length, 100);
      suggestedWorkflow =
        syllabusSignals >= 2 && detectedQuestionsCount < 3
          ? 'classroom'
          : detectedQuestionsCount >= 2
          ? 'quiz'
          : 'slides';
    }
  }

  if (!extractedText) {
    const emptyErr = new Error(
      'No readable instructional content was found in that file. Try a clearer image or document.'
    ) as Error & { statusCode?: number };
    emptyErr.statusCode = 422;
    throw emptyErr;
  }

  if (!summary) {
    const firstLine = extractedText.split('\n').find((l) => l.trim().length > 4)?.trim() || fileName;
    summary =
      suggestedWorkflow === 'classroom'
        ? `Course structure detected — drafting topics and materials from "${firstLine.slice(0, 70)}".`
        : suggestedWorkflow === 'slides'
        ? `Lesson material interpreted (${extractedText.split(/\s+/).length} words) — drafting a Google Slides deck for review.`
        : detectedQuestionsCount > 0
        ? `Detected approximately ${detectedQuestionsCount} existing questions — drafting an auto-graded Google Quiz.`
        : `Instructional content extracted (${extractedText.split(/\s+/).length} words) — drafting a Google Quiz for review.`;
  }

  return {
    fileName,
    fileType: ext.toUpperCase() || (mimeType.split('/')[1] || 'FILE').toUpperCase(),
    charCount: extractedText.length,
    wordCount: extractedText.split(/\s+/).filter(Boolean).length,
    extractedText,
    suggestedWorkflow,
    detectedQuestionsCount,
    summary,
  };
}

// Health check endpoint
app.get('/api/health', (_req, res) => {
  return res.json({ ok: true, service: 'chalkline' });
});

// 1. Universal "Upload Anything" interpretation endpoint
app.post('/api/documents/parse', (req, res, next) => {
  upload.single('file')(req, res, (err: unknown) => {
    if (err) {
      const msg = err instanceof Error ? err.message : 'File upload failed.';
      return res.status(400).json({ error: msg });
    }
    next();
  });
}, async (req, res) => {
  try {
    const file = req.file;
    if (!file) {
      return res.status(400).json({ error: 'No file uploaded. Please drop or select any file.' });
    }
    const result = await parseDocumentBuffer(
      file.buffer,
      file.originalname || 'Untitled File',
      file.mimetype || ''
    );
    return res.json(result);
  } catch (err) {
    const customStatus = (err as { statusCode?: number })?.statusCode;
    if (customStatus) {
      return res.status(customStatus).json({ error: err instanceof Error ? err.message : 'Invalid file.' });
    }
    console.error('Document parse error:', err);
    const { status, message } = mapGeminiError(err);
    return res.status(status).json({ error: message });
  }
});

// 1b. Server-side Google Drive file importer (eliminates browser CORS / redirect "Failed to fetch")
const ALLOWED_GOOGLE_API_HOSTS = new Set([
  'www.googleapis.com',
  'forms.googleapis.com',
  'docs.googleapis.com',
  'slides.googleapis.com',
  'classroom.googleapis.com',
]);

function extractBearerToken(req: express.Request): string | null {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  return token.length > 10 ? token : null;
}

function extractDocsBodyText(elements?: Array<Record<string, unknown>>): string {
  if (!Array.isArray(elements)) return '';
  let out = '';
  for (const el of elements) {
    const paragraph = el.paragraph as { elements?: Array<{ textRun?: { content?: string } }> } | undefined;
    const table = el.table as { tableRows?: Array<{ tableCells?: Array<{ content?: Array<Record<string, unknown>> }> }> } | undefined;
    if (paragraph?.elements) {
      for (const pe of paragraph.elements) {
        if (pe.textRun?.content) out += pe.textRun.content;
      }
    } else if (table?.tableRows) {
      for (const row of table.tableRows) {
        const cells = (row.tableCells || []).map((c) => extractDocsBodyText(c.content).trim());
        out += `${cells.join(' | ')}\n`;
      }
    }
  }
  return out;
}

function extractSlidesText(presentation: Record<string, unknown>): string {
  const slides = Array.isArray(presentation.slides) ? presentation.slides : [];
  const parts: string[] = [];
  slides.forEach((slide: Record<string, unknown>, idx: number) => {
    const lines: string[] = [];
    const pageElements = Array.isArray(slide.pageElements) ? slide.pageElements : [];
    for (const el of pageElements as Array<Record<string, unknown>>) {
      const shape = el.shape as { text?: { textElements?: Array<{ textRun?: { content?: string } }> } } | undefined;
      if (shape?.text?.textElements) {
        const text = shape.text.textElements.map((te) => te.textRun?.content || '').join('').trim();
        if (text) lines.push(text);
      }
    }
    if (lines.length > 0) {
      parts.push(`Slide ${idx + 1}:\n${lines.join('\n')}`);
    }
  });
  return parts.join('\n\n').trim();
}

app.post('/api/drive/import', async (req, res) => {
  try {
    const token = extractBearerToken(req);
    if (!token) {
      return res.status(401).json({
        error: 'Your Google session expired. Click "Sign in with Google" in the top bar to reconnect.',
      });
    }

    const { fileId, fileName = 'Drive File', mimeType = '' } = req.body || {};
    if (typeof fileId !== 'string' || !/^[a-zA-Z0-9_-]{5,128}$/.test(fileId.trim())) {
      return res.status(400).json({ error: 'Invalid Google Drive file ID.' });
    }

    const safeId = encodeURIComponent(fileId.trim());
    const safeName = String(fileName || 'Drive File').trim();
    const safeMime = String(mimeType || '').trim();
    const authHeaders = { Authorization: `Bearer ${token}` };

    // Reject non-exportable Google Workspace app files cleanly
    if (
      safeMime.startsWith('application/vnd.google-apps.') &&
      ![
        'application/vnd.google-apps.document',
        'application/vnd.google-apps.presentation',
        'application/vnd.google-apps.spreadsheet',
        'application/vnd.google-apps.drawing',
      ].includes(safeMime)
    ) {
      return res.status(422).json({
        error: `"${safeName}" is a Google Workspace app item (${safeMime.replace('application/vnd.google-apps.', '')}) that cannot be exported directly. Try selecting a Google Doc, Slides, Sheet, Drawing, PDF, Office file, or image.`,
      });
    }

    // 1. Google Docs & Slides
    if (
      safeMime === 'application/vnd.google-apps.document' ||
      safeMime === 'application/vnd.google-apps.presentation'
    ) {
      const exportRes = await fetch(
        `https://www.googleapis.com/drive/v3/files/${safeId}/export?mimeType=text%2Fplain`,
        { headers: authHeaders }
      );
      if (exportRes.status === 401) {
        return res.status(401).json({
          error: 'Your Google session expired. Click "Sign in with Google" in the top bar to reconnect.',
        });
      }
      if (exportRes.ok) {
        const text = (await exportRes.text()).trim();
        if (text) {
          return res.json({ title: safeName, text });
        }
      }

      if (safeMime === 'application/vnd.google-apps.document') {
        const docRes = await fetch(`https://docs.googleapis.com/v1/documents/${safeId}`, {
          headers: authHeaders,
        });
        if (docRes.ok) {
          const docData = (await docRes.json()) as {
            title?: string;
            body?: { content?: Array<Record<string, unknown>> };
          };
          const text = extractDocsBodyText(docData.body?.content).trim();
          if (text) {
            return res.json({ title: docData.title || safeName, text });
          }
        }
      } else {
        const slidesRes = await fetch(`https://slides.googleapis.com/v1/presentations/${safeId}`, {
          headers: authHeaders,
        });
        if (slidesRes.ok) {
          const pres = (await slidesRes.json()) as Record<string, unknown>;
          const text = extractSlidesText(pres);
          if (text) {
            return res.json({ title: String(pres.title || safeName), text });
          }
        }
      }

      return res.status(422).json({
        error: `Could not read text from "${safeName}". Make sure the file is not empty and you have permission to view it.`,
      });
    }

    // 2. Google Sheets -> CSV
    if (safeMime === 'application/vnd.google-apps.spreadsheet') {
      const exportRes = await fetch(
        `https://www.googleapis.com/drive/v3/files/${safeId}/export?mimeType=text%2Fcsv`,
        { headers: authHeaders }
      );
      if (exportRes.status === 401) {
        return res.status(401).json({
          error: 'Your Google session expired. Click "Sign in with Google" in the top bar to reconnect.',
        });
      }
      if (!exportRes.ok) {
        return res.status(exportRes.status).json({
          error: `Could not export "${safeName}" from Google Sheets (${exportRes.status}).`,
        });
      }
      const text = (await exportRes.text()).trim();
      if (!text) {
        return res.status(422).json({ error: `"${safeName}" appears to be empty.` });
      }
      return res.json({ title: safeName, text });
    }

    // 3. Google Drawings -> PNG -> Multimodal parse
    if (safeMime === 'application/vnd.google-apps.drawing') {
      const exportRes = await fetch(
        `https://www.googleapis.com/drive/v3/files/${safeId}/export?mimeType=image%2Fpng`,
        { headers: authHeaders }
      );
      if (exportRes.status === 401) {
        return res.status(401).json({
          error: 'Your Google session expired. Click "Sign in with Google" in the top bar to reconnect.',
        });
      }
      if (!exportRes.ok) {
        return res.status(exportRes.status).json({
          error: `Could not export drawing "${safeName}" (${exportRes.status}).`,
        });
      }
      const buffer = Buffer.from(await exportRes.arrayBuffer());
      const parsed = await parseDocumentBuffer(buffer, `${safeName}.png`, 'image/png');
      return res.json({
        title: safeName,
        text: parsed.extractedText,
        summary: parsed.summary,
        detectedQuestionsCount: parsed.detectedQuestionsCount,
      });
    }

    // 4. Any uploaded Drive file (PDF, DOCX, PPTX, XLSX, images, audio, video, TXT, RTF, HTML, etc.)
    const mediaRes = await fetch(
      `https://www.googleapis.com/drive/v3/files/${safeId}?alt=media&supportsAllDrives=true`,
      { headers: authHeaders }
    );
    if (mediaRes.status === 401) {
      return res.status(401).json({
        error: 'Your Google session expired. Click "Sign in with Google" in the top bar to reconnect.',
      });
    }
    if (!mediaRes.ok) {
      const errBody = await mediaRes.json().catch(() => ({}));
      const apiMsg = (errBody as { error?: { message?: string } })?.error?.message;
      return res.status(mediaRes.status).json({
        error: apiMsg || `Could not download "${safeName}" from Google Drive (${mediaRes.status}).`,
      });
    }

    const contentLength = Number(mediaRes.headers.get('content-length') || 0);
    if (contentLength > MAX_DOCUMENT_BYTES) {
      return res.status(413).json({
        error: `"${safeName}" is ${(contentLength / (1024 * 1024)).toFixed(1)} MB. Maximum supported file size is 25 MB.`,
      });
    }

    const buffer = Buffer.from(await mediaRes.arrayBuffer());
    if (buffer.length > MAX_DOCUMENT_BYTES) {
      return res.status(413).json({
        error: `"${safeName}" exceeds the 25 MB size limit.`,
      });
    }

    const effectiveMime = safeMime || mediaRes.headers.get('content-type') || 'application/octet-stream';
    if (
      effectiveMime.startsWith('text/') &&
      !safeName.toLowerCase().endsWith('.rtf') &&
      !safeName.toLowerCase().endsWith('.html') &&
      !safeName.toLowerCase().endsWith('.htm')
    ) {
      const text = buffer.toString('utf8').trim();
      if (!text) {
        return res.status(422).json({ error: `"${safeName}" appears to be empty.` });
      }
      return res.json({ title: safeName, text });
    }

    const parsed = await parseDocumentBuffer(buffer, safeName, effectiveMime);
    return res.json({
      title: safeName,
      text: parsed.extractedText,
      summary: parsed.summary,
      detectedQuestionsCount: parsed.detectedQuestionsCount,
    });
  } catch (err) {
    const customStatus = (err as { statusCode?: number })?.statusCode;
    if (customStatus) {
      return res.status(customStatus).json({ error: err instanceof Error ? err.message : 'Unable to import file.' });
    }
    console.error('Drive import error:', err);
    const { status, message } = mapGeminiError(err);
    return res.status(status).json({ error: message });
  }
});

// 1c. Strictly allowlisted Google Workspace API relay fallback (non-destructive methods only, zero SSRF)
app.post('/api/google/fetch', async (req, res) => {
  try {
    const token = extractBearerToken(req);
    if (!token) {
      return res.status(401).json({
        error: 'Your Google session expired. Click "Sign in with Google" in the top bar to reconnect.',
      });
    }

    const { url, method = 'GET', body, contentType } = req.body || {};
    if (typeof url !== 'string') {
      return res.status(400).json({ error: 'Missing Google API URL.' });
    }

    let parsedUrl: URL;
    try {
      parsedUrl = new URL(url);
    } catch {
      return res.status(400).json({ error: 'Invalid Google API URL.' });
    }

    if (
      parsedUrl.protocol !== 'https:' ||
      !ALLOWED_GOOGLE_API_HOSTS.has(parsedUrl.hostname) ||
      parsedUrl.username ||
      parsedUrl.password
    ) {
      return res.status(403).json({ error: 'Blocked request to non-Google Workspace host.' });
    }

    const upperMethod = String(method || 'GET').toUpperCase();
    // Strictly non-destructive: DELETE is never permitted
    if (!['GET', 'POST', 'PATCH'].includes(upperMethod)) {
      return res.status(405).json({ error: `Method ${upperMethod} is not permitted.` });
    }

    const safeContentType =
      typeof contentType === 'string' &&
      (/^(application\/json|multipart\/related;\s*boundary=[A-Za-z0-9._-]+)$/i.test(contentType.trim()))
        ? contentType.trim()
        : 'application/json';

    const upstream = await fetch(parsedUrl.toString(), {
      method: upperMethod,
      headers: {
        Authorization: `Bearer ${token}`,
        ...(body !== undefined ? { 'Content-Type': safeContentType } : {}),
      },
      body: body !== undefined ? (typeof body === 'string' ? body : JSON.stringify(body)) : undefined,
    });

    const text = await upstream.text();
    let jsonBody: unknown = {};
    try {
      jsonBody = text ? JSON.parse(text) : {};
    } catch {
      jsonBody = { error: { message: text || `Google API returned ${upstream.status}` } };
    }

    return res.status(upstream.status).json(jsonBody);
  } catch (err) {
    console.error('Google API relay error:', err);
    return res.status(502).json({
      error: {
        message: 'Unable to reach Google Workspace APIs right now. Please try again in a moment.',
      },
    });
  }
});

function normalizePromptKey(prompt: string): string {
  return prompt
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// 2. Dual-mode Quiz Builder endpoint (Extract existing questions OR Generate up to 100 via automatic batching)
app.post('/api/quiz/build', async (req, res) => {
  try {
    const {
      sourceText,
      sourceName = 'Uploaded Document',
      mode = 'extract',
      questionCount = 8,
      difficulty = 'grade-appropriate',
      questionTypes = ['multiple_choice', 'checkbox', 'short_answer'],
      customInstructions = '',
      excludePrompts = [],
      batchNumber = 1,
      totalBatches = 1,
    } = req.body || {};

    if (!sourceText || typeof sourceText !== 'string' || sourceText.trim().length < 20) {
      return res.status(400).json({
        error: 'Please provide at least a short paragraph of teaching content or upload a document first.',
      });
    }

    const ai = getAiClient();
    const trimmedSource = sourceText.slice(0, 90000);
    const allowedTypes = Array.isArray(questionTypes) && questionTypes.length > 0
      ? questionTypes.join(', ')
      : 'multiple_choice, checkbox, short_answer';

    const requestedBatchCount = Math.max(1, Math.min(15, Number(questionCount) || 8));
    const safeExcludePrompts = Array.isArray(excludePrompts)
      ? excludePrompts
          .map((p) => String(p || '').trim())
          .filter(Boolean)
          .slice(-90)
      : [];
    const excludeKeySet = new Set(safeExcludePrompts.map(normalizePromptKey));

    const excludeInstruction =
      safeExcludePrompts.length > 0
        ? `\nBATCH CONTINUATION (${Number(batchNumber) || 1} of ${Number(totalBatches) || 1}):
Do NOT repeat, rephrase, or overlap with any of these already-created questions. Cover distinct concepts, details, scenarios, or sections of the source material:
${safeExcludePrompts.map((p, i) => `${i + 1}. ${p.slice(0, 90)}`).join('\n')}\n`
        : '';

    const modePrompt =
      mode === 'extract'
        ? `MODE: EXTRACT EXISTING QUESTIONS.
Extract existing questions, answer options, and answer keys faithfully from the source document (up to ${requestedBatchCount} distinct questions in this pass).
- Preserve the teacher's original wording and choices closely.
- If an answer key is present anywhere in the document, map the exact correct answer(s) into correctAnswers.
- If no answer key is provided for an objective question, infer the academically accurate correct answer and note it concisely in feedbackCorrect.
- Keep feedbackCorrect and feedbackIncorrect concise (max 1 short sentence).
- Support question types from: ${allowedTypes}.${excludeInstruction}`
        : `MODE: GENERATE NEW ASSESSMENT.
Create exactly ${requestedBatchCount} high-quality, standards-aligned, completely distinct quiz questions directly grounded in the source document.
- Difficulty level: ${difficulty}.
- Use a balanced mix of these question types ONLY: ${allowedTypes}.
- Every multiple_choice question must have 4 distinct, plausible options and exactly 1 string in correctAnswers matching an option verbatim.
- Every checkbox question must have 4–5 distinct options and 2–3 strings in correctAnswers matching options verbatim.
- Every short_answer question should have 1–3 concise acceptable answer strings in correctAnswers (and an empty options array).
- Every paragraph question should have an empty options array and empty correctAnswers array, with concise rubric guidance in feedbackCorrect.
- Keep feedbackCorrect and feedbackIncorrect brief (max 1 short sentence).${excludeInstruction}`;

    const response = await generateContentWithRetry(
      ai,
      {
        contents: `Source Document Name: ${sourceName}
${customInstructions ? `Teacher Notes: ${customInstructions}\n` : ''}
${modePrompt}

STRICT PRIVACY RULE: Never create questions asking for student names, student emails, student IDs, or personal information.

SOURCE CONTENT:
${trimmedSource}`,
        config: {
          systemInstruction:
            'You are an expert curriculum and assessment designer helping teachers turn documents into clean, auto-gradable Google Forms Quizzes. Return valid JSON matching the schema strictly. Ensure every multiple_choice and checkbox option is unique (Google Forms rejects duplicate choices) and every correctAnswer matches an option string exactly.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING, description: 'Clear quiz title suitable for Google Forms.' },
              description: { type: Type.STRING, description: 'Concise student-facing quiz instructions (1–2 sentences).' },
              questions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    type: {
                      type: Type.STRING,
                      description: 'One of: multiple_choice, checkbox, short_answer, paragraph',
                    },
                    prompt: { type: Type.STRING, description: 'Question prompt text.' },
                    options: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                      description: 'Unique answer choices for multiple_choice or checkbox; empty array for short_answer or paragraph.',
                    },
                    correctAnswers: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                      description: 'Exact matching answer strings from options (or concise expected strings for short_answer).',
                    },
                    points: { type: Type.INTEGER, description: 'Point value (typically 1 to 5).' },
                    required: { type: Type.BOOLEAN, description: 'Whether the question is required.' },
                    feedbackCorrect: { type: Type.STRING, description: 'Brief 1-sentence explanation when correct.' },
                    feedbackIncorrect: { type: Type.STRING, description: 'Brief 1-sentence study hint when incorrect.' },
                  },
                  required: [
                    'type',
                    'prompt',
                    'options',
                    'correctAnswers',
                    'points',
                    'required',
                    'feedbackCorrect',
                    'feedbackIncorrect',
                  ],
                },
              },
            },
            required: ['title', 'description', 'questions'],
          },
        },
      },
      26000
    );

    const parsed = safeParseModelJson<{
      title?: string;
      description?: string;
      questions?: unknown[];
    }>(response.text);
    const validTypes = new Set(['multiple_choice', 'checkbox', 'short_answer', 'paragraph']);
    const seenInBatch = new Set<string>();
    const rawQuestions = Array.isArray(parsed.questions) ? parsed.questions : [];
    const sanitizedQuestions = [];

    for (let idx = 0; idx < rawQuestions.length; idx++) {
      const q = rawQuestions[idx] as Record<string, unknown>;
      const promptText = String(q.prompt || `Question ${idx + 1}`).trim();
      const normKey = normalizePromptKey(promptText);
      if (normKey && (excludeKeySet.has(normKey) || seenInBatch.has(normKey))) {
        continue;
      }
      if (normKey) seenInBatch.add(normKey);

      const type = validTypes.has(String(q.type)) ? String(q.type) : 'multiple_choice';
      const rawOptions = Array.isArray(q.options)
        ? Array.from(new Set(q.options.map((o) => String(o).trim()).filter(Boolean)))
        : [];
      const options =
        type === 'multiple_choice' || type === 'checkbox'
          ? rawOptions.length >= 2
            ? rawOptions
            : ['Option A', 'Option B', 'Option C', 'Option D']
          : [];

      let correctAnswers = Array.isArray(q.correctAnswers)
        ? q.correctAnswers.map((a) => String(a).trim()).filter(Boolean)
        : [];

      if (type === 'multiple_choice') {
        const exact = correctAnswers.find((a) => options.includes(a));
        correctAnswers = exact ? [exact] : [options[0]];
      } else if (type === 'checkbox') {
        correctAnswers = correctAnswers.filter((a) => options.includes(a));
        if (correctAnswers.length === 0) correctAnswers = [options[0]];
      } else if (type === 'paragraph') {
        correctAnswers = [];
      }

      sanitizedQuestions.push({
        id: `q_${Date.now()}_${batchNumber}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
        type,
        prompt: promptText,
        options,
        correctAnswers,
        points: Math.max(0, Math.min(100, Number(q.points) || 1)),
        required: q.required !== false,
        feedbackCorrect: String(q.feedbackCorrect || '').trim(),
        feedbackIncorrect: String(q.feedbackIncorrect || '').trim(),
      });
    }

    return res.json({
      title: String(parsed.title || `${sourceName.replace(/\.[^.]+$/, '')} Quiz`).trim(),
      description: String(
        parsed.description || 'Answer each question carefully. Points are displayed next to each item.'
      ).trim(),
      sourceName,
      mode: mode === 'generate' ? 'generate' : 'extract',
      shuffleQuestions: false,
      questions: sanitizedQuestions,
    });
  } catch (err) {
    console.error('Quiz build error:', err);
    const { status, message } = mapGeminiError(err);
    return res.status(status).json({ error: message });
  }
});

// 3. Google Slides Lesson Deck Builder endpoint
app.post('/api/slides/draft', async (req, res) => {
  try {
    const {
      sourceText,
      sourceName = 'Lesson Notes',
      slideCount = 8,
      gradeLevel = 'High School',
      theme = 'parchment_sage',
      includeCheckForUnderstanding = true,
      customInstructions = '',
    } = req.body || {};

    if (!sourceText || typeof sourceText !== 'string' || sourceText.trim().length < 20) {
      return res.status(400).json({
        error: 'Please upload a document, import from Drive, or paste lesson notes first.',
      });
    }

    const ai = getAiClient();
    const targetSlides = Math.max(4, Math.min(20, Number(slideCount) || 8));

    const response = await generateContentWithRetry(ai, {
      contents: `Source Name: ${sourceName}
Target Slide Count: ${targetSlides}
Grade / Audience: ${gradeLevel}
Include Check-for-Understanding / Discussion Slide: ${includeCheckForUnderstanding ? 'Yes' : 'No'}
${customInstructions ? `Teacher Guidance: ${customInstructions}\n` : ''}

Design a crisp, classroom-ready Google Slides lesson deck directly from the source material.
- Slide 1 must use layout "title" with an engaging lesson title and clear subtitle/learning objective.
- Vary slide layouts naturally across "bullets", "two_column", "section", "question" (check for understanding), and end with "summary" (key takeaways / exit ticket).
- Keep each bullet concise (8–16 words max, 3–5 bullets per slide) so slides stay clean and readable from the back of a classroom.
- For "two_column" slides, fill both bullets (left column) and rightColumnTitle + rightColumnBullets (right column).
- Write practical, ready-to-speak teacher speakerNotes (2–3 sentences) for every slide.
- STRICT PRIVACY RULE: Include zero student names or personal information.

SOURCE CONTENT:
${sourceText.slice(0, 48000)}`,
      config: {
        systemInstruction:
          'You are an instructional designer crafting clear, uncluttered, visually paced classroom presentations for Google Slides. Return valid JSON matching the schema.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING, description: 'Presentation deck title.' },
            subtitle: { type: Type.STRING, description: 'Concise subtitle or unit objective.' },
            slides: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  layout: {
                    type: Type.STRING,
                    description: 'One of: title, section, bullets, two_column, question, summary',
                  },
                  heading: { type: Type.STRING, description: 'Slide headline.' },
                  subheading: { type: Type.STRING, description: 'Optional subtitle or left-column label.' },
                  bullets: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: 'Concise classroom-readable bullet points (3–5 items for bullets/summary/question; empty for title/section if not needed).',
                  },
                  rightColumnTitle: {
                    type: Type.STRING,
                    description: 'Right column heading when layout is two_column, otherwise empty string.',
                  },
                  rightColumnBullets: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: 'Right column bullet points when layout is two_column, otherwise empty array.',
                  },
                  speakerNotes: {
                    type: Type.STRING,
                    description: 'Teacher talking points, pacing cues, or discussion prompts for this slide.',
                  },
                },
                required: [
                  'layout',
                  'heading',
                  'subheading',
                  'bullets',
                  'rightColumnTitle',
                  'rightColumnBullets',
                  'speakerNotes',
                ],
              },
            },
          },
          required: ['title', 'subtitle', 'slides'],
        },
      },
    });

    const parsed = safeParseModelJson<Record<string, unknown>>(response.text);
    const validLayouts = new Set([
      'title',
      'section',
      'bullets',
      'two_column',
      'question',
      'summary',
    ]);
    const now = Date.now();

    const slides = (Array.isArray(parsed.slides) ? parsed.slides : []).map(
      (s: Record<string, unknown>, idx: number) => ({
        id: `slide_${now}_${idx}`,
        layout: validLayouts.has(String(s.layout))
          ? String(s.layout)
          : idx === 0
          ? 'title'
          : 'bullets',
        heading: String(s.heading || `Slide ${idx + 1}`).trim(),
        subheading: String(s.subheading || '').trim(),
        bullets: Array.isArray(s.bullets)
          ? s.bullets.map((b) => String(b).trim()).filter(Boolean)
          : [],
        rightColumnTitle: String(s.rightColumnTitle || '').trim(),
        rightColumnBullets: Array.isArray(s.rightColumnBullets)
          ? s.rightColumnBullets.map((b) => String(b).trim()).filter(Boolean)
          : [],
        speakerNotes: String(s.speakerNotes || '').trim(),
      })
    );

    return res.json({
      title: String(parsed.title || `${sourceName.replace(/\.[^.]+$/, '')} Lesson Deck`).trim(),
      subtitle: String(parsed.subtitle || 'Classroom Presentation').trim(),
      sourceName,
      theme,
      slides,
    });
  } catch (err) {
    console.error('Slides draft error:', err);
    const { status, message } = mapGeminiError(err);
    return res.status(status).json({ error: message });
  }
});

// 4. Non-Destructive Drive Organization Planner (handles ALL loose files via consistent chunking!)
app.post('/api/drive/plan', async (req, res) => {
  try {
    const {
      files = [],
      strategy = 'subject_unit',
      rootFolderName = 'Organized Teaching Archive',
      customRules = '',
      existingFolders = [],
      useExistingFolders = false,
    } = req.body || {};

    if (!Array.isArray(files) || files.length === 0) {
      return res.status(400).json({ error: 'No files provided to organize.' });
    }

    const cleanRoot = String(rootFolderName || '').trim().replace(/^\/+|\/+$/g, '');
    const prefix = useExistingFolders ? '' : `${cleanRoot || 'Organized Teaching Archive'}/`;

    // Deterministic, instant plan for File Type strategy — processes ALL files with no cap
    if (strategy === 'file_type') {
      const plan = files.map((f: Record<string, unknown>, i: number) => {
        const mime = String(f.mimeType || '').toLowerCase();
        const name = String(f.name || 'Untitled');
        const ext = getFileExtension(name);
        let sub = '07 Other Resources';
        let reason = 'Grouped by general resource type';

        if (mime.includes('document') || ['doc', 'docx', 'rtf', 'txt', 'md'].includes(ext)) {
          sub = '01 Documents & Worksheets';
          reason = 'Document or text worksheet';
        } else if (mime.includes('presentation') || ['ppt', 'pptx', 'key'].includes(ext)) {
          sub = '02 Slide Decks';
          reason = 'Classroom presentation slides';
        } else if (mime.includes('spreadsheet') || ['xls', 'xlsx', 'csv'].includes(ext)) {
          sub = '03 Spreadsheets & Trackers';
          reason = 'Tabular planner or spreadsheet';
        } else if (mime.includes('form')) {
          sub = '04 Quizzes & Forms';
          reason = 'Google Form or assessment';
        } else if (mime.includes('pdf') || ext === 'pdf') {
          sub = '05 PDFs & Handouts';
          reason = 'Printable PDF handout or reading';
        } else if (mime.startsWith('image/') || mime.startsWith('video/') || mime.startsWith('audio/')) {
          sub = '06 Media & Visuals';
          reason = 'Classroom visual, audio, or video asset';
        }

        return {
          fileId: String(f.id || f.fileId || `item_${i}`),
          fileName: name,
          mimeType: String(f.mimeType || 'application/octet-stream'),
          currentParentIds: Array.isArray(f.parents) ? (f.parents as string[]) : [],
          currentFolderName: String(f.currentFolderName || 'My Drive'),
          targetFolderPath: `${prefix}${sub}`,
          reason,
          selected: f.canMove !== false,
        };
      });

      return res.json({ moves: plan });
    }

    // AI-Assisted chunked planner: processes ALL loose files in batches of 75,
    // propagating discovered folder names across chunks so taxonomy stays unified!
    const ai = getAiClient();
    const BATCH_SIZE = 75;
    const assignmentMap = new Map<string, { targetFolderPath: string; reason: string }>();
    const knownFolders = new Set<string>(
      Array.isArray(existingFolders)
        ? existingFolders.map((n) => String(n).trim()).filter(Boolean).slice(0, 40)
        : []
    );

    const strategyInstructions =
      strategy === 'academic_term'
        ? 'Group every loose file cleanly by academic term/semester/quarter or school year inferred from file names (e.g., "Fall Semester/Assessments", "Spring Semester/Lesson Plans", "Evergreen Templates"). Keep folder depth to 1–2 clean levels.'
        : strategy === 'custom' && customRules
        ? `Follow the teacher's exact organization rules: ${customRules}. Keep folder names clean and consistent.`
        : 'Group every loose file logically by Subject, Unit, or Instructional Category (e.g., "Assessments & Quizzes", "Lesson Plans & Slides", "Worksheets & Handouts", "Unit 01 - Foundations", "Curriculum & Admin"). Consolidate into 4–12 sensible, reusable folders—never create a separate folder for a single file.';

    for (let start = 0; start < files.length; start += BATCH_SIZE) {
      const chunk = files.slice(start, start + BATCH_SIZE);
      const metadataLines = chunk.map((f: Record<string, unknown>, i: number) => ({
        fileId: String(f.id || f.fileId || `item_${start + i}`),
        name: String(f.name || 'Untitled'),
        mimeType: String(f.mimeType || 'unknown'),
      }));

      const folderContext =
        knownFolders.size > 0
          ? useExistingFolders
            ? `EXISTING TOP-LEVEL FOLDERS IN THIS DRIVE (reuse these exact folder names whenever a file fits, or create a clear new top-level folder name when none fits): ${Array.from(knownFolders).join(', ')}`
            : `FOLDERS ALREADY ESTABLISHED IN THIS ARCHIVE (reuse these exact paths whenever a file fits to keep folders consolidated): ${Array.from(knownFolders).join(', ')}`
          : '';

      const pathRule = useExistingFolders
        ? 'Every targetFolderPath should be either an existing top-level folder name (optionally with 1 clean subfolder, e.g. "Biology/Quizzes") or a new sensible top-level folder name.'
        : `Every targetFolderPath MUST start with "${cleanRoot || 'Organized Teaching Archive'}/".`;

      const response = await generateContentWithRetry(ai, {
        contents: `Organization Strategy: ${strategyInstructions}
${folderContext}

RULES:
- NEVER omit, delete, or skip any file. Every single input fileId must appear in assignments.
- ${pathRule}
- Use clean folder names with no leading or trailing slashes.
- Do not infer or fabricate student names.

LOOSE FILES TO ORGANIZE (batch ${Math.floor(start / BATCH_SIZE) + 1} of ${Math.ceil(files.length / BATCH_SIZE)}):
${JSON.stringify(metadataLines)}`,
        config: {
          systemInstruction:
            'You are an expert academic archivist organizing all loose files in a teacher Google Drive non-destructively into logical folders. Return JSON mapping EVERY input fileId to a targetFolderPath and concise rationale.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              assignments: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    fileId: { type: Type.STRING },
                    targetFolderPath: {
                      type: Type.STRING,
                      description: 'Clean destination folder path (no leading/trailing slashes).',
                    },
                    reason: {
                      type: Type.STRING,
                      description: 'Concise 4–8 word rationale for placement.',
                    },
                  },
                  required: ['fileId', 'targetFolderPath', 'reason'],
                },
              },
            },
            required: ['assignments'],
          },
        },
      });

      const parsed = safeParseModelJson<Record<string, unknown>>(response.text);
      for (const item of Array.isArray(parsed.assignments) ? parsed.assignments : []) {
        let targetPath = String(item.targetFolderPath || '')
          .trim()
          .replace(/^\/+|\/+$/g, '');
        if (!targetPath) {
          targetPath = `${prefix}General Teaching Materials`;
        } else if (!useExistingFolders && !targetPath.startsWith(prefix)) {
          targetPath = `${prefix}${targetPath}`;
        }

        assignmentMap.set(String(item.fileId), {
          targetFolderPath: targetPath,
          reason: String(item.reason || 'Grouped by teaching topic'),
        });
        knownFolders.add(targetPath);
      }
    }

    const moves = files.map((f: Record<string, unknown>, i: number) => {
      const id = String(f.id || f.fileId || `item_${i}`);
      const assigned = assignmentMap.get(id);
      return {
        fileId: id,
        fileName: String(f.name || 'Untitled'),
        mimeType: String(f.mimeType || 'application/octet-stream'),
        currentParentIds: Array.isArray(f.parents) ? (f.parents as string[]) : [],
        currentFolderName: String(f.currentFolderName || 'My Drive'),
        targetFolderPath:
          assigned?.targetFolderPath || `${prefix}General Teaching Materials`,
        reason: assigned?.reason || 'Grouped into general teaching archive',
        selected: f.canMove !== false,
      };
    });

    return res.json({ moves });
  } catch (err) {
    console.error('Drive plan error:', err);
    const { status, message } = mapGeminiError(err);
    return res.status(status).json({ error: message });
  }
});

// 5. Google Classroom Syllabus-to-Course Blueprint endpoint
app.post('/api/classroom/draft', async (req, res) => {
  try {
    const { sourceText, sourceName = 'Course Syllabus', termLabel = '' } = req.body || {};

    if (!sourceText || typeof sourceText !== 'string' || sourceText.trim().length < 20) {
      return res.status(400).json({
        error: 'Please upload a syllabus/curriculum document or enter course notes first.',
      });
    }

    const ai = getAiClient();
    const response = await generateContentWithRetry(ai, {
      contents: `Document Name: ${sourceName}
${termLabel ? `Term / Section Preference: ${termLabel}\n` : ''}
Convert this teaching document into a structured Google Classroom course outline with ordered Topics (units/modules) and non-graded Classwork Materials (readings, study guides, lab prep, syllabus docs).

STRICT PRIVACY RULE: Include zero student names, zero student emails, and zero roster or gradebook data.

SOURCE DOCUMENT:
${sourceText.slice(0, 48000)}`,
      config: {
        systemInstruction:
          'You are an instructional designer helping teachers scaffold clean Google Classroom courses from syllabi and unit plans. Return valid JSON matching the schema.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING, description: 'Course title, e.g., AP Biology or 8th Grade World History.' },
            section: { type: Type.STRING, description: 'Term or period label, e.g., Fall Term — Period 2.' },
            descriptionHeading: { type: Type.STRING, description: 'Short subtitle heading for the course.' },
            description: { type: Type.STRING, description: 'Clear 2–3 sentence course overview.' },
            room: { type: Type.STRING, description: 'Classroom number or label if present, otherwise empty string.' },
            topics: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING, description: 'Unit or topic title, e.g., Unit 1: Cellular Energetics.' },
                  materials: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        title: { type: Type.STRING, description: 'Non-graded material title.' },
                        description: { type: Type.STRING, description: 'Brief instructional note or reading focus.' },
                        linkUrl: { type: Type.STRING, description: 'Reference URL if present in source, otherwise empty string.' },
                      },
                      required: ['title', 'description', 'linkUrl'],
                    },
                  },
                },
                required: ['name', 'materials'],
              },
            },
          },
          required: ['name', 'section', 'descriptionHeading', 'description', 'room', 'topics'],
        },
      },
    });

    const parsed = safeParseModelJson<Record<string, unknown>>(response.text);
    const now = Date.now();
    const topics = (Array.isArray(parsed.topics) ? parsed.topics : []).map(
      (t: Record<string, unknown>, tIdx: number) => ({
        id: `topic_${now}_${tIdx}`,
        name: String(t.name || `Unit ${tIdx + 1}`).trim(),
        materials: (Array.isArray(t.materials) ? t.materials : []).map(
          (m: Record<string, unknown>, mIdx: number) => ({
            id: `mat_${now}_${tIdx}_${mIdx}`,
            title: String(m.title || 'Course Resource').trim(),
            description: String(m.description || '').trim(),
            linkUrl: String(m.linkUrl || '').trim(),
          })
        ),
      })
    );

    return res.json({
      name: String(parsed.name || sourceName.replace(/\.[^.]+$/, '')).trim(),
      section: String(parsed.section || termLabel || 'Section 1').trim(),
      descriptionHeading: String(parsed.descriptionHeading || 'Course Overview').trim(),
      description: String(parsed.description || '').trim(),
      room: String(parsed.room || '').trim(),
      topics: topics.length > 0
        ? topics
        : [
            {
              id: `topic_${now}_0`,
              name: 'Unit 1: Course Foundations',
              materials: [
                {
                  id: `mat_${now}_0_0`,
                  title: 'Course Syllabus & Weekly Schedule',
                  description: 'Review course expectations and key unit dates.',
                  linkUrl: '',
                },
              ],
            },
          ],
    });
  } catch (err) {
    console.error('Classroom draft error:', err);
    const { status, message } = mapGeminiError(err);
    return res.status(status).json({ error: message });
  }
});

// Ensure API routes always return clean JSON errors (never raw Express HTML error pages)
app.use('/api', (err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  const status = (err as { status?: number; statusCode?: number })?.status ||
    (err as { status?: number; statusCode?: number })?.statusCode ||
    500;
  const message =
    status === 413
      ? 'Request payload is too large. Try a smaller file or shorter excerpt.'
      : err instanceof Error
      ? err.message
      : 'Unexpected server error.';
  return res.status(status).json({ error: message });
});

// Mount Vite middleware in dev or serve built SPA in production
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  const httpServer = app.listen(PORT, '0.0.0.0', () => {
    console.log(`Chalkline server listening on http://0.0.0.0:${PORT}`);
  });
  // Align Node HTTP keep-alive timeouts with Cloud Run / reverse-proxy load balancers
  httpServer.keepAliveTimeout = 65000;
  httpServer.headersTimeout = 66000;
}

startServer();
