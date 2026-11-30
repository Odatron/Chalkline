import type {
  ClassroomBlueprint,
  DriveFileItem,
  DriveFolderItem,
  DriveMovePlanItem,
  DriveMoveRecord,
  DriveSourceFile,
  DriveUndoRun,
  QuizDraft,
  SlideDeckDraft,
  SlideThemeId,
  TeacherCourseSummary,
} from '../types';

import { fetchApiJson, resolveApiUrl } from './apiClient';

function isBrowserFetchFailure(err: unknown): boolean {
  if (!(err instanceof Error)) return false;
  const msg = err.message.toLowerCase();
  return (
    err.name === 'TypeError' ||
    msg.includes('failed to fetch') ||
    msg.includes('load failed') ||
    msg.includes('networkerror') ||
    msg.includes('network request failed')
  );
}

async function googleFetchJson<T>(
  url: string,
  token: string,
  options: RequestInit = {}
): Promise<T> {
  const handleResponse = async (res: Response): Promise<T> => {
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      if (res.status === 401) {
        throw new Error(
          'Your Google session expired. Click "Sign in with Google" in the top bar to reconnect.'
        );
      }
      const apiMsg =
        (data as { error?: { message?: string } | string })?.error &&
        typeof (data as { error?: { message?: string } | string }).error === 'string'
          ? String((data as { error?: string }).error)
          : (data as { error?: { message?: string } })?.error?.message ||
            `Google API request failed (${res.status})`;
      throw new Error(apiMsg);
    }
    return data as T;
  };

  const customHeaders = (options.headers || {}) as Record<string, string>;
  const explicitContentType =
    customHeaders['Content-Type'] || customHeaders['content-type'];

  try {
    const res = await fetch(url, {
      ...options,
      headers: {
        Authorization: `Bearer ${token}`,
        ...(options.body && !explicitContentType
          ? { 'Content-Type': 'application/json' }
          : {}),
        ...customHeaders,
      },
    });
    return await handleResponse(res);
  } catch (err) {
    // If browser CORS, iframe policy, or extension blocks direct googleapis.com fetch,
    // transparently relay through our allowlisted same-origin endpoint using the Bearer token.
    if (!isBrowserFetchFailure(err)) {
      throw err;
    }
    const relayRes = await fetch(resolveApiUrl('/api/google/fetch'), {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        url,
        method: (options.method || 'GET').toUpperCase(),
        body: options.body !== undefined ? options.body : undefined,
        contentType: explicitContentType,
      }),
    }).catch(() => {
      throw new Error(
        'Could not connect to Google Workspace. Check your internet connection or click "Sign in with Google" to reconnect.'
      );
    });
    return await handleResponse(relayRes);
  }
}

// ============================================================================
// GOOGLE FORMS (AUTO-GRADED QUIZ CREATION — ZERO STUDENT RESPONSE ACCESS)
// ============================================================================

export async function createGoogleQuiz(
  token: string,
  quiz: QuizDraft,
  onProgress?: (label: string) => void
): Promise<{
  formId: string;
  editUrl: string;
  responderUri: string;
}> {
  const title = quiz.title.trim() || 'Untitled Teacher Quiz';

  onProgress?.('Creating Google Form...');
  const created = await googleFetchJson<{
    formId: string;
    responderUri?: string;
  }>('https://forms.googleapis.com/v1/forms', token, {
    method: 'POST',
    body: JSON.stringify({
      info: {
        title,
        documentTitle: title,
      },
    }),
  });

  const formId = created.formId;
  const safeFormId = encodeURIComponent(formId.trim());

  const setupRequests: Record<string, unknown>[] = [
    {
      updateSettings: {
        settings: {
          quizSettings: {
            isQuiz: true,
          },
        },
        updateMask: 'quizSettings.isQuiz',
      },
    },
  ];

  if (quiz.description.trim()) {
    setupRequests.push({
      updateFormInfo: {
        info: {
          description: quiz.description.trim(),
        },
        updateMask: 'description',
      },
    });
  }

  await googleFetchJson(
    `https://forms.googleapis.com/v1/forms/${safeFormId}:batchUpdate`,
    token,
    {
      method: 'POST',
      body: JSON.stringify({ requests: setupRequests }),
    }
  );

  const buildQuestionRequest = (
    q: QuizDraft['questions'][number],
    idx: number
  ): Record<string, unknown> => {
    const promptText = q.prompt.trim() || `Question ${idx + 1}`;
    const points = Math.max(0, Math.round(q.points || 0));

    if (q.type === 'multiple_choice' || q.type === 'checkbox') {
      const uniqueOptions = Array.from(
        new Set(q.options.map((o) => o.trim()).filter(Boolean))
      );
      const finalOptions =
        uniqueOptions.length >= 2 ? uniqueOptions : ['Option A', 'Option B'];

      const validCorrect = q.correctAnswers
        .map((a) => a.trim())
        .filter((a) => finalOptions.includes(a));

      const grading: Record<string, unknown> = {
        pointValue: points,
      };

      if (validCorrect.length > 0) {
        grading.correctAnswers = {
          answers: (q.type === 'multiple_choice'
            ? [validCorrect[0]]
            : validCorrect
          ).map((value) => ({ value })),
        };
      }
      if (q.feedbackCorrect.trim()) {
        grading.whenRight = { text: q.feedbackCorrect.trim() };
      }
      if (q.feedbackIncorrect.trim()) {
        grading.whenWrong = { text: q.feedbackIncorrect.trim() };
      }

      return {
        createItem: {
          item: {
            title: promptText,
            questionItem: {
              question: {
                required: Boolean(q.required),
                grading,
                choiceQuestion: {
                  type: q.type === 'multiple_choice' ? 'RADIO' : 'CHECKBOX',
                  options: finalOptions.map((value) => ({ value })),
                  shuffle: Boolean(quiz.shuffleQuestions),
                },
              },
            },
          },
          location: { index: idx },
        },
      };
    }

    const isParagraph = q.type === 'paragraph';
    const grading: Record<string, unknown> = {
      pointValue: points,
    };
    const cleanAnswers = q.correctAnswers.map((a) => a.trim()).filter(Boolean);
    if (!isParagraph && cleanAnswers.length > 0) {
      grading.correctAnswers = {
        answers: cleanAnswers.map((value) => ({ value })),
      };
    }
    if (q.feedbackCorrect.trim()) {
      grading.generalFeedback = { text: q.feedbackCorrect.trim() };
    }

    return {
      createItem: {
        item: {
          title: promptText,
          questionItem: {
            question: {
              required: Boolean(q.required),
              grading,
              textQuestion: {
                paragraph: isParagraph,
              },
            },
          },
        },
        location: { index: idx },
      },
    };
  };

  // Chunk Forms batchUpdate calls (25 questions per batch) so up to 100 questions sync reliably
  const CHUNK_SIZE = 25;
  for (let start = 0; start < quiz.questions.length; start += CHUNK_SIZE) {
    const end = Math.min(quiz.questions.length, start + CHUNK_SIZE);
    onProgress?.(
      `Adding questions ${start + 1}–${end} of ${quiz.questions.length} to Google Forms...`
    );

    const chunkRequests = quiz.questions
      .slice(start, end)
      .map((q, localIdx) => buildQuestionRequest(q, start + localIdx));

    await googleFetchJson(
      `https://forms.googleapis.com/v1/forms/${safeFormId}:batchUpdate`,
      token,
      {
        method: 'POST',
        body: JSON.stringify({ requests: chunkRequests }),
      }
    );
  }

  return {
    formId,
    editUrl: `https://docs.google.com/forms/d/${safeFormId}/edit`,
    responderUri:
      created.responderUri || `https://docs.google.com/forms/d/${safeFormId}/viewform`,
  };
}

// ============================================================================
// GOOGLE DRIVE UNIVERSAL FILE PICKER & READER (QUIZ, SLIDES & CLASSROOM)
// Supports Google Docs, Slides, Sheets, Drawings, PDFs, Office files, images,
// audio/video, and plain text files straight from Google Drive.
// ============================================================================

export type DriveSourceFilter =
  | 'all'
  | 'docs'
  | 'pdf_office'
  | 'slides'
  | 'sheets'
  | 'media';

export async function listDriveSourceFiles(
  token: string,
  searchQuery = '',
  filter: DriveSourceFilter = 'all'
): Promise<DriveSourceFile[]> {
  const escaped = searchQuery.trim().replace(/'/g, "\\'");

  const mimeFilterMap: Record<DriveSourceFilter, string> = {
    all: `mimeType != 'application/vnd.google-apps.folder' and mimeType != 'application/vnd.google-apps.shortcut' and mimeType != 'application/vnd.google-apps.form' and mimeType != 'application/vnd.google-apps.site' and mimeType != 'application/vnd.google-apps.map' and mimeType != 'application/vnd.google-apps.script'`,
    docs: `mimeType = 'application/vnd.google-apps.document'`,
    pdf_office: `(mimeType = 'application/pdf' or mimeType = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' or mimeType = 'application/vnd.openxmlformats-officedocument.presentationml.presentation' or mimeType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' or mimeType = 'application/msword' or mimeType = 'text/plain' or mimeType = 'text/markdown' or mimeType = 'application/rtf')`,
    slides: `(mimeType = 'application/vnd.google-apps.presentation' or mimeType = 'application/vnd.openxmlformats-officedocument.presentationml.presentation')`,
    sheets: `(mimeType = 'application/vnd.google-apps.spreadsheet' or mimeType = 'text/csv' or mimeType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')`,
    media: `(mimeType contains 'image/' or mimeType contains 'audio/' or mimeType contains 'video/' or mimeType = 'application/vnd.google-apps.drawing')`,
  };

  const qParts = ['trashed = false', mimeFilterMap[filter]];
  if (escaped) {
    qParts.push(`name contains '${escaped}'`);
  }

  const params = new URLSearchParams({
    q: qParts.join(' and '),
    fields: 'files(id,name,mimeType,modifiedTime,webViewLink)',
    orderBy: 'modifiedTime desc',
    pageSize: '60',
    supportsAllDrives: 'true',
    includeItemsFromAllDrives: 'true',
  });

  const data = await googleFetchJson<{ files?: DriveSourceFile[] }>(
    `https://www.googleapis.com/drive/v3/files?${params.toString()}`,
    token
  );

  return data.files || [];
}

/**
 * Imports and interprets virtually any Google Drive file via our same-origin
 * server endpoint (passing the OAuth token via Authorization Bearer header) to
 * avoid browser CORS / redirect "Failed to fetch" errors on Drive media & exports.
 */
export async function importDriveFileContent(
  token: string,
  file: DriveSourceFile
): Promise<{
  title: string;
  text: string;
  summary?: string;
  detectedQuestionsCount?: number;
}> {
  return fetchApiJson<{
    title: string;
    text: string;
    summary?: string;
    detectedQuestionsCount?: number;
  }>(
    '/api/drive/import',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        fileId: file.id,
        fileName: file.name,
        mimeType: file.mimeType,
      }),
    },
    `Failed to read "${file.name}" from Google Drive.`
  );
}

// ============================================================================
// GOOGLE SLIDES (THEMED LESSON DECK CREATION WITH SPEAKER NOTES)
// ============================================================================

export const SLIDE_THEMES: Record<
  SlideThemeId,
  {
    label: string;
    bgHex: string;
    titleBgHex: string;
    textHex: string;
    mutedHex: string;
    accentHex: string;
    titleTextHex: string;
    titleMutedHex: string;
  }
> = {
  parchment_sage: {
    label: 'Warm Parchment & Sage',
    bgHex: '#FAF8F4',
    titleBgHex: '#235342',
    textHex: '#1C242B',
    mutedHex: '#5A6570',
    accentHex: '#2D6A54',
    titleTextHex: '#FAF8F4',
    titleMutedHex: '#D4E5DC',
  },
  chalkboard_slate: {
    label: 'Classic Chalkboard Slate',
    bgHex: '#1D262B',
    titleBgHex: '#141B1F',
    textHex: '#F3EFE6',
    mutedHex: '#B6C0C7',
    accentHex: '#6BB899',
    titleTextHex: '#FAF8F4',
    titleMutedHex: '#B6C0C7',
  },
  academic_navy: {
    label: 'Crisp Academic Navy',
    bgHex: '#F8FAFC',
    titleBgHex: '#1B365D',
    textHex: '#1E293B',
    mutedHex: '#526071',
    accentHex: '#1D4ED8',
    titleTextHex: '#FFFFFF',
    titleMutedHex: '#CBD5E1',
  },
  warm_ivory: {
    label: 'Editorial Ivory & Terracotta',
    bgHex: '#FBF9F5',
    titleBgHex: '#332924',
    textHex: '#231F1D',
    mutedHex: '#6B5F58',
    accentHex: '#A64B2A',
    titleTextHex: '#FBF9F5',
    titleMutedHex: '#E2CFC4',
  },
};

function hexToRgbColor(hex: string): { red: number; green: number; blue: number } {
  const clean = hex.replace('#', '');
  const n = parseInt(clean, 16);
  return {
    red: ((n >> 16) & 255) / 255,
    green: ((n >> 8) & 255) / 255,
    blue: (n & 255) / 255,
  };
}

export async function createGoogleSlidesDeck(
  token: string,
  deck: SlideDeckDraft,
  onProgress?: (label: string) => void
): Promise<{ presentationId: string; editUrl: string; slideCount: number }> {
  const title = deck.title.trim() || 'Untitled Lesson Presentation';
  const theme = SLIDE_THEMES[deck.theme] || SLIDE_THEMES.parchment_sage;

  onProgress?.('Creating Google Slides presentation...');

  const created = await googleFetchJson<{
    presentationId: string;
    slides?: Array<{ objectId: string }>;
  }>('https://slides.googleapis.com/v1/presentations', token, {
    method: 'POST',
    body: JSON.stringify({ title }),
  });

  const presentationId = created.presentationId;
  const safeId = encodeURIComponent(presentationId.trim());
  const defaultSlideId = created.slides?.[0]?.objectId;

  const requests: Record<string, unknown>[] = [];
  const slideObjectIds: string[] = [];

  // Standard 16:9 Google Slides canvas is 720pt x 405pt (10in x 5.625in)
  deck.slides.forEach((slide, idx) => {
    const slideId = `chalkline_slide_${idx}`;
    slideObjectIds.push(slideId);

    const isDarkHero = slide.layout === 'title' || slide.layout === 'section';
    const bgRgb = hexToRgbColor(isDarkHero ? theme.titleBgHex : theme.bgHex);
    const headingRgb = hexToRgbColor(isDarkHero ? theme.titleTextHex : theme.textHex);
    const bodyRgb = hexToRgbColor(isDarkHero ? theme.titleMutedHex : theme.textHex);
    const accentRgb = hexToRgbColor(isDarkHero ? theme.titleMutedHex : theme.accentHex);

    requests.push({
      createSlide: {
        objectId: slideId,
        insertionIndex: idx,
        slideLayoutReference: { predefinedLayout: 'BLANK' },
      },
    });

    requests.push({
      updatePageProperties: {
        objectId: slideId,
        pageProperties: {
          pageBackgroundFill: {
            solidFill: { color: { rgbColor: bgRgb } },
          },
        },
        fields: 'pageBackgroundFill.solidFill.color',
      },
    });

    const addTextBox = (
      boxId: string,
      xPt: number,
      yPt: number,
      wPt: number,
      hPt: number,
      text: string,
      fontSizePt: number,
      bold: boolean,
      rgb: { red: number; green: number; blue: number },
      asBullets = false
    ) => {
      if (!text.trim()) return;
      requests.push({
        createShape: {
          objectId: boxId,
          shapeType: 'TEXT_BOX',
          elementProperties: {
            pageObjectId: slideId,
            size: {
              width: { magnitude: wPt, unit: 'PT' },
              height: { magnitude: hPt, unit: 'PT' },
            },
            transform: {
              scaleX: 1,
              scaleY: 1,
              translateX: xPt,
              translateY: yPt,
              unit: 'PT',
            },
          },
        },
      });

      requests.push({
        insertText: {
          objectId: boxId,
          insertionIndex: 0,
          text,
        },
      });

      requests.push({
        updateTextStyle: {
          objectId: boxId,
          textRange: { type: 'ALL' },
          style: {
            fontFamily: bold ? 'Georgia' : 'Arial',
            fontSize: { magnitude: fontSizePt, unit: 'PT' },
            bold,
            foregroundColor: { opaqueColor: { rgbColor: rgb } },
          },
          fields: 'fontFamily,fontSize,bold,foregroundColor',
        },
      });

      if (asBullets) {
        requests.push({
          createParagraphBullets: {
            objectId: boxId,
            textRange: { type: 'ALL' },
            bulletPreset: 'BULLET_DISC_CIRCLE_SQUARE',
          },
        });
      }
    };

    if (slide.layout === 'title') {
      addTextBox(
        `${slideId}_kicker`,
        56,
        96,
        608,
        28,
        deck.sourceName ? deck.sourceName.replace(/\.[^.]+$/, '') : 'Lesson Presentation',
        13,
        false,
        accentRgb
      );
      addTextBox(
        `${slideId}_title`,
        56,
        130,
        608,
        110,
        slide.heading || title,
        36,
        true,
        headingRgb
      );
      if (slide.subheading || deck.subtitle) {
        addTextBox(
          `${slideId}_sub`,
          56,
          246,
          560,
          70,
          slide.subheading || deck.subtitle,
          17,
          false,
          bodyRgb
        );
      }
    } else if (slide.layout === 'section') {
      addTextBox(
        `${slideId}_sec_num`,
        56,
        125,
        200,
        26,
        `Section ${String(idx).padStart(2, '0')}`,
        14,
        false,
        accentRgb
      );
      addTextBox(
        `${slideId}_sec_title`,
        56,
        158,
        608,
        95,
        slide.heading,
        32,
        true,
        headingRgb
      );
      if (slide.subheading) {
        addTextBox(
          `${slideId}_sec_sub`,
          56,
          258,
          560,
          60,
          slide.subheading,
          16,
          false,
          bodyRgb
        );
      }
    } else if (slide.layout === 'two_column') {
      addTextBox(
        `${slideId}_hdr`,
        48,
        34,
        624,
        52,
        slide.heading,
        25,
        true,
        headingRgb
      );
      if (slide.subheading) {
        addTextBox(
          `${slideId}_left_hdr`,
          48,
          96,
          292,
          28,
          slide.subheading,
          15,
          true,
          accentRgb
        );
      }
      if (slide.bullets.length > 0) {
        addTextBox(
          `${slideId}_left_body`,
          48,
          128,
          292,
          235,
          slide.bullets.join('\n'),
          14,
          false,
          bodyRgb,
          true
        );
      }
      if (slide.rightColumnTitle) {
        addTextBox(
          `${slideId}_right_hdr`,
          376,
          96,
          296,
          28,
          slide.rightColumnTitle,
          15,
          true,
          accentRgb
        );
      }
      if (slide.rightColumnBullets && slide.rightColumnBullets.length > 0) {
        addTextBox(
          `${slideId}_right_body`,
          376,
          128,
          296,
          235,
          slide.rightColumnBullets.join('\n'),
          14,
          false,
          bodyRgb,
          true
        );
      }
    } else {
      // bullets, question, or summary
      const labelPrefix =
        slide.layout === 'question'
          ? 'Check for Understanding'
          : slide.layout === 'summary'
          ? 'Key Takeaways'
          : slide.subheading;

      if (labelPrefix) {
        addTextBox(
          `${slideId}_eyebrow`,
          48,
          28,
          624,
          24,
          labelPrefix,
          12,
          true,
          accentRgb
        );
      }
      addTextBox(
        `${slideId}_hdr`,
        48,
        labelPrefix ? 52 : 34,
        624,
        54,
        slide.heading,
        25,
        true,
        headingRgb
      );
      if (slide.bullets.length > 0) {
        addTextBox(
          `${slideId}_body`,
          48,
          118,
          624,
          245,
          slide.bullets.join('\n'),
          16,
          false,
          bodyRgb,
          true
        );
      }
    }
  });

  // Remove the initial blank slide created by Slides API
  if (defaultSlideId && deck.slides.length > 0) {
    requests.push({
      deleteObject: { objectId: defaultSlideId },
    });
  }

  onProgress?.(`Building ${deck.slides.length} themed slides...`);

  await googleFetchJson(
    `https://slides.googleapis.com/v1/presentations/${safeId}:batchUpdate`,
    token,
    {
      method: 'POST',
      body: JSON.stringify({ requests }),
    }
  );

  // Step 3: Populate official Speaker Notes on each slide
  const hasNotes = deck.slides.some((s) => s.speakerNotes.trim().length > 0);
  if (hasNotes) {
    onProgress?.('Adding teacher speaker notes...');
    const refreshed = await googleFetchJson<{
      slides?: Array<{
        objectId: string;
        slideProperties?: {
          notesPage?: {
            notesProperties?: { speakerNotesObjectId?: string };
          };
        };
      }>;
    }>(
      `https://slides.googleapis.com/v1/presentations/${safeId}?fields=slides(objectId,slideProperties/notesPage/notesProperties/speakerNotesObjectId)`,
      token
    );

    const notesRequests: Record<string, unknown>[] = [];
    const slideMap = new Map(
      (refreshed.slides || []).map((s) => [
        s.objectId,
        s.slideProperties?.notesPage?.notesProperties?.speakerNotesObjectId,
      ])
    );

    deck.slides.forEach((slide, idx) => {
      const notesText = slide.speakerNotes.trim();
      const notesObjId = slideMap.get(slideObjectIds[idx]);
      if (notesText && notesObjId) {
        notesRequests.push({
          insertText: {
            objectId: notesObjId,
            insertionIndex: 0,
            text: notesText,
          },
        });
      }
    });

    if (notesRequests.length > 0) {
      await googleFetchJson(
        `https://slides.googleapis.com/v1/presentations/${safeId}:batchUpdate`,
        token,
        {
          method: 'POST',
          body: JSON.stringify({ requests: notesRequests }),
        }
      );
    }
  }

  return {
    presentationId,
    editUrl: `https://docs.google.com/presentation/d/${safeId}/edit`,
    slideCount: deck.slides.length,
  };
}

// ============================================================================
// GOOGLE DRIVE (STRICTLY NON-DESTRUCTIVE ORGANIZER + FULL LOOSE FILE SWEEP)
// Zero DELETE requests and zero trashed=true mutations exist in this module.
// ============================================================================

export async function listDriveFolders(token: string): Promise<DriveFolderItem[]> {
  const allFolders: DriveFolderItem[] = [];
  let pageToken: string | undefined;

  do {
    const params = new URLSearchParams({
      q: "mimeType = 'application/vnd.google-apps.folder' and trashed = false",
      fields: 'nextPageToken,files(id,name,modifiedTime)',
      orderBy: 'modifiedTime desc',
      pageSize: '100',
    });
    if (pageToken) params.set('pageToken', pageToken);

    const data = await googleFetchJson<{
      nextPageToken?: string;
      files?: DriveFolderItem[];
    }>(`https://www.googleapis.com/drive/v3/files?${params.toString()}`, token);

    if (data.files) allFolders.push(...data.files);
    pageToken = data.nextPageToken;
  } while (pageToken && allFolders.length < 300);

  return allFolders;
}

export async function listTopLevelDriveFolders(
  token: string
): Promise<DriveFolderItem[]> {
  const params = new URLSearchParams({
    q: "'root' in parents and mimeType = 'application/vnd.google-apps.folder' and trashed = false",
    fields: 'files(id,name,modifiedTime)',
    orderBy: 'name',
    pageSize: '100',
  });

  const data = await googleFetchJson<{ files?: DriveFolderItem[] }>(
    `https://www.googleapis.com/drive/v3/files?${params.toString()}`,
    token
  );
  return data.files || [];
}

/**
 * Paginates ALL loose files in the chosen folder (default: My Drive root)
 * without stopping at the first 100 files.
 */
export async function listFilesInFolder(
  token: string,
  folderId: string,
  folderName: string,
  onScanProgress?: (foundSoFar: number) => void
): Promise<DriveFileItem[]> {
  const safeParent = folderId.replace(/'/g, "\\'");
  const allFiles: DriveFileItem[] = [];
  let pageToken: string | undefined;

  do {
    const params = new URLSearchParams({
      q: `'${safeParent}' in parents and mimeType != 'application/vnd.google-apps.folder' and trashed = false`,
      fields:
        'nextPageToken,files(id,name,mimeType,parents,modifiedTime,webViewLink,capabilities(canMoveItemWithinDrive))',
      orderBy: 'modifiedTime desc',
      pageSize: '100',
      supportsAllDrives: 'true',
      includeItemsFromAllDrives: 'true',
    });
    if (pageToken) params.set('pageToken', pageToken);

    const data = await googleFetchJson<{
      nextPageToken?: string;
      files?: Array<{
        id: string;
        name: string;
        mimeType: string;
        parents?: string[];
        modifiedTime?: string;
        webViewLink?: string;
        capabilities?: { canMoveItemWithinDrive?: boolean };
      }>;
    }>(`https://www.googleapis.com/drive/v3/files?${params.toString()}`, token);

    if (data.files) {
      for (const f of data.files) {
        allFiles.push({
          id: f.id,
          name: f.name,
          mimeType: f.mimeType,
          parents: f.parents || [folderId],
          currentFolderName: folderName,
          modifiedTime: f.modifiedTime,
          webViewLink: f.webViewLink,
          canMove: f.capabilities?.canMoveItemWithinDrive !== false,
        });
      }
      onScanProgress?.(allFiles.length);
    }

    pageToken = data.nextPageToken;
  } while (pageToken && allFiles.length < 1000);

  return allFiles;
}

async function findOrCreateFolder(
  token: string,
  name: string,
  parentId: string
): Promise<string> {
  const safeName = name.replace(/'/g, "\\'");
  const safeParent = parentId.replace(/'/g, "\\'");
  const params = new URLSearchParams({
    q: `name = '${safeName}' and '${safeParent}' in parents and mimeType = 'application/vnd.google-apps.folder' and trashed = false`,
    fields: 'files(id,name)',
    pageSize: '1',
  });

  const existing = await googleFetchJson<{ files?: Array<{ id: string }> }>(
    `https://www.googleapis.com/drive/v3/files?${params.toString()}`,
    token
  );

  if (existing.files && existing.files.length > 0) {
    return existing.files[0].id;
  }

  const created = await googleFetchJson<{ id: string }>(
    'https://www.googleapis.com/drive/v3/files?fields=id',
    token,
    {
      method: 'POST',
      body: JSON.stringify({
        name,
        mimeType: 'application/vnd.google-apps.folder',
        parents: [parentId],
      }),
    }
  );
  return created.id;
}

export async function executeDriveMovePlan(
  token: string,
  rootFolderName: string,
  baseParentId: string,
  strategyLabel: string,
  selectedMoves: DriveMovePlanItem[],
  onProgress?: (done: number, total: number, currentFile: string) => void
): Promise<{
  undoRun: DriveUndoRun;
  failedItems: Array<{ fileName: string; error: string }>;
}> {
  const folderCache = new Map<string, string>();
  const completedMoves: DriveMoveRecord[] = [];
  const failedItems: Array<{ fileName: string; error: string }> = [];

  async function resolveFolderPath(pathString: string): Promise<string> {
    const segments = pathString
      .split('/')
      .map((s) => s.trim())
      .filter(Boolean);
    let currentParent = baseParentId;
    let builtKey = baseParentId;

    for (const seg of segments) {
      builtKey = `${builtKey}/${seg}`;
      const cached = folderCache.get(builtKey);
      if (cached) {
        currentParent = cached;
      } else {
        const folderId = await findOrCreateFolder(token, seg, currentParent);
        folderCache.set(builtKey, folderId);
        currentParent = folderId;
      }
    }
    return currentParent;
  }

  for (let i = 0; i < selectedMoves.length; i++) {
    const item = selectedMoves[i];
    onProgress?.(i, selectedMoves.length, item.fileName);

    try {
      const targetParentId = await resolveFolderPath(item.targetFolderPath);
      const safeFileId = encodeURIComponent(item.fileId.trim());
      const removeParents = item.currentParentIds
        .filter((p) => p !== targetParentId)
        .join(',');

      const query = new URLSearchParams({
        addParents: targetParentId,
        fields: 'id,parents',
      });
      if (removeParents) {
        query.set('removeParents', removeParents);
      }

      // Strictly non-destructive parent reassignment — never deletes or trashes.
      await googleFetchJson(
        `https://www.googleapis.com/drive/v3/files/${safeFileId}?${query.toString()}`,
        token,
        {
          method: 'PATCH',
          body: JSON.stringify({}),
        }
      );

      completedMoves.push({
        fileId: item.fileId,
        fileName: item.fileName,
        fromParentIds: item.currentParentIds,
        fromFolderName: item.currentFolderName,
        toParentId: targetParentId,
        toFolderPath: item.targetFolderPath,
      });
    } catch (err) {
      failedItems.push({
        fileName: item.fileName,
        error: err instanceof Error ? err.message : 'Move failed',
      });
    }
  }

  onProgress?.(selectedMoves.length, selectedMoves.length, 'Complete');

  const undoRun: DriveUndoRun = {
    runId: `run_${Date.now()}`,
    createdAt: new Date().toISOString(),
    strategyLabel,
    rootFolderName,
    status: 'applied',
    moves: completedMoves,
  };

  return { undoRun, failedItems };
}

export async function undoDriveRun(
  token: string,
  run: DriveUndoRun,
  onProgress?: (done: number, total: number, currentFile: string) => void
): Promise<{
  restoredCount: number;
  failedItems: Array<{ fileName: string; error: string }>;
}> {
  let restoredCount = 0;
  const failedItems: Array<{ fileName: string; error: string }> = [];

  for (let i = 0; i < run.moves.length; i++) {
    const move = run.moves[i];
    onProgress?.(i, run.moves.length, move.fileName);

    try {
      const safeFileId = encodeURIComponent(move.fileId.trim());
      const addParents = move.fromParentIds.join(',') || 'root';
      const query = new URLSearchParams({
        addParents,
        removeParents: move.toParentId,
        fields: 'id,parents',
      });

      await googleFetchJson(
        `https://www.googleapis.com/drive/v3/files/${safeFileId}?${query.toString()}`,
        token,
        {
          method: 'PATCH',
          body: JSON.stringify({}),
        }
      );
      restoredCount += 1;
    } catch (err) {
      failedItems.push({
        fileName: move.fileName,
        error: err instanceof Error ? err.message : 'Restore failed',
      });
    }
  }

  onProgress?.(run.moves.length, run.moves.length, 'Restored');
  return { restoredCount, failedItems };
}

// ============================================================================
// GOOGLE CLASSROOM (DRAFT COURSES, TOPICS & NON-GRADED MATERIALS ONLY)
// Zero student roster, enrollment, email, or submission API calls.
// ============================================================================

export async function listTeacherCourses(
  token: string
): Promise<TeacherCourseSummary[]> {
  const params = new URLSearchParams({
    teacherId: 'me',
    pageSize: '20',
  });
  const data = await googleFetchJson<{ courses?: TeacherCourseSummary[] }>(
    `https://classroom.googleapis.com/v1/courses?${params.toString()}`,
    token
  );
  return data.courses || [];
}

export async function createGoogleClassroom(
  token: string,
  blueprint: ClassroomBlueprint,
  onProgress?: (stepLabel: string) => void
): Promise<{
  courseId: string;
  alternateLink: string;
  topicsCreated: number;
  materialsCreated: number;
}> {
  onProgress?.('Creating draft Google Classroom course...');

  const course = await googleFetchJson<{
    id: string;
    alternateLink?: string;
  }>('https://classroom.googleapis.com/v1/courses', token, {
    method: 'POST',
    body: JSON.stringify({
      name: blueprint.name.trim() || 'New Course',
      section: blueprint.section.trim() || undefined,
      descriptionHeading: blueprint.descriptionHeading.trim() || undefined,
      description: blueprint.description.trim() || undefined,
      room: blueprint.room.trim() || undefined,
      ownerId: 'me',
      courseState: 'PROVISIONED',
    }),
  });

  const safeCourseId = encodeURIComponent(course.id.trim());
  let topicsCreated = 0;
  let materialsCreated = 0;

  for (const topic of blueprint.topics) {
    if (!topic.name.trim()) continue;
    onProgress?.(`Adding topic: ${topic.name}...`);

    const createdTopic = await googleFetchJson<{ topicId: string }>(
      `https://classroom.googleapis.com/v1/courses/${safeCourseId}/topics`,
      token,
      {
        method: 'POST',
        body: JSON.stringify({ name: topic.name.trim() }),
      }
    );
    topicsCreated += 1;

    for (const mat of topic.materials) {
      if (!mat.title.trim()) continue;
      onProgress?.(`Adding material: ${mat.title}...`);

      const payload: Record<string, unknown> = {
        title: mat.title.trim(),
        description: mat.description.trim() || undefined,
        topicId: createdTopic.topicId,
        state: 'DRAFT',
      };

      const url = mat.linkUrl.trim();
      if (url && /^https?:\/\//i.test(url)) {
        payload.materials = [
          {
            link: {
              url,
              title: mat.title.trim(),
            },
          },
        ];
      }

      await googleFetchJson(
        `https://classroom.googleapis.com/v1/courses/${safeCourseId}/courseWorkMaterials`,
        token,
        {
          method: 'POST',
          body: JSON.stringify(payload),
        }
      );
      materialsCreated += 1;
    }
  }

  return {
    courseId: course.id,
    alternateLink: course.alternateLink || 'https://classroom.google.com',
    topicsCreated,
    materialsCreated,
  };
}
