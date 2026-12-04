import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Code2,
  FolderInput,
  FolderTree,
  Loader2,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react';
import {
  generateDriveMoveAppsScript,
  generateStandaloneDriveRulesScript,
} from '../lib/appsScriptGenerator';
import {
  buildDriveMovePlan,
  DEFAULT_TEACHER_RULES,
  getFriendlyFileTypeLabel,
} from '../lib/drivePlanner';
import {
  executeDriveMovePlan,
  listDriveFilesInFolder,
  listDriveFolders,
  revertDriveUndoRun,
} from '../lib/googleWorkspace';
import type {
  ConfirmActionConfig,
  DriveFileItem,
  DriveFolderItem,
  DriveKeywordRule,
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
  onToast: (
    type: 'success' | 'error' | 'info',
    title: string,
    detail?: string
  ) => void;
}

const STRATEGY_META: Record<DriveStrategy, { label: string; description: string }> = {
  subject_keywords: {
    label: 'Subject & Resource Rules',
    description: 'Matches filenames against editable teacher keywords (quizzes, slides, science, math, ELA, etc.) with automatic file-type fallback.',
  },
  file_type: {
    label: 'By File Type',
    description: 'Cleanly groups Google Forms, Docs, Slides, Sheets, PDFs, and media into numbered resource folders.',
  },
  year_term: {
    label: 'By School Year & Unit',
    description: 'Groups files by year (detected from filename or modified date) and optional Term / Unit subfolder.',
  },
  custom_rules: {
    label: 'Custom Rules Only',
    description: 'Moves only files matching your exact custom keyword rules and leaves unmatched files untouched.',
  },
};

export const DriveOrganizerView: React.FC<DriveOrganizerViewProps> = ({
  accessToken,
  onRequestSignIn,
  undoRuns,
  onRecordUndoRun,
  onMarkRunReverted,
  onOpenScript,
  onRequestConfirm,
  onToast,
}) => {
  const [folders, setFolders] = useState<DriveFolderItem[]>([]);
  const [selectedFolderId, setSelectedFolderId] = useState('root');
  const [files, setFiles] = useState<DriveFileItem[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);

  // Rule configuration
  const [strategy, setStrategy] = useState<DriveStrategy>('subject_keywords');
  const [useRootPrefix, setUseRootPrefix] = useState(true);
  const [rootFolderName, setRootFolderName] = useState('Organized Teaching Files');
  const [rules, setRules] = useState<DriveKeywordRule[]>(DEFAULT_TEACHER_RULES);

  // Move preview plan & filters
  const [plan, setPlan] = useState<DriveMovePlanItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [progressNote, setProgressNote] = useState<string | null>(null);

  const selectedFolderName =
    selectedFolderId === 'root'
      ? 'My Drive (Loose Root Files)'
      : folders.find((f) => f.id === selectedFolderId)?.name || 'Selected Folder';

  useEffect(() => {
    if (!accessToken) {
      setFolders([]);
      return;
    }
    void listDriveFolders(accessToken)
      .then(setFolders)
      .catch(() => {
        // Folder list is optional; root scan still works
      });
  }, [accessToken]);

  const regeneratePlan = (
    sourceFiles: DriveFileItem[],
    nextStrategy = strategy,
    nextPrefix = useRootPrefix,
    nextRoot = rootFolderName,
    nextRules = rules
  ) => {
    if (sourceFiles.length === 0) {
      setPlan([]);
      return;
    }
    const nextPlan = buildDriveMovePlan(sourceFiles, {
      strategy: nextStrategy,
      useRootPrefix: nextPrefix,
      rootFolderName: nextRoot,
      rules: nextRules,
    });
    setPlan(nextPlan);
  };

  const handleScanDrive = async () => {
    if (!accessToken) {
      onRequestSignIn();
      return;
    }
    setIsScanning(true);
    setScanError(null);
    try {
      const scanned = await listDriveFilesInFolder(
        accessToken,
        selectedFolderId,
        selectedFolderId === 'root' ? 'My Drive' : selectedFolderName
      );
      setFiles(scanned);
      regeneratePlan(scanned);
      onToast(
        'info',
        `Found ${scanned.length} loose file${scanned.length === 1 ? '' : 's'}`,
        scanned.length > 0
          ? 'Review proposed folders below—nothing has been moved yet.'
          : 'This folder already has no loose files to organize.'
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to scan Google Drive.';
      setScanError(msg);
      onToast('error', 'Drive scan failed', msg);
    } finally {
      setIsScanning(false);
    }
  };

  // Recompute plan automatically whenever strategy/prefix/rules change after files are scanned
  useEffect(() => {
    if (files.length > 0) {
      regeneratePlan(files, strategy, useRootPrefix, rootFolderName, rules);
    }
  }, [strategy, useRootPrefix, rootFolderName, rules]);

  const filteredPlan = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return plan;
    return plan.filter(
      (item) =>
        item.fileName.toLowerCase().includes(q) ||
        item.targetFolderPath.toLowerCase().includes(q) ||
        item.reason.toLowerCase().includes(q)
    );
  }, [plan, searchTerm]);

  const selectedCount = plan.filter((m) => m.selected).length;
  const uniqueDestinations = new Set(
    plan.filter((m) => m.selected).map((m) => m.targetFolderPath)
  ).size;

  const handleToggleAllVisible = (checked: boolean) => {
    const visibleIds = new Set(filteredPlan.map((m) => m.fileId));
    setPlan((prev) =>
      prev.map((item) =>
        visibleIds.has(item.fileId) ? { ...item, selected: checked } : item
      )
    );
  };

  const handleApplyMoves = () => {
    if (!accessToken) {
      onRequestSignIn();
      return;
    }
    if (selectedCount === 0) {
      onToast('error', 'Select at least one file to organize.');
      return;
    }

    onRequestConfirm({
      title: `Move ${selectedCount} file${selectedCount === 1 ? '' : 's'} in Google Drive?`,
      description: `Files will be organized into ${uniqueDestinations} folder${uniqueDestinations === 1 ? '' : 's'} using "${STRATEGY_META[strategy].label}".`,
      details: [
        `${selectedCount} selected file${selectedCount === 1 ? '' : 's'} will be moved into their previewed destination folders`,
        'Zero files are deleted, renamed, or moved to Trash',
        'A complete rollback manifest is saved locally so you can undo this run in one click',
      ],
      safetyNote:
        'Non-destructive guarantee: Chalkline only updates folder parents and never deletes or modifies file contents.',
      confirmLabel: `Apply ${selectedCount} Move${selectedCount === 1 ? '' : 's'}`,
      onConfirm: async () => {
        try {
          const { run, skippedCount } = await executeDriveMovePlan(
            accessToken,
            plan,
            STRATEGY_META[strategy].label,
            (done, total, currentName) => {
              setProgressNote(`Organizing ${done} of ${total}: ${currentName}`);
            }
          );
          if (run.movedCount > 0) {
            onRecordUndoRun(run);
            const movedIds = new Set(run.moves.map((m) => m.fileId));
            setFiles((prev) => prev.filter((f) => !movedIds.has(f.id)));
            setPlan((prev) => prev.filter((p) => !movedIds.has(p.fileId)));
          }
          if (skippedCount > 0 && run.movedCount > 0) {
            onToast(
              'info',
              `Organized ${run.movedCount} file${run.movedCount === 1 ? '' : 's'} (${skippedCount} skipped)`,
              'Undo log saved for every moved file. Re-scan to retry any skipped items.'
            );
          } else if (skippedCount > 0 && run.movedCount === 0) {
            onToast(
              'error',
              `Could not move ${skippedCount} file${skippedCount === 1 ? '' : 's'}`,
              'Check file permissions or sign in again and retry.'
            );
          } else {
            onToast(
              'success',
              `Organized ${run.movedCount} file${run.movedCount === 1 ? '' : 's'}`,
              'Undo log recorded below if you ever want to revert.'
            );
          }
        } catch (err) {
          const msg = err instanceof Error ? err.message : 'Google Drive move failed.';
          onToast('error', 'Could not apply Drive moves', msg);
          throw err;
        } finally {
          setProgressNote(null);
        }
      },
    });
  };

  const handleUndoRun = (run: DriveUndoRun) => {
    if (!accessToken) {
      onRequestSignIn();
      return;
    }

    onRequestConfirm({
      title: `Undo organization run (${run.movedCount} files)?`,
      description: `This will restore all ${run.movedCount} file${run.movedCount === 1 ? '' : 's'} from "${run.strategyLabel}" back to their original folders.`,
      details: [
        `Original run date: ${new Date(run.timestamp).toLocaleString()}`,
        'Every file is moved back to its recorded previous folder parent',
        'No files are deleted or altered',
      ],
      safetyNote: 'Your file contents remain completely untouched.',
      confirmLabel: 'Restore Original Folders',
      onConfirm: async () => {
        try {
          const count = await revertDriveUndoRun(accessToken, run, (done, total, name) => {
            setProgressNote(`Restoring ${done} of ${total}: ${name}`);
          });
          onMarkRunReverted(run.runId);
          onToast(
            'success',
            `Restored ${count} file${count === 1 ? '' : 's'}`,
            'All files from that run are back in their original folders.'
          );
        } catch (err) {
          const msg = err instanceof Error ? err.message : 'Could not revert Drive run.';
          onToast('error', 'Undo failed', msg);
          throw err;
        } finally {
          setProgressNote(null);
        }
      },
    });
  };

  const handleExportDriveScript = () => {
    if (selectedCount > 0) {
      const code = generateDriveMoveAppsScript(plan);
      onOpenScript({
        title: `Drive Organizer (${selectedCount} Reviewed Files)`,
        category: 'drive',
        summary: `Applies your ${selectedCount} reviewed folder moves and automatically creates a Google Sheet Undo Log.`,
        code,
      });
    } else {
      const code = generateStandaloneDriveRulesScript({
        strategy,
        rootFolderName,
        useRootPrefix,
        rules,
      });
      onOpenScript({
        title: `Standalone Drive Organizer (${STRATEGY_META[strategy].label})`,
        category: 'drive',
        summary:
          'Runs inside your own Google Apps Script account with zero sign-in here. Includes previewOrganization() dry-run and automatic Undo Sheet.',
        code,
      });
    }
  };

  const showRuleEditor = strategy === 'subject_keywords' || strategy === 'custom_rules';

  return (
    <div className="mx-auto max-w-5xl space-y-5 sm:space-y-7">
      {/* Header */}
      <div className="flex flex-col gap-3 border-b border-[#E2E8F0] pb-4 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between sm:gap-4 sm:pb-5">
        <div>
          <p className="text-xs font-medium leading-relaxed text-[#64748B]">
            Non-Destructive Rule Engine · Preview Every Move · Built-In Undo Log
          </p>
          <h1 className="mt-1 text-xl font-bold tracking-tight text-[#0F172A] sm:text-2xl">
            Google Drive Organizer
          </h1>
        </div>

        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:gap-2.5">
          <button
            type="button"
            onClick={handleExportDriveScript}
            className="inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-4 text-xs font-semibold text-[#0F172A] transition-colors hover:bg-[#F8FAFC] whitespace-nowrap shrink-0 sm:h-10 sm:w-auto"
          >
            <Code2 className="h-4 w-4 text-[#1E5641]" />
            <span>
              {selectedCount > 0 ? 'Export Plan as Script (.gs)' : 'Export Standalone Script (.gs)'}
            </span>
          </button>
          <button
            type="button"
            disabled={isScanning}
            onClick={() => void handleScanDrive()}
            className="inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-lg bg-[#1E5641] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#164232] disabled:opacity-60 whitespace-nowrap shrink-0 sm:h-10 sm:w-auto"
          >
            {isScanning ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-3.5 w-3.5" />
            )}
            <span>{accessToken ? 'Scan Loose Files' : 'Sign in & Scan Drive'}</span>
          </button>
        </div>
      </div>

      {progressNote && (
        <div className="flex items-center gap-3 rounded-xl border border-[#CBE4D7] bg-[#EFF7F3] px-5 py-3.5 text-sm text-[#164232]">
          <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
          <span className="truncate font-medium">{progressNote}</span>
        </div>
      )}

      {scanError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-xs text-[#B91C1C]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{scanError}</span>
        </div>
      )}

      {/* Configuration Row */}
      <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-xl border border-[#E2E8F0] bg-white p-4 sm:p-6 lg:col-span-5">
          <h2 className="text-base font-semibold text-[#0F172A]">
            1. Folder &amp; Strategy
          </h2>

          <div>
            <label htmlFor="drive-source-folder" className="block text-xs font-semibold text-[#334155]">
              Source Folder to Scan
            </label>
            <select
              id="drive-source-folder"
              value={selectedFolderId}
              onChange={(e) => {
                setSelectedFolderId(e.target.value);
                setFiles([]);
                setPlan([]);
                setScanError(null);
              }}
              disabled={!accessToken}
              className="mt-1.5 h-11 w-full rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-3 text-sm text-[#0F172A] focus:border-[#1E5641] focus:bg-white focus:outline-none disabled:opacity-60 sm:h-10"
            >
              <option value="root">My Drive (Loose Root Files)</option>
              {folders.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </select>
            {!accessToken && (
              <p className="mt-1.5 text-[11px] text-[#64748B]">
                Sign in with Google to scan folders directly, or configure rules and click Export Standalone Script (.gs).
              </p>
            )}
          </div>

          <div>
            <span className="block text-xs font-semibold text-[#334155]">
              Organization Strategy
            </span>
            <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {(Object.keys(STRATEGY_META) as DriveStrategy[]).map((key) => {
                const active = strategy === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setStrategy(key)}
                    className={`min-h-[44px] rounded-lg border px-3 py-2 text-left text-xs font-semibold transition-colors sm:min-h-0 ${
                      active
                        ? 'border-[#1E5641] bg-[#EFF7F3] text-[#164232]'
                        : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    {STRATEGY_META[key].label}
                  </button>
                );
              })}
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#64748B]">
              {STRATEGY_META[strategy].description}
            </p>
          </div>

          <div className="space-y-2 border-t border-[#F1F5F9] pt-4">
            <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-2 text-xs font-medium text-[#334155] sm:min-h-0">
              <input
                type="checkbox"
                checked={useRootPrefix}
                onChange={(e) => setUseRootPrefix(e.target.checked)}
                className="h-4 w-4 rounded accent-[#1E5641] sm:h-3.5 sm:w-3.5"
              />
              <span>Group inside a single parent archive folder</span>
            </label>
            {useRootPrefix && (
              <input
                type="text"
                value={rootFolderName}
                onChange={(e) => setRootFolderName(e.target.value)}
                placeholder="Organized Teaching Files"
                className="h-11 w-full rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-3 text-sm text-[#0F172A] focus:border-[#1E5641] focus:bg-white focus:outline-none sm:h-9"
              />
            )}
          </div>
        </div>

        {/* Keyword Rules Editor (or Summary for non-keyword strategies) */}
        <div className="flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-white p-4 sm:p-6 lg:col-span-7">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-[#0F172A]">
                2. {showRuleEditor ? 'Keyword Routing Rules' : 'Folder Mapping Preview'}
              </h2>
              {showRuleEditor && (
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setRules(DEFAULT_TEACHER_RULES)}
                    className="py-1 text-xs font-medium text-[#64748B] hover:text-[#0F172A] sm:py-0"
                  >
                    Reset Defaults
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setRules((prev) => [
                        ...prev,
                        {
                          id: `rule_${Date.now()}`,
                          keywords: '',
                          targetFolder: '',
                        },
                      ])
                    }
                    className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#CBD5E1] bg-white px-3 text-xs font-semibold text-[#0F172A] hover:bg-[#F8FAFC] whitespace-nowrap shrink-0 sm:h-8 sm:px-2.5"
                  >
                    <Plus className="h-3.5 w-3.5 text-[#1E5641]" />
                    <span>Add Rule</span>
                  </button>
                </div>
              )}
            </div>

            {showRuleEditor ? (
              <div className="mt-4 max-h-80 space-y-2.5 overflow-y-auto pr-1 sm:max-h-72 sm:space-y-2">
                <div className="hidden grid-cols-12 gap-2 px-1 text-[11px] font-semibold text-[#64748B] sm:grid">
                  <span className="col-span-6">If filename contains (comma-separated)</span>
                  <span className="col-span-5">Move to folder</span>
                  <span className="col-span-1" />
                </div>
                {rules.map((rule) => (
                  <div
                    key={rule.id}
                    className="grid grid-cols-1 gap-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-2.5 sm:grid-cols-12 sm:items-center sm:rounded-none sm:border-0 sm:bg-transparent sm:p-0"
                  >
                    <input
                      type="text"
                      value={rule.keywords}
                      onChange={(e) =>
                        setRules((prev) =>
                          prev.map((r) =>
                            r.id === rule.id ? { ...r, keywords: e.target.value } : r
                          )
                        )
                      }
                      placeholder="Keywords (e.g., quiz, exam, rubric)"
                      aria-label="Rule keywords"
                      className="h-10 rounded-lg border border-[#CBD5E1] bg-white px-2.5 text-xs text-[#0F172A] focus:border-[#1E5641] focus:outline-none sm:col-span-6 sm:h-9 sm:bg-[#F8FAFC] sm:focus:bg-white"
                    />
                    <div className="flex items-center gap-2 sm:col-span-6 sm:grid sm:grid-cols-6">
                      <input
                        type="text"
                        value={rule.targetFolder}
                        onChange={(e) =>
                          setRules((prev) =>
                            prev.map((r) =>
                              r.id === rule.id ? { ...r, targetFolder: e.target.value } : r
                            )
                          )
                        }
                        placeholder="Move to folder (e.g., Assessments)"
                        aria-label="Destination folder"
                        className="h-10 min-w-0 flex-1 rounded-lg border border-[#CBD5E1] bg-white px-2.5 text-xs text-[#0F172A] focus:border-[#1E5641] focus:outline-none sm:col-span-5 sm:h-9 sm:bg-[#F8FAFC] sm:focus:bg-white"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setRules((prev) => prev.filter((r) => r.id !== rule.id))
                        }
                        aria-label="Delete rule"
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md text-[#64748B] hover:bg-[#FEF2F2] hover:text-[#DC2626] sm:col-span-1 sm:h-9 sm:w-full"
                      >
                        <Trash2 className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : strategy === 'file_type' ? (
              <div className="mt-4 divide-y divide-[#F1F5F9] rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-1 text-xs">
                {[
                  ['Google Forms', '01 Quizzes & Google Forms'],
                  ['Google Docs / Word / Text', '02 Documents & Worksheets'],
                  ['Google Slides / PowerPoint', '03 Slide Decks'],
                  ['Google Sheets / Excel / CSV', '04 Spreadsheets & Trackers'],
                  ['PDF Files', '05 PDFs & Printable Handouts'],
                  ['Images, Audio, Video', '06 Images & Classroom Media'],
                ].map(([src, dest]) => (
                  <div
                    key={dest}
                    className="flex flex-col gap-0.5 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3"
                  >
                    <span className="text-[#475569]">{src}</span>
                    <span className="break-all font-mono font-medium text-[#0F172A]">
                      {useRootPrefix && rootFolderName.trim() ? `${rootFolderName.trim()}/` : ''}
                      {dest}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-4 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-4 text-xs leading-relaxed text-[#475569]">
                <p className="font-semibold text-[#0F172A]">How Year &amp; Unit Grouping Works</p>
                <p className="mt-1.5">
                  Reads school years like <span className="font-mono">2025</span> or{' '}
                  <span className="font-mono">2025-26</span> from each filename (falling back to the file&apos;s last modified year), and automatically creates clean subfolders when it sees terms (<span className="font-mono">Fall</span>, <span className="font-mono">Spring</span>, <span className="font-mono">Q1–Q4</span>) or units (<span className="font-mono">Unit 1</span>, <span className="font-mono">Chapter 4</span>).
                </p>
              </div>
            )}
          </div>

          <p className="mt-4 border-t border-[#F1F5F9] pt-3 text-xs text-[#64748B]">
            Rules run in top-to-bottom order locally in your browser. Zero files leave your Google Drive.
          </p>
        </div>
      </div>

      {/* Reviewed Move Preview Table */}
      <section className="rounded-xl border border-[#E2E8F0] bg-white p-4 sm:p-6">
        <div className="flex flex-col gap-3 border-b border-[#E2E8F0] pb-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-4">
          <div>
            <h2 className="text-base font-semibold text-[#0F172A]">
              3. Review Proposed Moves
            </h2>
            <p className="mt-0.5 font-mono text-xs text-[#64748B] tabular-nums">
              {plan.length} scanned · {selectedCount} selected · {uniqueDestinations} destination folder{uniqueDestinations === 1 ? '' : 's'}
            </p>
          </div>

          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:gap-2.5">
            {plan.length > 0 && (
              <div className="relative w-full sm:w-48">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#94A3B8]" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Filter files..."
                  className="h-10 w-full rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] pr-3 pl-8 text-xs text-[#0F172A] focus:border-[#1E5641] focus:bg-white focus:outline-none sm:h-9"
                />
              </div>
            )}

            {selectedCount > 0 && (
              <button
                type="button"
                onClick={handleApplyMoves}
                className="inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-lg bg-[#1E5641] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#164232] whitespace-nowrap shrink-0 sm:h-9 sm:w-auto"
              >
                <FolderInput className="h-3.5 w-3.5" />
                <span>Review &amp; Apply {selectedCount} Moves</span>
              </button>
            )}
          </div>
        </div>

        {plan.length === 0 ? (
          <div className="py-10 text-center sm:py-12">
            <FolderTree className="mx-auto h-7 w-7 text-[#94A3B8]" />
            <h3 className="mt-3 text-sm font-semibold text-[#0F172A]">
              No loose files loaded yet
            </h3>
            <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-[#64748B]">
              Click &ldquo;{accessToken ? 'Scan Loose Files' : 'Sign in & Scan Drive'}&rdquo; to preview a safe move plan for your Google Drive, or click &ldquo;Export Standalone Script (.gs)&rdquo; to run these exact rules directly inside Google Apps Script.
            </p>
          </div>
        ) : (
          <>
            {/* Mobile Card List */}
            <div className="mt-4 space-y-3 sm:hidden">
              <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-2 text-xs font-semibold text-[#334155]">
                <input
                  type="checkbox"
                  aria-label="Select all visible files"
                  checked={
                    filteredPlan.length > 0 &&
                    filteredPlan.every((m) => m.selected)
                  }
                  onChange={(e) => handleToggleAllVisible(e.target.checked)}
                  className="h-4 w-4 rounded accent-[#1E5641]"
                />
                <span>Select all visible ({filteredPlan.length})</span>
              </label>

              {filteredPlan.map((item) => (
                <div
                  key={item.fileId}
                  className="space-y-2.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3.5"
                >
                  <label className="flex items-start gap-2.5">
                    <input
                      type="checkbox"
                      checked={item.selected}
                      onChange={(e) =>
                        setPlan((prev) =>
                          prev.map((m) =>
                            m.fileId === item.fileId
                              ? { ...m, selected: e.target.checked }
                              : m
                          )
                        )
                      }
                      className="mt-0.5 h-4 w-4 shrink-0 rounded accent-[#1E5641]"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="break-words text-xs font-semibold text-[#0F172A]">
                        {item.fileName}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#64748B]">
                        {getFriendlyFileTypeLabel(item.mimeType, item.fileName)} · From{' '}
                        {item.currentFolderName}
                      </p>
                    </div>
                  </label>
                  <div>
                    <label className="block text-[11px] font-medium text-[#64748B]">
                      Destination Folder Path
                    </label>
                    <input
                      type="text"
                      value={item.targetFolderPath}
                      onChange={(e) =>
                        setPlan((prev) =>
                          prev.map((m) =>
                            m.fileId === item.fileId
                              ? { ...m, targetFolderPath: e.target.value }
                              : m
                          )
                        )
                      }
                      className="mt-1 h-10 w-full rounded-md border border-[#CBD5E1] bg-white px-2.5 font-mono text-xs text-[#0F172A] focus:border-[#1E5641] focus:outline-none"
                    />
                    <p className="mt-1 text-[11px] text-[#64748B]">{item.reason}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="mt-4 hidden overflow-x-auto sm:block">
              <table className="w-full min-w-[680px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E2E8F0] text-[11px] font-semibold text-[#64748B]">
                    <th className="w-10 py-2.5 pr-2">
                      <input
                        type="checkbox"
                        aria-label="Select all visible files"
                        checked={
                          filteredPlan.length > 0 &&
                          filteredPlan.every((m) => m.selected)
                        }
                        onChange={(e) => handleToggleAllVisible(e.target.checked)}
                        className="h-3.5 w-3.5 rounded accent-[#1E5641]"
                      />
                    </th>
                    <th className="py-2.5 pr-4">File</th>
                    <th className="py-2.5 pr-4">Destination Folder Path (Editable)</th>
                    <th className="py-2.5">Matched Rule</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9]">
                  {filteredPlan.map((item) => (
                    <tr key={item.fileId} className="hover:bg-[#F8FAFC]">
                      <td className="py-2.5 pr-2 align-middle">
                        <input
                          type="checkbox"
                          checked={item.selected}
                          onChange={(e) =>
                            setPlan((prev) =>
                              prev.map((m) =>
                                m.fileId === item.fileId
                                  ? { ...m, selected: e.target.checked }
                                  : m
                              )
                            )
                          }
                          className="h-3.5 w-3.5 rounded accent-[#1E5641]"
                        />
                      </td>
                      <td className="max-w-xs py-2.5 pr-4 align-middle">
                        <p className="truncate font-medium text-[#0F172A]">{item.fileName}</p>
                        <p className="text-[11px] text-[#64748B]">
                          {getFriendlyFileTypeLabel(item.mimeType, item.fileName)} · From{' '}
                          {item.currentFolderName}
                        </p>
                      </td>
                      <td className="py-2.5 pr-4 align-middle">
                        <input
                          type="text"
                          value={item.targetFolderPath}
                          onChange={(e) =>
                            setPlan((prev) =>
                              prev.map((m) =>
                                m.fileId === item.fileId
                                  ? { ...m, targetFolderPath: e.target.value }
                                  : m
                              )
                            )
                          }
                          className="h-8 w-full min-w-[220px] rounded-md border border-[#E2E8F0] bg-white px-2.5 font-mono text-xs text-[#0F172A] focus:border-[#1E5641] focus:outline-none"
                        />
                      </td>
                      <td className="py-2.5 align-middle text-[#475569]">{item.reason}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>

      {/* Undo Rollback Log */}
      <section className="rounded-xl border border-[#E2E8F0] bg-white p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-4">
          <div>
            <h2 className="text-base font-semibold text-[#0F172A]">
              Undo Rollback History
            </h2>
            <p className="mt-0.5 text-xs text-[#64748B]">
              Every Drive organization run is recorded locally in your browser so you can restore original folders in one click.
            </p>
          </div>
          <span className="font-mono text-xs text-[#64748B] tabular-nums">
            {undoRuns.length} run{undoRuns.length === 1 ? '' : 's'}
          </span>
        </div>

        {undoRuns.length === 0 ? (
          <p className="py-6 text-center text-xs text-[#64748B]">
            No organization runs applied yet. Applied moves will appear here with one-click undo.
          </p>
        ) : (
          <div className="mt-3 divide-y divide-[#F1F5F9]">
            {undoRuns.map((run) => (
              <div
                key={run.runId}
                className="flex flex-wrap items-center justify-between gap-3 py-3"
              >
                <div>
                  <p className="text-sm font-medium text-[#0F172A]">
                    {run.strategyLabel}
                  </p>
                  <p className="text-xs text-[#64748B]">
                    <span className="font-mono tabular-nums">{run.movedCount}</span> files ·{' '}
                    <span className="font-mono tabular-nums">
                      {new Date(run.timestamp).toLocaleString()}
                    </span>{' '}
                    ·{' '}
                    <span
                      className={
                        run.status === 'applied'
                          ? 'font-semibold text-[#16A34A]'
                          : 'font-medium text-[#64748B]'
                      }
                    >
                      {run.status === 'applied' ? 'Applied' : 'Reverted'}
                    </span>
                  </p>
                </div>

                {run.status === 'applied' && (
                  <button
                    type="button"
                    onClick={() => handleUndoRun(run)}
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3 text-xs font-semibold text-[#0F172A] hover:bg-[#F8FAFC] whitespace-nowrap shrink-0"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Undo Run</span>
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
