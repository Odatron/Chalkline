import React, { useEffect, useState } from 'react';
import {
  FolderOpen,
  FileText,
  RefreshCw,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import {
  importDriveFileContent,
  listDriveSourceFiles,
  type DriveSourceFilter,
} from '../lib/googleWorkspace';
import type { DriveSourceFile } from '../types';

interface DriveFilePickerProps {
  accessToken: string | null;
  onRequestSignIn: () => void;
  actionLabel?: string;
  emptyHint?: string;
  onFileImported: (result: {
    file: DriveSourceFile;
    title: string;
    text: string;
    summary?: string;
    detectedQuestionsCount?: number;
  }) => void;
}

function friendlyDriveType(mime: string, name = ''): string {
  const m = mime.toLowerCase();
  const lower = name.toLowerCase();
  if (m === 'application/vnd.google-apps.document') return 'Google Doc';
  if (m === 'application/vnd.google-apps.presentation') return 'Google Slides';
  if (m === 'application/vnd.google-apps.spreadsheet') return 'Google Sheet';
  if (m === 'application/vnd.google-apps.drawing') return 'Google Drawing';
  if (m.includes('pdf') || lower.endsWith('.pdf')) return 'PDF';
  if (m.includes('wordprocessingml') || lower.endsWith('.docx') || lower.endsWith('.doc'))
    return 'Word Doc';
  if (m.includes('presentationml') || lower.endsWith('.pptx')) return 'PowerPoint';
  if (m.includes('spreadsheetml') || lower.endsWith('.xlsx') || lower.endsWith('.csv'))
    return 'Spreadsheet';
  if (m.startsWith('image/')) return 'Image';
  if (m.startsWith('audio/')) return 'Audio';
  if (m.startsWith('video/')) return 'Video';
  return 'File';
}

export const DriveFilePicker: React.FC<DriveFilePickerProps> = ({
  accessToken,
  onRequestSignIn,
  actionLabel = 'Grab & Draft',
  emptyHint = 'No matching files found in Google Drive. Try clearing the search or switching format to "All Files".',
  onFileImported,
}) => {
  const [files, setFiles] = useState<DriveSourceFile[]>([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<DriveSourceFilter>('all');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [importingId, setImportingId] = useState<string | null>(null);

  const loadFiles = async (q = search, f = filter) => {
    if (!accessToken) return;
    setIsLoading(true);
    setError(null);
    try {
      const list = await listDriveSourceFiles(accessToken, q, f);
      setFiles(list);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not fetch files from Google Drive.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (accessToken) {
      void loadFiles(search, filter);
    }
  }, [accessToken, filter]);

  const handleGrab = async (file: DriveSourceFile) => {
    if (!accessToken) return;
    setImportingId(file.id);
    setError(null);
    try {
      const result = await importDriveFileContent(accessToken, file);
      if (!result.text) {
        throw new Error(`"${file.name}" appears empty or has no readable instructional content.`);
      }
      onFileImported({
        file,
        title: result.title,
        text: result.text,
        summary: result.summary,
        detectedQuestionsCount: result.detectedQuestionsCount,
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : `Failed to grab "${file.name}" from Google Drive.`
      );
    } finally {
      setImportingId(null);
    }
  };

  if (!accessToken) {
    return (
      <div className="rounded-lg border border-[#E4DDD0] bg-[#FAF8F4] p-6 text-center">
        <FolderOpen className="mx-auto h-6 w-6 text-[#2D6A54]" />
        <p className="mt-2 text-sm font-semibold text-[#1C242B]">
          Connect Google Drive to grab files directly
        </p>
        <p className="mt-1 text-xs text-[#5A6570]">
          Pull Google Docs, Slides, Sheets, PDFs, Office files, images, or notes straight
          from your Google Drive.
        </p>
        <button
          type="button"
          onClick={onRequestSignIn}
          className="mt-4 inline-flex h-9 items-center rounded-lg bg-[#2D6A54] px-4 text-xs font-semibold text-white hover:bg-[#235342]"
        >
          Sign in with Google
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-3.5">
      <div className="flex flex-wrap items-center gap-2">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') void loadFiles(search, filter);
          }}
          placeholder="Search any file in Google Drive..."
          className="h-9 min-w-[160px] flex-1 rounded-lg border border-[#D7CFC1] bg-[#FAF8F4] px-3 text-sm text-[#1C242B] placeholder:text-[#8A949E] focus:border-[#2D6A54] focus:bg-white focus:outline-none"
        />
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value as DriveSourceFilter)}
          aria-label="Filter Google Drive file type"
          className="h-9 rounded-lg border border-[#D7CFC1] bg-white px-2.5 text-xs font-semibold text-[#1C242B] focus:border-[#2D6A54] focus:outline-none"
        >
          <option value="all">All Files</option>
          <option value="docs">Google Docs</option>
          <option value="pdf_office">PDF &amp; Office</option>
          <option value="slides">Slides &amp; PPTX</option>
          <option value="sheets">Sheets &amp; CSV</option>
          <option value="media">Images &amp; Media</option>
        </select>
        <button
          type="button"
          onClick={() => void loadFiles(search, filter)}
          disabled={isLoading}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#D7CFC1] bg-white px-3 text-xs font-semibold text-[#1C242B] hover:bg-[#F2EDE4] whitespace-nowrap shrink-0"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          <span>Fetch</span>
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#EBCBCB] bg-[#FDF5F5] px-3.5 py-2.5 text-xs text-[#992626]"
        >
          <span className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => void loadFiles(search, filter)}
              className="font-semibold underline hover:text-[#7A1C1C]"
            >
              Retry
            </button>
            <button
              type="button"
              onClick={onRequestSignIn}
              className="font-semibold underline hover:text-[#7A1C1C]"
            >
              Reconnect Google
            </button>
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="space-y-2 py-2">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-11 animate-pulse rounded-lg bg-[#F2EDE4]" />
          ))}
        </div>
      ) : files.length === 0 ? (
        <p className="py-6 text-center text-xs text-[#5A6570]">{emptyHint}</p>
      ) : (
        <div className="max-h-56 divide-y divide-[#E4DDD0] overflow-y-auto rounded-lg border border-[#E4DDD0]">
          {files.map((file) => (
            <div
              key={file.id}
              className="flex items-center justify-between gap-3 px-3.5 py-2.5 hover:bg-[#FAF8F4]"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <FileText className="h-4 w-4 shrink-0 text-[#2D6A54]" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-[#1C242B]">
                    {file.name}
                  </p>
                  <p className="text-[11px] text-[#5A6570]">
                    {friendlyDriveType(file.mimeType, file.name)}
                    {file.modifiedTime
                      ? ` · Updated ${new Date(file.modifiedTime).toLocaleDateString()}`
                      : ''}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => void handleGrab(file)}
                disabled={importingId !== null}
                className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#D7CFC1] bg-white px-3 text-xs font-semibold text-[#2D6A54] hover:border-[#2D6A54] hover:bg-[#EBF3EF] disabled:opacity-50 whitespace-nowrap shrink-0"
              >
                {importingId === file.id ? (
                  <>
                    <Loader2 className="h-3 w-3 animate-spin" />
                    <span>Reading...</span>
                  </>
                ) : (
                  <span>{actionLabel}</span>
                )}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
