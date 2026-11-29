import React, { useRef, useState } from 'react';
import { Upload, FileText, Loader2, AlertCircle } from 'lucide-react';
import type { ParsedDocument } from '../types';

interface FileDropzoneProps {
  onDocumentParsed: (doc: ParsedDocument) => void;
  title?: string;
  subtitle?: string;
  compact?: boolean;
}

export const FileDropzone: React.FC<FileDropzoneProps> = ({
  onDocumentParsed,
  title = 'Upload any file for AI to interpret',
  subtitle = 'PDFs, photos, whiteboard scans, Word, PowerPoint, Excel, voice memos, videos, notes, or text',
  compact = false,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const lastFileRef = useRef<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const [parsingFileName, setParsingFileName] = useState('');
  const [error, setError] = useState<string | null>(null);

  const processFile = async (file: File) => {
    lastFileRef.current = file;
    setError(null);
    setIsParsing(true);
    setParsingFileName(file.name);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/documents/parse', {
        method: 'POST',
        body: formData,
      });

      const rawText = await res.text();
      let data: Record<string, unknown> = {};
      try {
        data = JSON.parse(rawText);
      } catch {
        throw new Error(
          res.ok
            ? 'Received an unexpected response while reading the file.'
            : `Upload failed (${res.status}). Make sure the file is under 20 MB and try again.`
        );
      }

      if (!res.ok) {
        throw new Error(
          String(data.error || 'Could not extract content from this file.')
        );
      }

      onDocumentParsed(data as unknown as ParsedDocument);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to read file. Try a PDF, DOCX, TXT, Markdown, CSV, RTF, or worksheet image.'
      );
    } finally {
      setIsParsing(false);
      setParsingFileName('');
      if (inputRef.current) {
        inputRef.current.value = '';
      }
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const dropped = e.dataTransfer.files?.[0];
    if (dropped) {
      void processFile(dropped);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) {
      void processFile(selected);
    }
  };

  return (
    <div className="space-y-3">
      <div
        onDragEnter={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragOver={(e) => {
          e.preventDefault();
          if (!isDragging) setIsDragging(true);
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          if (e.currentTarget === e.target) {
            setIsDragging(false);
          }
        }}
        onDrop={handleDrop}
        onClick={() => !isParsing && inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if ((e.key === 'Enter' || e.key === ' ') && !isParsing) {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        aria-label="Upload teaching document"
        className={`group relative cursor-pointer rounded-xl border border-dashed transition-colors ${
          compact ? 'px-5 py-6' : 'px-8 py-10'
        } ${
          isDragging
            ? 'border-[#2D6A54] bg-[#EBF3EF]'
            : 'border-[#CFC6B6] bg-white hover:border-[#2D6A54] hover:bg-[#FAF8F4]'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          onChange={handleFileSelect}
          className="hidden"
        />

        <div className="flex flex-col items-center text-center">
          <div
            className={`flex h-11 w-11 items-center justify-center rounded-lg border transition-colors ${
              isDragging
                ? 'border-[#2D6A54] bg-[#2D6A54] text-white'
                : 'border-[#E4DDD0] bg-[#FAF8F4] text-[#2D6A54] group-hover:border-[#2D6A54]'
            }`}
          >
            {isParsing ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <Upload className="h-5 w-5" />
            )}
          </div>

          <h3 className="mt-4 text-base font-semibold text-[#1C242B]">
            {isParsing ? `Interpreting ${parsingFileName}...` : title}
          </h3>

          <p className="mt-1 max-w-md text-sm text-[#5A6570]">
            {isParsing
              ? 'AI is reading your file in memory and preparing a draft for you to review and approve.'
              : subtitle}
          </p>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-xs text-[#5A6570]">
            <span>Any file type</span>
            <span aria-hidden="true">·</span>
            <span>PDF &amp; Images</span>
            <span aria-hidden="true">·</span>
            <span>Word, PowerPoint &amp; Excel</span>
            <span aria-hidden="true">·</span>
            <span>Audio &amp; Video</span>
            <span aria-hidden="true">·</span>
            <span>Notes, CSV &amp; HTML</span>
          </div>

          {!isParsing && (
            <span className="mt-4 inline-flex h-9 items-center gap-2 rounded-lg border border-[#D7CFC1] bg-[#FAF8F4] px-4 text-xs font-semibold text-[#1C242B] transition-colors group-hover:border-[#2D6A54] group-hover:bg-white">
              <FileText className="h-3.5 w-3.5 text-[#2D6A54]" />
              <span>Choose any file or drag &amp; drop</span>
            </span>
          )}
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#EBCBCB] bg-[#FDF5F5] px-4 py-3 text-sm text-[#992626]"
        >
          <span className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </span>
          {lastFileRef.current && !isParsing && (
            <button
              type="button"
              onClick={() => {
                if (lastFileRef.current) void processFile(lastFileRef.current);
              }}
              className="rounded-md border border-[#EBCBCB] bg-white px-3 py-1 text-xs font-semibold text-[#992626] transition-colors hover:bg-[#FDF5F5] whitespace-nowrap shrink-0"
            >
              Retry File
            </button>
          )}
        </div>
      )}
    </div>
  );
};
