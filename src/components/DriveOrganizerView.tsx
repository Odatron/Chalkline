import React, { useEffect, useMemo, useState } from 'react';
import {
  FolderTree,
  RefreshCw,
  ShieldCheck,
  Code2,
  Play,
  RotateCcw,
  Search,
  Check,
  Plus,
  Loader2,
  FolderOpen,
  ArrowRight,
  AlertCircle,
} from 'lucide-react';
import {
  executeDriveMovePlan,
  listDriveFolders,
  listFilesInFolder,
  listTopLevelDriveFolders,
  undoDriveRun,
} from '../lib/googleWorkspace';
import { fetchApiJson } from '../lib/apiClient';
import { generateDriveOrganizerAppsScript } from '../lib/appsScriptGenerator';
import type {
  ConfirmActionConfig,
  DriveFileItem,
  DriveFolderItem,
  DriveMovePlanItem,
  DriveStrategy,
  DriveUndoRun,
} from '../types';

interface DriveOrganizerViewProps {
  accessToken: string | null;
  onRequestSignIn: () => void;
  undoRuns: DriveUndoRun[];
  onRecordUndoRun: (run: DriveUndoRun) => void;
  onMarkRunReverted: (runId: string) => void;
  onOpenScript: (payload: {
    title: string;
    category: 'drive';
    summary: string;
    code: string;
  }) => void;
  onRequestConfirm: (config: ConfirmActionConfig) => void;
  onDraftBadgeChange?: (badge: string | null) => void;
  onToast: (
    type: 'success' | 'error' | 'info',
    title: string,
    detail?: string
  ) => void;
}

const STRATEGY_LABELS: Record<DriveStrategy, string> = {
  subject_unit: 'By Subject & Unit (AI-Assisted)',
  file_type: 'By File Type (Docs, Slides, PDFs, Forms)',
  academic_term: 'By Academic Term & Year',
  custom: 'Custom Teacher Rules',
};

function friendlyMime(mime: string): string {
  const m = mime.toLowerCase();
  if (m.includes('document')) return 'Google Doc';
  if (m.includes('presentation')) return 'Google Slides';
  if (m.includes('spreadsheet')) return 'Google Sheet';
  if (m.includes('form')) return 'Google Form';
  if (m.includes('pdf')) return 'PDF';
  if (m.startsWith('image/')) return 'Image';
  return 'File';
}

export const DriveOrganizerView: React.FC<DriveOrganizerViewProps> = ({
  accessToken,
  onRequestSignIn,
  undoRuns,
  onRecordUndoRun,
  onMarkRunReverted,
  onOpenScript,
  onRequestConfirm,
  onDraftBadgeChange,
  onToast,
}) => {
  const [activeTab, setActiveTab] = useState<'organize' | 'undo'>('organize');

  // Drive browse state
  const [folders, setFolders] = useState<DriveFolderItem[]>([]);
  const [topLevelFolders, setTopLevelFolders] = useState<DriveFolderItem[]>([]);
  const [selectedFolderId, setSelectedFolderId] = useState('root');
  const [isLoadingDrive, setIsLoadingDrive] = useState(false);
  const [scanFoundCount, setScanFoundCount] = useState(0);
  const [scannedFiles, setScannedFiles] = useState<DriveFileItem[]>([]);

  // Offline / Script-only manual file inventory input
  const [manualInput, setManualInput] = useState('');

  // Planning controls
  const [strategy, setStrategy] = useState<DriveStrategy>('subject_unit');
  const [placementMode, setPlacementMode] = useState<'match_existing' | 'new_archive'>(
    'match_existing'
  );
  const [rootFolderName, setRootFolderName] = useState('Organized Teaching Archive');
  const [customRules, setCustomRules] = useState('');
  const [isPlanning, setIsPlanning] = useState(false);
  const [planError, setPlanError] = useState<string | null>(null);
  const [movePlan, setMovePlan] = useState<DriveMovePlanItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    onDraftBadgeChange?.(
      movePlan.length > 0 ? `${movePlan.length} files` : null
    );
  }, [movePlan.length, onDraftBadgeChange]);

  // Live execution progress
  const [progress, setProgress] = useState<{
    done: number;
    total: number;
    label: string;
  } | null>(null);

  const selectedFolderName = useMemo(() => {
    if (selectedFolderId === 'root') return 'My Drive (All Loose Root Files)';
    return folders.find((f) => f.id === selectedFolderId)?.name || 'Selected Folder';
  }, [selectedFolderId, folders]);

  const movableFiles = useMemo(
    () => scannedFiles.filter((f) => f.canMove !== false),
    [scannedFiles]
  );
  const readOnlyCount = scannedFiles.length - movableFiles.length;

  const loadFoldersAndFiles = async (folderId: string) => {
    if (!accessToken) return;
    setIsLoadingDrive(true);
    setScanFoundCount(0);
    setPlanError(null);
    try {
      const [folderList, topFolders] = await Promise.all([
        listDriveFolders(accessToken),
        listTopLevelDriveFolders(accessToken),
      ]);
      setFolders(folderList);
      setTopLevelFolders(topFolders);

      const resolvedName =
        folderId === 'root'
          ? 'My Drive (Loose)'
          : folderList.find((f) => f.id === folderId)?.name || 'Selected Folder';

      const fileList = await listFilesInFolder(
        accessToken,
        folderId,
        resolvedName,
        (count) => setScanFoundCount(count)
      );

      setScannedFiles(fileList);
      setMovePlan([]);
    } catch (err) {
      setPlanError(
        err instanceof Error
          ? err.message
          : 'Could not read Google Drive folders. Reconnect Google if your session expired.'
      );
    } finally {
      setIsLoadingDrive(false);
    }
  };

  useEffect(() => {
    if (accessToken && folders.length === 0 && scannedFiles.length === 0) {
      void loadFoldersAndFiles('root');
    }
  }, [accessToken]);

  const handleFolderChange = (nextId: string) => {
    setSelectedFolderId(nextId);
    if (accessToken) {
      void loadFoldersAndFiles(nextId);
    }
  };

  const handleLoadManualInventory = () => {
    const lines = manualInput
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) {
      setPlanError('Paste one filename per line to build an Apps Script organization plan.');
      return;
    }

    const parsed: DriveFileItem[] = lines.map((line, i) => {
      const cleanName = line.split(',')[0].replace(/^"|"$/g, '').trim();
      const lower = cleanName.toLowerCase();
      let mimeType = 'application/vnd.google-apps.document';
      if (lower.endsWith('.pdf')) mimeType = 'application/pdf';
      else if (lower.endsWith('.pptx') || lower.includes('slides'))
        mimeType = 'application/vnd.google-apps.presentation';
      else if (lower.endsWith('.xlsx') || lower.endsWith('.csv') || lower.includes('sheet'))
        mimeType = 'application/vnd.google-apps.spreadsheet';
      else if (lower.includes('quiz') || lower.includes('form'))
        mimeType = 'application/vnd.google-apps.form';
      else if (/\.(png|jpg|jpeg|webp)$/.test(lower)) mimeType = 'image/png';

      return {
        id: `manual_${Date.now()}_${i}`,
        name: cleanName,
        mimeType,
        parents: ['root'],
        currentFolderName: 'My Drive (Loose)',
        canMove: true,
      };
    });

    setScannedFiles(parsed);
    setMovePlan([]);
    setPlanError(null);
    onToast(
      'info',
      `Loaded ${parsed.length} loose filenames`,
      'Choose a strategy to preview the folder plan.'
    );
  };

  const handleGeneratePlan = async () => {
    setPlanError(null);
    if (movableFiles.length === 0) {
      setPlanError('Scan a Google Drive folder with loose files or load a filename list first.');
      return;
    }

    setIsPlanning(true);
    try {
      const useExisting =
        placementMode === 'match_existing' && selectedFolderId === 'root';
      const data = await fetchApiJson<{ moves: DriveMovePlanItem[] }>(
        '/api/drive/plan',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            files: movableFiles,
            strategy,
            rootFolderName: rootFolderName.trim() || 'Organized Teaching Archive',
            customRules,
            useExistingFolders: useExisting,
            existingFolders: useExisting ? topLevelFolders.map((f) => f.name) : [],
          }),
        },
        'Could not generate folder organization plan.'
      );
      setMovePlan(data.moves);
      onToast(
        'success',
        `Planned all ${data.moves.length} loose files`,
        'Review destination folders below before moving or exporting.'
      );
    } catch (err) {
      setPlanError(err instanceof Error ? err.message : 'Unable to generate move plan.');
    } finally {
      setIsPlanning(false);
    }
  };

  const filteredPlan = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return movePlan;
    return movePlan.filter(
      (m) =>
        m.fileName.toLowerCase().includes(q) ||
        m.targetFolderPath.toLowerCase().includes(q) ||
        m.reason.toLowerCase().includes(q)
    );
  }, [movePlan, searchQuery]);

  const selectedMoves = useMemo(() => movePlan.filter((m) => m.selected), [movePlan]);

  const folderDistribution = useMemo(() => {
    const counts = new Map<string, number>();
    for (const m of selectedMoves) {
      counts.set(m.targetFolderPath, (counts.get(m.targetFolderPath) || 0) + 1);
    }
    return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
  }, [selectedMoves]);

  const toggleAllVisible = (checked: boolean) => {
    const visibleIds = new Set(filteredPlan.map((m) => m.fileId));
    setMovePlan((prev) =>
      prev.map((m) => (visibleIds.has(m.fileId) ? { ...m, selected: checked } : m))
    );
  };

  const handleExportScript = () => {
    if (selectedMoves.length === 0) {
      onToast('error', 'Select at least one file to include in the script.');
      return;
    }
    const labelRoot =
      placementMode === 'match_existing'
        ? 'My Drive Folders'
        : rootFolderName.trim() || 'Organized Teaching Archive';
    const code = generateDriveOrganizerAppsScript(
      labelRoot,
      movePlan,
      STRATEGY_LABELS[strategy]
    );
    onOpenScript({
      title: `Drive Organizer — ${selectedMoves.length} Loose Files`,
      category: 'drive',
      summary: `${selectedMoves.length} files across ${folderDistribution.length} folders · Zero deletions · Includes undoOrganization() rollback function.`,
      code,
    });
  };

  const handleExecuteMovePlan = () => {
    if (!accessToken) {
      onRequestSignIn();
      return;
    }
    const hasManualOnly = selectedMoves.some((m) => m.fileId.startsWith('manual_'));
    if (hasManualOnly) {
      onToast(
        'info',
        'Manual list detected',
        'Export the Apps Script (.gs) to organize files by filename, or scan your live Google Drive above to execute directly.'
      );
      return;
    }
    if (selectedMoves.length === 0) {
      onToast('error', 'Select at least one file to move.');
      return;
    }

    const previewLines = folderDistribution
      .slice(0, 8)
      .map(([path, count]) => `${path} (${count} ${count === 1 ? 'file' : 'files'})`);
    if (folderDistribution.length > 8) {
      previewLines.push(`...and ${folderDistribution.length - 8} more folder(s)`);
    }

    const runLabel =
      placementMode === 'match_existing' && selectedFolderId === 'root'
        ? 'Loose Files Sweep (My Drive)'
        : rootFolderName.trim() || 'Organized Teaching Archive';

    onRequestConfirm({
      title: `Organize all ${selectedMoves.length} loose files into ${folderDistribution.length} folders?`,
      description: `Chalkline will move ${selectedMoves.length} selected file(s) out of "${selectedFolderName}" into their organized folders.`,
      details: previewLines,
      safetyNote:
        'Non-destructive guarantee: 0 files will be deleted or trashed. Every move is recorded in your Undo Log so you can restore all files to their exact previous folders in one click.',
      confirmLabel: `Organize ${selectedMoves.length} Files`,
      onConfirm: async () => {
        try {
          const { undoRun, failedItems } = await executeDriveMovePlan(
            accessToken,
            runLabel,
            selectedFolderId,
            STRATEGY_LABELS[strategy],
            selectedMoves,
            (done, total, currentFile) =>
              setProgress({ done, total, label: `Moving ${currentFile}` })
          );

          setProgress(null);

          if (undoRun.moves.length > 0) {
            onRecordUndoRun(undoRun);
          }

          if (failedItems.length > 0) {
            onToast(
              'info',
              `Organized ${undoRun.moves.length} files (${failedItems.length} skipped)`,
              'Check the Undo Log to review or revert completed moves.'
            );
          } else {
            onToast(
              'success',
              `Safely organized all ${undoRun.moves.length} loose files`,
              'A full rollback record has been saved to your Undo Log.'
            );
          }

          setActiveTab('undo');
          await loadFoldersAndFiles(selectedFolderId);
        } catch (err) {
          setProgress(null);
          onToast(
            'error',
            'Drive organization failed',
            err instanceof Error ? err.message : 'Unable to move files.'
          );
          throw err;
        }
      },
    });
  };

  const handleConfirmUndoRun = (run: DriveUndoRun) => {
    if (!accessToken) {
      onRequestSignIn();
      return;
    }

    onRequestConfirm({
      title: `Undo "${run.rootFolderName}" organization run?`,
      description: `This will move all ${run.moves.length} recorded file(s) back to their exact original parent folders.`,
      details: run.moves
        .slice(0, 7)
        .map((m) => `${m.fileName} → back to ${m.fromFolderName}`),
      safetyNote:
        'No files or folders will be deleted. Each file is returned to its recorded pre-move folder.',
      confirmLabel: `Restore ${run.moves.length} Files`,
      onConfirm: async () => {
        try {
          const { restoredCount, failedItems } = await undoDriveRun(
            accessToken,
            run,
            (done, total, currentFile) =>
              setProgress({ done, total, label: `Restoring ${currentFile}` })
          );
          setProgress(null);
          onMarkRunReverted(run.runId);
          onToast(
            failedItems.length > 0 ? 'info' : 'success',
            `Restored ${restoredCount} of ${run.moves.length} files`,
            failedItems.length > 0
              ? `${failedItems.length} file(s) could not be restored because permissions or locations changed.`
              : 'All files are back in their original Google Drive folders.'
          );
        } catch (err) {
          setProgress(null);
          onToast(
            'error',
            'Undo failed',
            err instanceof Error ? err.message : 'Could not restore files.'
          );
          throw err;
        }
      },
    });
  };

  const appliedRunsCount = undoRuns.filter((r) => r.status === 'applied').length;

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E4DDD0] pb-5">
        <div>
          <p className="text-xs font-medium text-[#5A6570]">
            Full Loose-File Sweep · Zero Deletions · Full Rollback Log
          </p>
          <h1 className="mt-1 font-editorial text-3xl font-semibold text-[#1C242B]">
            Google Drive Organizer
          </h1>
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-[#F2EDE4] p-1">
          <button
            type="button"
            onClick={() => setActiveTab('organize')}
            className={`rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'organize'
                ? 'bg-white text-[#1C242B] shadow-xs'
                : 'text-[#5A6570] hover:text-[#1C242B]'
            }`}
          >
            Sweep &amp; Organize
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('undo')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'undo'
                ? 'bg-white text-[#1C242B] shadow-xs'
                : 'text-[#5A6570] hover:text-[#1C242B]'
            }`}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Undo Log ({appliedRunsCount})</span>
          </button>
        </div>
      </div>

      {progress && (
        <div className="rounded-xl border border-[#C6DFD1] bg-[#EBF3EF] px-5 py-4">
          <div className="flex items-center justify-between text-xs font-semibold text-[#235342]">
            <span className="inline-flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>{progress.label}</span>
            </span>
            <span className="font-mono tabular-nums">
              {progress.done} / {progress.total}
            </span>
          </div>
          <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white">
            <div
              className="h-full bg-[#2D6A54] transition-all duration-150"
              style={{
                width: `${Math.round((progress.done / Math.max(1, progress.total)) * 100)}%`,
              }}
            />
          </div>
        </div>
      )}

      {activeTab === 'organize' ? (
        <div className="space-y-6">
          <div className="flex items-start gap-3 rounded-xl border border-[#D4E5DC] bg-[#EBF3EF]/70 px-5 py-3.5 text-xs leading-relaxed text-[#235342]">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
            <p>
              <span className="font-semibold">Complete non-destructive sweep:</span> Chalkline
              paginates through every loose file in your Drive root (or selected folder), sorts
              them into logical folders without deleting anything, and records every move in
              your Undo Log.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Source Folder Scanner */}
            <div className="rounded-xl border border-[#E4DDD0] bg-white p-6 lg:col-span-6">
              <div className="flex items-center justify-between border-b border-[#E4DDD0] pb-4">
                <h2 className="font-editorial text-lg font-semibold text-[#1C242B]">
                  1. Scan All Loose Files
                </h2>
                {accessToken && (
                  <button
                    type="button"
                    onClick={() => void loadFoldersAndFiles(selectedFolderId)}
                    disabled={isLoadingDrive}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2D6A54] hover:underline whitespace-nowrap shrink-0"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${isLoadingDrive ? 'animate-spin' : ''}`} />
                    <span>Rescan All</span>
                  </button>
                )}
              </div>

              {accessToken ? (
                <div className="mt-4 space-y-4">
                  <div>
                    <label
                      htmlFor="drive-folder-select"
                      className="block text-xs font-semibold text-[#1C242B]"
                    >
                      Location to Sweep
                    </label>
                    <select
                      id="drive-folder-select"
                      value={selectedFolderId}
                      onChange={(e) => handleFolderChange(e.target.value)}
                      className="mt-1.5 h-10 w-full rounded-lg border border-[#D7CFC1] bg-[#FAF8F4] px-3 text-sm text-[#1C242B] focus:border-[#2D6A54] focus:bg-white focus:outline-none"
                    >
                      <option value="root">My Drive (All Loose Root Files)</option>
                      {folders.map((folder) => (
                        <option key={folder.id} value={folder.id}>
                          {folder.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {isLoadingDrive ? (
                    <div className="rounded-lg border border-[#E4DDD0] bg-[#FAF8F4] p-5 text-center">
                      <Loader2 className="mx-auto h-5 w-5 animate-spin text-[#2D6A54]" />
                      <p className="mt-2 text-xs font-semibold text-[#1C242B]">
                        Scanning all pages of loose files...
                      </p>
                      <p className="mt-0.5 font-mono text-xs text-[#5A6570] tabular-nums">
                        {scanFoundCount} loose files found so far
                      </p>
                    </div>
                  ) : (
                    <div className="rounded-lg border border-[#E4DDD0] bg-[#FAF8F4] p-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[#1C242B]">
                          Loose Files Ready to Organize
                        </span>
                        <span className="font-mono text-xs font-semibold text-[#2D6A54] tabular-nums">
                          {movableFiles.length} loose files
                        </span>
                      </div>
                      {readOnlyCount > 0 && (
                        <p className="mt-1 text-[11px] text-[#5A6570]">
                          {readOnlyCount} read-only shared item(s) cannot be moved by Drive
                          permissions and will remain untouched.
                        </p>
                      )}
                      {movableFiles.length === 0 ? (
                        <p className="mt-2 text-xs text-[#5A6570]">
                          Zero loose files remaining here! Your folder is completely tidy, or
                          pick another folder above.
                        </p>
                      ) : (
                        <ul className="mt-2.5 max-h-40 space-y-1.5 overflow-y-auto text-xs text-[#5A6570]">
                          {movableFiles.slice(0, 15).map((f) => (
                            <li key={f.id} className="flex items-center justify-between gap-2">
                              <span className="truncate text-[#1C242B]">{f.name}</span>
                              <span className="shrink-0 text-[11px] text-[#5A6570]">
                                {friendlyMime(f.mimeType)}
                              </span>
                            </li>
                          ))}
                          {movableFiles.length > 15 && (
                            <li className="pt-1 font-mono text-[11px] font-medium text-[#2D6A54] tabular-nums">
                              + {movableFiles.length - 15} more loose files included in full sweep
                            </li>
                          )}
                        </ul>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                <div className="mt-4 space-y-4">
                  <div className="flex items-center justify-between gap-3 rounded-lg border border-[#E4DDD0] bg-[#FAF8F4] p-4">
                    <div>
                      <p className="text-sm font-semibold text-[#1C242B]">
                        Connect Google Drive to sweep all loose files
                      </p>
                      <p className="mt-0.5 text-xs text-[#5A6570]">
                        Or paste filenames below to generate a standalone `.gs` organizer script.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={onRequestSignIn}
                      className="h-9 rounded-lg bg-[#2D6A54] px-3.5 text-xs font-semibold text-white hover:bg-[#235342] whitespace-nowrap shrink-0"
                    >
                      Sign in
                    </button>
                  </div>

                  <div>
                    <label
                      htmlFor="manual-files"
                      className="block text-xs font-semibold text-[#1C242B]"
                    >
                      Script-Only Mode: Paste Drive Filenames (one per line)
                    </label>
                    <textarea
                      id="manual-files"
                      rows={4}
                      value={manualInput}
                      onChange={(e) => setManualInput(e.target.value)}
                      placeholder={'Unit 1 Cell Biology Slides.pptx\nUnit 1 Mitosis Lab Rubric.docx\nFall Midterm Review Guide.pdf\nChapter 3 Vocabulary Quiz'}
                      className="mt-1.5 w-full rounded-lg border border-[#D7CFC1] bg-[#FAF8F4] p-3 font-mono text-xs text-[#1C242B] placeholder:text-[#8A949E] focus:border-[#2D6A54] focus:bg-white focus:outline-none"
                    />
                    <div className="mt-2 flex items-center justify-between">
                      <span className="font-mono text-xs text-[#5A6570] tabular-nums">
                        {scannedFiles.length > 0
                          ? `${scannedFiles.length} items loaded`
                          : 'Zero files loaded'}
                      </span>
                      <button
                        type="button"
                        onClick={handleLoadManualInventory}
                        className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#D7CFC1] bg-white px-3 text-xs font-semibold text-[#1C242B] hover:bg-[#F2EDE4]"
                      >
                        <Plus className="h-3.5 w-3.5 text-[#2D6A54]" />
                        <span>Load List</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Strategy & Placement Mode */}
            <div className="flex flex-col justify-between rounded-xl border border-[#E4DDD0] bg-white p-6 lg:col-span-6">
              <div className="space-y-4">
                <div className="border-b border-[#E4DDD0] pb-4">
                  <h2 className="font-editorial text-lg font-semibold text-[#1C242B]">
                    2. Folder Structure &amp; Rules
                  </h2>
                </div>

                <div>
                  <span className="block text-xs font-semibold text-[#1C242B]">
                    Folder Placement
                  </span>
                  <div className="mt-1.5 grid grid-cols-2 gap-1.5 rounded-lg bg-[#F2EDE4] p-1">
                    <button
                      type="button"
                      onClick={() => setPlacementMode('match_existing')}
                      className={`rounded-md px-3 py-2 text-xs font-semibold transition-colors ${
                        placementMode === 'match_existing'
                          ? 'bg-white text-[#1C242B] shadow-xs'
                          : 'text-[#5A6570] hover:text-[#1C242B]'
                      }`}
                    >
                      Match Existing Drive Folders
                    </button>
                    <button
                      type="button"
                      onClick={() => setPlacementMode('new_archive')}
                      className={`rounded-md px-3 py-2 text-xs font-semibold transition-colors ${
                        placementMode === 'new_archive'
                          ? 'bg-white text-[#1C242B] shadow-xs'
                          : 'text-[#5A6570] hover:text-[#1C242B]'
                      }`}
                    >
                      Single Archive Folder
                    </button>
                  </div>
                  <p className="mt-1 text-[11px] text-[#5A6570]">
                    {placementMode === 'match_existing'
                      ? `Sorts loose files into your ${topLevelFolders.length} existing top-level folders where they fit, and creates clean new subject folders for the rest.`
                      : 'Places all organized subfolders neatly inside one new master folder.'}
                  </p>
                </div>

                {placementMode === 'new_archive' && (
                  <div>
                    <label
                      htmlFor="root-folder-name"
                      className="block text-xs font-semibold text-[#1C242B]"
                    >
                      Master Archive Folder Name
                    </label>
                    <input
                      id="root-folder-name"
                      type="text"
                      value={rootFolderName}
                      onChange={(e) => setRootFolderName(e.target.value)}
                      placeholder="Organized Teaching Archive"
                      className="mt-1 h-9 w-full rounded-lg border border-[#D7CFC1] bg-[#FAF8F4] px-3 text-sm text-[#1C242B] focus:border-[#2D6A54] focus:bg-white focus:outline-none"
                    />
                  </div>
                )}

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {(Object.keys(STRATEGY_LABELS) as DriveStrategy[]).map((key) => {
                    const active = strategy === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setStrategy(key)}
                        className={`rounded-lg border px-3.5 py-2.5 text-left text-xs font-semibold transition-colors ${
                          active
                            ? 'border-[#2D6A54] bg-[#EBF3EF] text-[#235342]'
                            : 'border-[#E4DDD0] bg-[#FAF8F4] text-[#1C242B] hover:border-[#CFC6B6]'
                        }`}
                      >
                        {STRATEGY_LABELS[key]}
                      </button>
                    );
                  })}
                </div>

                {strategy === 'custom' && (
                  <div>
                    <label
                      htmlFor="custom-drive-rules"
                      className="block text-xs font-semibold text-[#1C242B]"
                    >
                      Describe Your Folder Rules
                    </label>
                    <input
                      id="custom-drive-rules"
                      type="text"
                      value={customRules}
                      onChange={(e) => setCustomRules(e.target.value)}
                      placeholder="e.g., Group into Lesson Plans, Labs, Quizzes, and Admin"
                      className="mt-1 h-9 w-full rounded-lg border border-[#D7CFC1] bg-[#FAF8F4] px-3 text-sm text-[#1C242B] focus:border-[#2D6A54] focus:bg-white focus:outline-none"
                    />
                  </div>
                )}
              </div>

              <div className="mt-6 space-y-3 border-t border-[#E4DDD0] pt-4">
                {planError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-lg border border-[#EBCBCB] bg-[#FDF5F5] px-3 py-2.5 text-xs text-[#992626]"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{planError}</span>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => void handleGeneratePlan()}
                  disabled={isPlanning || movableFiles.length === 0}
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#2D6A54] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#235342] disabled:opacity-50"
                >
                  {isPlanning ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <FolderTree className="h-4 w-4" />
                  )}
                  <span>
                    {isPlanning
                      ? `Organizing ${movableFiles.length} loose files...`
                      : `Preview Plan for All ${movableFiles.length} Loose Files`}
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* Dry-Run Move Preview Table */}
          {movePlan.length > 0 && (
            <section className="rounded-xl border border-[#E4DDD0] bg-white">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E4DDD0] px-6 py-4">
                <div>
                  <h2 className="font-editorial text-lg font-semibold text-[#1C242B]">
                    3. Dry-Run Move Preview
                  </h2>
                  <p className="mt-0.5 text-xs text-[#5A6570]">
                    <span className="font-mono tabular-nums">{selectedMoves.length}</span> of{' '}
                    <span className="font-mono tabular-nums">{movePlan.length}</span> loose
                    files selected ·{' '}
                    <span className="font-mono tabular-nums">
                      {folderDistribution.length}
                    </span>{' '}
                    folders · 0 deletions
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="relative">
                    <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#5A6570]" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Filter files or folders..."
                      className="h-9 w-52 rounded-lg border border-[#D7CFC1] bg-[#FAF8F4] pl-8 pr-3 text-xs text-[#1C242B] focus:border-[#2D6A54] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleExportScript}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#D7CFC1] bg-white px-3.5 text-xs font-semibold text-[#1C242B] hover:bg-[#F2EDE4] whitespace-nowrap shrink-0"
                  >
                    <Code2 className="h-3.5 w-3.5 text-[#2D6A54]" />
                    <span>Export Script (.gs)</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleExecuteMovePlan}
                    disabled={selectedMoves.length === 0}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#2D6A54] px-4 text-xs font-semibold text-white hover:bg-[#235342] disabled:opacity-50 whitespace-nowrap shrink-0"
                  >
                    <Play className="h-3.5 w-3.5" />
                    <span>
                      {accessToken
                        ? `Move All ${selectedMoves.length} Files`
                        : 'Sign in to Apply'}
                    </span>
                  </button>
                </div>
              </div>

              {/* Clean Folder Distribution Summary */}
              {folderDistribution.length > 0 && (
                <div className="border-b border-[#E4DDD0] bg-[#FAF8F4] px-6 py-3">
                  <p className="text-[11px] font-semibold text-[#5A6570]">
                    Proposed Folder Breakdown (click any folder to filter):
                  </p>
                  <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1.5 text-xs">
                    {folderDistribution.slice(0, 12).map(([folderPath, count]) => (
                      <button
                        key={folderPath}
                        type="button"
                        onClick={() =>
                          setSearchQuery(searchQuery === folderPath ? '' : folderPath)
                        }
                        className={`inline-flex items-center gap-1.5 transition-colors hover:text-[#2D6A54] ${
                          searchQuery === folderPath
                            ? 'font-semibold text-[#2D6A54] underline'
                            : 'text-[#1C242B]'
                        }`}
                      >
                        <span>{folderPath}</span>
                        <span className="font-mono text-[11px] text-[#5A6570] tabular-nums">
                          ({count})
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="max-h-[540px] overflow-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead className="sticky top-0 z-10 bg-[#FAF8F4]">
                    <tr className="border-b border-[#E4DDD0] text-xs font-semibold text-[#5A6570]">
                      <th className="w-10 px-4 py-3">
                        <input
                          type="checkbox"
                          checked={
                            filteredPlan.length > 0 &&
                            filteredPlan.every((m) => m.selected)
                          }
                          onChange={(e) => toggleAllVisible(e.target.checked)}
                          aria-label="Select all visible files"
                          className="h-4 w-4 rounded accent-[#2D6A54]"
                        />
                      </th>
                      <th className="px-4 py-3">File Name</th>
                      <th className="px-4 py-3">Proposed Target Folder (Editable)</th>
                      <th className="px-4 py-3">Reason</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E4DDD0]">
                    {filteredPlan.map((item) => (
                      <tr
                        key={item.fileId}
                        className={`transition-colors hover:bg-[#FAF8F4] ${
                          item.selected ? '' : 'opacity-50'
                        }`}
                      >
                        <td className="px-4 py-2.5">
                          <input
                            type="checkbox"
                            checked={item.selected}
                            onChange={(e) =>
                              setMovePlan((prev) =>
                                prev.map((m) =>
                                  m.fileId === item.fileId
                                    ? { ...m, selected: e.target.checked }
                                    : m
                                )
                              )
                            }
                            aria-label={`Select ${item.fileName}`}
                            className="h-4 w-4 rounded accent-[#2D6A54]"
                          />
                        </td>
                        <td className="max-w-[260px] px-4 py-2.5">
                          <p className="truncate font-medium text-[#1C242B]">
                            {item.fileName}
                          </p>
                          <p className="text-[11px] text-[#5A6570]">
                            {friendlyMime(item.mimeType)}
                          </p>
                        </td>
                        <td className="min-w-[280px] px-4 py-2.5">
                          <div className="flex items-center gap-2">
                            <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#2D6A54]" />
                            <input
                              type="text"
                              value={item.targetFolderPath}
                              onChange={(e) =>
                                setMovePlan((prev) =>
                                  prev.map((m) =>
                                    m.fileId === item.fileId
                                      ? { ...m, targetFolderPath: e.target.value }
                                      : m
                                  )
                                )
                              }
                              className="h-8 w-full rounded-md border border-[#E4DDD0] bg-white px-2.5 text-xs font-medium text-[#1C242B] focus:border-[#2D6A54] focus:outline-none"
                            />
                          </div>
                        </td>
                        <td className="px-4 py-2.5 text-xs text-[#5A6570]">
                          {item.reason}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </div>
      ) : (
        /* Undo Log Tab */
        <section className="space-y-4">
          {undoRuns.length === 0 ? (
            <div className="rounded-xl border border-[#E4DDD0] bg-white px-6 py-12 text-center">
              <FolderOpen className="mx-auto h-7 w-7 text-[#2D6A54]" />
              <h2 className="mt-3 font-editorial text-lg font-semibold text-[#1C242B]">
                No Drive organization runs recorded yet
              </h2>
              <p className="mx-auto mt-1 max-w-md text-sm text-[#5A6570]">
                Whenever you apply a Drive organization plan, every moved file&apos;s exact
                original folder is saved here so you can undo the entire run in one click.
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('organize')}
                className="mt-5 inline-flex h-10 items-center gap-2 rounded-lg bg-[#2D6A54] px-4 text-xs font-semibold text-white hover:bg-[#235342]"
              >
                <span>Sweep Loose Files Now</span>
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {undoRuns.map((run) => {
                const isReverted = run.status === 'reverted';
                return (
                  <div
                    key={run.runId}
                    className="rounded-xl border border-[#E4DDD0] bg-white p-6"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E4DDD0] pb-4">
                      <div>
                        <p className="text-xs font-medium text-[#5A6570]">
                          <span className="font-mono tabular-nums">
                            {new Date(run.createdAt).toLocaleString()}
                          </span>{' '}
                          · {run.strategyLabel} ·{' '}
                          <span
                            className={
                              isReverted
                                ? 'font-semibold text-[#5A6570]'
                                : 'font-semibold text-[#1F7A4C]'
                            }
                          >
                            {isReverted ? 'Reverted' : 'Active (Reversible)'}
                          </span>
                        </p>
                        <h3 className="mt-1 font-editorial text-lg font-semibold text-[#1C242B]">
                          {run.rootFolderName}
                        </h3>
                      </div>

                      {!isReverted ? (
                        <button
                          type="button"
                          onClick={() => handleConfirmUndoRun(run)}
                          className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#D7CFC1] bg-[#FAF8F4] px-3.5 text-xs font-semibold text-[#1C242B] transition-colors hover:border-[#2D6A54] hover:bg-white whitespace-nowrap shrink-0"
                        >
                          <RotateCcw className="h-3.5 w-3.5 text-[#2D6A54]" />
                          <span>Undo All {run.moves.length} Moves</span>
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5A6570]">
                          <Check className="h-4 w-4 text-[#1F7A4C]" />
                          <span>
                            Restored{' '}
                            {run.revertedAt
                              ? new Date(run.revertedAt).toLocaleTimeString([], {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })
                              : ''}
                          </span>
                        </span>
                      )}
                    </div>

                    <div className="mt-3 max-h-48 divide-y divide-[#E4DDD0] overflow-y-auto text-xs">
                      {run.moves.map((m, idx) => (
                        <div
                          key={`${m.fileId}_${idx}`}
                          className="flex flex-wrap items-center justify-between gap-2 py-2"
                        >
                          <span className="font-medium text-[#1C242B]">{m.fileName}</span>
                          <span className="text-[#5A6570]">
                            {m.fromFolderName} → {m.toFolderPath}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
};
