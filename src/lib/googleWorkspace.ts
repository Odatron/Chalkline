import {
  extractDocxTextInBrowser,
  extractPdfTextInBrowser,
  extractPptxTextInBrowser,
} from './quizParser';
import type {
  DriveFileItem,
  DriveFolderItem,
  DriveMovePlanItem,
  DriveMoveRecord,
  DriveUndoRun,
  QuizDraft,
} from '../types';

export function isSafeHttpUrl(url: string | undefined | null): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function escapeDriveQueryLiteral(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
}

async function googleFetchJson<T>(
  url: string,
  token: string,
  options: RequestInit = {}
): Promise<T> {
  const customHeaders = (options.headers || {}) as Record<string, string>;
  const hasContentType = Boolean(
    customHeaders['Content-Type'] || customHeaders['content-type']
  );

  const res = await fetch(url, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(options.body && !hasContentType ? { 'Content-Type': 'application/json' } : {}),
      ...customHeaders,
    },
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401) {
      throw new Error(
        'Your Google session expired. Click "Sign in with Google" in the top bar to reconnect.'
      );
    }
    const apiMsg =
      (data as { error?: { message?: string } })?.error?.message ||
      `Google API request failed (${res.status})`;
    throw new Error(apiMsg);
  }
  return data as T;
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
  onProgress?.('Creating Google Form...');
  const created = await googleFetchJson<{
    formId: string;
    responderUri?: string;
  }>('https://forms.googleapis.com/v1/forms', token, {
    method: 'POST',
    body: JSON.stringify({
      info: {
        title: quiz.title || 'Teacher Quiz',
        documentTitle: quiz.title || 'Teacher Quiz',
      },
    }),
  });

  const formId = created.formId;
  const setupRequests: Array<Record<string, unknown>> = [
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

  if (quiz.description?.trim()) {
    setupRequests.push({
      updateFormInfo: {
        info: {
          description: quiz.description.trim(),
        },
        updateMask: 'description',
      },
    });
  }

  const questionRequests: Array<Record<string, unknown>> = [];

  const cleanSingleLine = (val: string) =>
    (val ?? '')
      .replace(/[\r\n\t]+/g, ' ')
      .replace(/[\u0000-\u001F\u007F]/g, '')
      .replace(/\s{2,}/g, ' ')
      .trim();

  quiz.questions.forEach((q, idx) => {
    const isChoice = q.type === 'multiple_choice' || q.type === 'checkbox';
    const seenOpts = new Set<string>();
    const uniqueOptions: string[] = [];
    if (isChoice) {
      for (const rawOpt of q.options) {
        const cleaned = cleanSingleLine(rawOpt);
        if (!cleaned) continue;
        const key = cleaned.toLowerCase();
        if (seenOpts.has(key)) continue;
        seenOpts.add(key);
        uniqueOptions.push(cleaned);
      }
    }
    const safeOptions =
      isChoice && uniqueOptions.length < 2
        ? ['Option A', 'Option B']
        : uniqueOptions;

    const normalizedAnswerSet = new Set(
      q.correctAnswers.map((a) => cleanSingleLine(a).toLowerCase()).filter(Boolean)
    );

    let validCorrect = isChoice
      ? safeOptions.filter((opt) => normalizedAnswerSet.has(opt.toLowerCase()))
      : q.type === 'short_answer'
      ? q.correctAnswers.map((a) => cleanSingleLine(a)).filter(Boolean)
      : [];

    if (q.type === 'multiple_choice' && validCorrect.length > 1) {
      validCorrect = [validCorrect[0]];
    }

    const questionObj: Record<string, unknown> = {
      required: q.required,
    };

    if (isChoice) {
      questionObj.choiceQuestion = {
        type: q.type === 'checkbox' ? 'CHECKBOX' : 'RADIO',
        options: safeOptions.map((value) => ({ value })),
        shuffle: quiz.shuffleQuestions,
      };
    } else {
      questionObj.textQuestion = {
        paragraph: q.type === 'paragraph',
      };
    }

    const grading: Record<string, unknown> = {
      pointValue: Math.max(0, Math.round(Number(q.points) || 0)),
    };

    if (validCorrect.length > 0) {
      grading.correctAnswers = {
        answers: validCorrect.map((value) => ({ value })),
      };
    }

    if (q.type === 'paragraph' && q.feedbackCorrect?.trim()) {
      grading.generalFeedback = { text: q.feedbackCorrect.trim() };
    } else if (validCorrect.length > 0 || q.type === 'short_answer') {
      if (q.feedbackCorrect?.trim()) {
        grading.whenRight = { text: q.feedbackCorrect.trim() };
      }
      if (q.feedbackIncorrect?.trim()) {
        grading.whenWrong = { text: q.feedbackIncorrect.trim() };
      }
    }

    questionObj.grading = grading;

    questionRequests.push({
      createItem: {
        item: {
          title: cleanSingleLine(q.prompt) || `Question ${idx + 1}`,
          questionItem: {
            question: questionObj,
          },
        },
        location: { index: idx },
      },
    });
  });

  // Chunk batchUpdate calls (25 items per chunk) so large 100-question quizzes sync reliably
  const CHUNK_SIZE = 25;
  const totalChunks = Math.max(1, Math.ceil(questionRequests.length / CHUNK_SIZE));

  for (let chunkIdx = 0; chunkIdx < totalChunks; chunkIdx++) {
    const slice = questionRequests.slice(
      chunkIdx * CHUNK_SIZE,
      (chunkIdx + 1) * CHUNK_SIZE
    );
    const batchRequests = chunkIdx === 0 ? [...setupRequests, ...slice] : slice;
    if (batchRequests.length === 0) continue;

    onProgress?.(
      totalChunks > 1
        ? `Adding questions to Google Form (batch ${chunkIdx + 1} of ${totalChunks})...`
        : `Adding ${quiz.questions.length} graded questions to Google Form...`
    );

    await googleFetchJson(
      `https://forms.googleapis.com/v1/forms/${encodeURIComponent(formId)}:batchUpdate`,
      token,
      {
        method: 'POST',
        body: JSON.stringify({ requests: batchRequests }),
      }
    );
  }

  const fallbackResponder = `https://docs.google.com/forms/d/${encodeURIComponent(formId)}/viewform`;
  const safeResponder =
    created.responderUri && isSafeHttpUrl(created.responderUri)
      ? created.responderUri
      : fallbackResponder;

  return {
    formId,
    editUrl: `https://docs.google.com/forms/d/${encodeURIComponent(formId)}/edit`,
    responderUri: safeResponder,
  };
}

// ============================================================================
// GOOGLE DRIVE (READ WORKSHEETS & NON-DESTRUCTIVE ORGANIZATION + UNDO)
// ============================================================================

export async function listDriveFolders(token: string): Promise<DriveFolderItem[]> {
  const q = encodeURIComponent(
    "mimeType = 'application/vnd.google-apps.folder' and trashed = false and 'root' in parents"
  );
  const fields = encodeURIComponent('files(id, name)');
  const data = await googleFetchJson<{
    files?: Array<{ id: string; name: string }>;
  }>(
    `https://www.googleapis.com/drive/v3/files?q=${q}&fields=${fields}&pageSize=100&orderBy=name`,
    token
  );
  return (data.files || []).map((f) => ({ id: f.id, name: f.name }));
}

export async function listDriveFilesInFolder(
  token: string,
  folderId: string = 'root',
  folderLabel: string = 'My Drive'
): Promise<DriveFileItem[]> {
  const escapedId = escapeDriveQueryLiteral(folderId);
  const q = encodeURIComponent(
    `'${escapedId}' in parents and mimeType != 'application/vnd.google-apps.folder' and trashed = false`
  );
  const fields = encodeURIComponent(
    'nextPageToken, files(id, name, mimeType, parents, modifiedTime, webViewLink, capabilities(canMoveItemWithinDrive))'
  );

  const collected: DriveFileItem[] = [];
  let pageToken: string | undefined;

  for (let page = 0; page < 5; page++) {
    const url =
      `https://www.googleapis.com/drive/v3/files?q=${q}&fields=${fields}&pageSize=100&orderBy=modifiedTime desc` +
      (pageToken ? `&pageToken=${encodeURIComponent(pageToken)}` : '');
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
    }>(url, token);

    for (const f of data.files || []) {
      collected.push({
        id: f.id,
        name: f.name,
        mimeType: f.mimeType,
        parents: f.parents || [folderId],
        currentFolderName: folderLabel,
        modifiedTime: f.modifiedTime,
        webViewLink: f.webViewLink,
        canMove: f.capabilities?.canMoveItemWithinDrive !== false,
      });
    }

    if (!data.nextPageToken || collected.length >= 500) break;
    pageToken = data.nextPageToken;
  }

  return collected;
}

export async function listGoogleDocsForImport(
  token: string,
  searchQuery = ''
): Promise<Array<{ id: string; name: string; mimeType: string; modifiedTime?: string }>> {
  const cleanSearch = escapeDriveQueryLiteral(searchQuery.trim());
  const baseQuery =
    "(mimeType = 'application/vnd.google-apps.document' or mimeType = 'application/vnd.google-apps.presentation' or mimeType = 'application/pdf' or mimeType = 'application/vnd.openxmlformats-officedocument.presentationml.presentation' or mimeType = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' or mimeType = 'text/plain' or mimeType = 'text/csv') and trashed = false";
  const fullQuery = cleanSearch
    ? `${baseQuery} and name contains '${cleanSearch}'`
    : baseQuery;
  const fields = encodeURIComponent('files(id, name, mimeType, modifiedTime)');
  const data = await googleFetchJson<{
    files?: Array<{ id: string; name: string; mimeType: string; modifiedTime?: string }>;
  }>(
    `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(fullQuery)}&fields=${fields}&pageSize=30&orderBy=modifiedTime desc`,
    token
  );
  return data.files || [];
}

export async function readDriveDocAsText(
  token: string,
  fileId: string,
  mimeType: string
): Promise<string> {
  const isGoogleNativeTextExport =
    mimeType === 'application/vnd.google-apps.document' ||
    mimeType === 'application/vnd.google-apps.presentation';

  const url = isGoogleNativeTextExport
    ? `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}/export?mimeType=text%2Fplain`
    : `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?alt=media`;

  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (res.status === 401) {
    throw new Error('Your Google session expired. Sign in again to import from Drive.');
  }
  if (!res.ok) {
    throw new Error(`Could not read Google Drive file (${res.status}).`);
  }

  if (mimeType === 'application/pdf') {
    const ab = await res.arrayBuffer();
    const { text } = await extractPdfTextInBrowser(ab);
    return text;
  }

  if (
    mimeType ===
    'application/vnd.openxmlformats-officedocument.presentationml.presentation'
  ) {
    const ab = await res.arrayBuffer();
    const { text } = await extractPptxTextInBrowser(ab);
    return text;
  }

  if (
    mimeType ===
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ) {
    const ab = await res.arrayBuffer();
    return extractDocxTextInBrowser(ab);
  }

  return (await res.text()).trim();
}

async function getOrCreateFolder(
  token: string,
  name: string,
  parentId: string,
  cache: Map<string, string>
): Promise<string> {
  const cacheKey = `${parentId}::${name.toLowerCase()}`;
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  const escapedName = escapeDriveQueryLiteral(name);
  const escapedParent = escapeDriveQueryLiteral(parentId);
  const q = encodeURIComponent(
    `name = '${escapedName}' and mimeType = 'application/vnd.google-apps.folder' and '${escapedParent}' in parents and trashed = false`
  );
  const search = await googleFetchJson<{ files?: Array<{ id: string }> }>(
    `https://www.googleapis.com/drive/v3/files?q=${q}&fields=files(id)&pageSize=1`,
    token
  );

  if (search.files && search.files.length > 0) {
    cache.set(cacheKey, search.files[0].id);
    return search.files[0].id;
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
  cache.set(cacheKey, created.id);
  return created.id;
}

async function ensureFolderPath(
  token: string,
  pathString: string,
  cache: Map<string, string>
): Promise<string> {
  const segments = pathString
    .split('/')
    .map((s) => s.trim())
    .filter(Boolean);
  let parentId = 'root';
  for (const segment of segments) {
    parentId = await getOrCreateFolder(token, segment, parentId, cache);
  }
  return parentId;
}

/**
 * Strictly non-destructive organization: moves files via addParents/removeParents.
 * NEVER calls DELETE or sets trashed=true.
 */
export async function executeDriveMovePlan(
  token: string,
  moves: DriveMovePlanItem[],
  strategyLabel: string,
  onProgress?: (completed: number, total: number, currentFile: string) => void
): Promise<{ run: DriveUndoRun; skippedCount: number }> {
  const selected = moves.filter((m) => m.selected);
  const folderCache = new Map<string, string>();
  const appliedRecords: DriveMoveRecord[] = [];
  let skippedCount = 0;

  for (let i = 0; i < selected.length; i++) {
    const item = selected[i];
    onProgress?.(i, selected.length, item.fileName);

    try {
      const targetFolderId = await ensureFolderPath(token, item.targetFolderPath, folderCache);
      if (item.currentParentIds.includes(targetFolderId)) {
        continue;
      }

      const removeParents = item.currentParentIds.filter(Boolean).join(',');
      const params = new URLSearchParams({
        addParents: targetFolderId,
        fields: 'id, parents',
      });
      if (removeParents) {
        params.set('removeParents', removeParents);
      }

      await googleFetchJson(
        `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(item.fileId)}?${params.toString()}`,
        token,
        { method: 'PATCH', body: JSON.stringify({}) }
      );

      appliedRecords.push({
        fileId: item.fileId,
        fileName: item.fileName,
        previousParentIds: [...item.currentParentIds],
        newParentId: targetFolderId,
        targetFolderPath: item.targetFolderPath,
      });
    } catch (err) {
      // Stop immediately on expired session, but preserve any already-moved files in the Undo Log
      const msg = err instanceof Error ? err.message : '';
      if (msg.includes('session expired')) {
        if (appliedRecords.length === 0) throw err;
        skippedCount += selected.length - i;
        break;
      }
      skippedCount += 1;
    }
  }

  onProgress?.(selected.length, selected.length, 'Complete');

  return {
    run: {
      runId: `run_${Date.now()}`,
      timestamp: new Date().toISOString(),
      strategyLabel,
      movedCount: appliedRecords.length,
      status: 'applied',
      moves: appliedRecords,
    },
    skippedCount,
  };
}

export async function revertDriveUndoRun(
  token: string,
  run: DriveUndoRun,
  onProgress?: (completed: number, total: number, currentFile: string) => void
): Promise<number> {
  let restored = 0;
  for (let i = 0; i < run.moves.length; i++) {
    const rec = run.moves[i];
    onProgress?.(i, run.moves.length, rec.fileName);

    const restoreParents =
      rec.previousParentIds.length > 0 ? rec.previousParentIds.join(',') : 'root';
    const params = new URLSearchParams({
      addParents: restoreParents,
      removeParents: rec.newParentId,
      fields: 'id, parents',
    });

    await googleFetchJson(
      `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(rec.fileId)}?${params.toString()}`,
      token,
      { method: 'PATCH', body: JSON.stringify({}) }
    );
    restored += 1;
  }
  onProgress?.(run.moves.length, run.moves.length, 'Restored');
  return restored;
}
