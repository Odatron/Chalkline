import React, { useCallback, useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  LayoutGrid,
  FileQuestion,
  Presentation,
  FolderTree,
  GraduationCap,
  Code2,
  LogOut,
  Menu,
  X,
  CheckCircle2,
  AlertCircle,
  Info,
  ExternalLink,
  ShieldCheck,
} from 'lucide-react';
import { initAuth, googleSignIn, logout } from './lib/googleAuth';
import { GoogleSignInButton } from './components/GoogleSignInButton';
import { ConfirmActionModal } from './components/ConfirmActionModal';
import { ScriptDrawerModal } from './components/ScriptDrawerModal';
import { OverviewView } from './components/OverviewView';
import { QuizBuilderView } from './components/QuizBuilderView';
import { SlidesBuilderView } from './components/SlidesBuilderView';
import { DriveOrganizerView } from './components/DriveOrganizerView';
import { ClassroomBuilderView } from './components/ClassroomBuilderView';
import { ScriptLibraryView } from './components/ScriptLibraryView';
import type {
  ActiveSection,
  ConfirmActionConfig,
  CreatedQuizLink,
  CreatedSlidesLink,
  DriveUndoRun,
  GeneratedScript,
  ParsedDocument,
  ToastMessage,
} from './types';

const UNDO_STORAGE_KEY = 'chalkline_drive_undo_runs_v1';
const SCRIPTS_STORAGE_KEY = 'chalkline_saved_scripts_v1';

const NAV_ITEMS: Array<{
  id: ActiveSection;
  label: string;
  breadcrumb: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'overview', label: 'Overview', breadcrumb: 'Overview', icon: LayoutGrid },
  { id: 'quiz', label: 'Quiz Builder', breadcrumb: 'Quiz Builder', icon: FileQuestion },
  { id: 'slides', label: 'Slides Builder', breadcrumb: 'Slides Builder', icon: Presentation },
  { id: 'drive', label: 'Drive Organizer', breadcrumb: 'Drive Organizer', icon: FolderTree },
  { id: 'classroom', label: 'Classroom Builder', breadcrumb: 'Classroom Builder', icon: GraduationCap },
  { id: 'scripts', label: 'Script Library', breadcrumb: 'Script Library', icon: Code2 },
];

function loadJsonStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeSection, setActiveSection] = useState<ActiveSection>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // In-memory Google Workspace auth session (never persists OAuth tokens to storage)
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Routed document & link bridges between studio views
  const [lastUploadedDoc, setLastUploadedDoc] = useState<ParsedDocument | null>(null);
  const [incomingQuizDoc, setIncomingQuizDoc] = useState<ParsedDocument | null>(null);
  const [incomingSlidesDoc, setIncomingSlidesDoc] = useState<ParsedDocument | null>(null);
  const [incomingClassroomDoc, setIncomingClassroomDoc] = useState<ParsedDocument | null>(null);
  const [draftBadges, setDraftBadges] = useState<
    Partial<Record<'quiz' | 'slides' | 'drive' | 'classroom', string | null>>
  >({});
  const [createdQuizzes, setCreatedQuizzes] = useState<CreatedQuizLink[]>([]);
  const [createdSlides, setCreatedSlides] = useState<CreatedSlidesLink[]>([]);
  const [pendingClassroomQuiz, setPendingClassroomQuiz] = useState<CreatedQuizLink | null>(null);
  const [pendingClassroomSlides, setPendingClassroomSlides] = useState<CreatedSlidesLink | null>(null);

  const handleQuizBadge = useCallback(
    (badge: string | null) => setDraftBadges((prev) => (prev.quiz === badge ? prev : { ...prev, quiz: badge })),
    []
  );
  const handleSlidesBadge = useCallback(
    (badge: string | null) => setDraftBadges((prev) => (prev.slides === badge ? prev : { ...prev, slides: badge })),
    []
  );
  const handleDriveBadge = useCallback(
    (badge: string | null) => setDraftBadges((prev) => (prev.drive === badge ? prev : { ...prev, drive: badge })),
    []
  );
  const handleClassroomBadge = useCallback(
    (badge: string | null) =>
      setDraftBadges((prev) => (prev.classroom === badge ? prev : { ...prev, classroom: badge })),
    []
  );

  // Non-sensitive local workspace logs (Drive rollback manifest & saved .gs scripts)
  const [undoRuns, setUndoRuns] = useState<DriveUndoRun[]>(() =>
    loadJsonStorage<DriveUndoRun[]>(UNDO_STORAGE_KEY, [])
  );
  const [scripts, setScripts] = useState<GeneratedScript[]>(() =>
    loadJsonStorage<GeneratedScript[]>(SCRIPTS_STORAGE_KEY, [])
  );

  // Global confirmation modal & Apps Script slide-over drawer
  const [confirmConfig, setConfirmConfig] = useState<ConfirmActionConfig | null>(null);
  const [scriptDrawer, setScriptDrawer] = useState<{
    isOpen: boolean;
    title: string;
    category: 'quiz' | 'slides' | 'drive' | 'classroom';
    summary: string;
    code: string;
  }>({
    isOpen: false,
    title: '',
    category: 'quiz',
    summary: '',
    code: '',
  });

  // Toast notifications
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const pushToast = useCallback(
    (
      type: 'success' | 'error' | 'info',
      title: string,
      detail?: string,
      linkUrl?: string,
      linkLabel?: string
    ) => {
      const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, type, title, detail, linkUrl, linkLabel }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 6500);
    },
    []
  );

  useEffect(() => {
    const unsubscribe = initAuth(
      (authedUser, token) => {
        setUser(authedUser);
        setAccessToken(token);
      },
      () => {
        setUser(null);
        setAccessToken(null);
      }
    );
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(UNDO_STORAGE_KEY, JSON.stringify(undoRuns));
    } catch {
      // ignore storage quota errors
    }
  }, [undoRuns]);

  useEffect(() => {
    try {
      localStorage.setItem(SCRIPTS_STORAGE_KEY, JSON.stringify(scripts));
    } catch {
      // ignore storage quota errors
    }
  }, [scripts]);

  const handleSignIn = async () => {
    setIsLoggingIn(true);
    try {
      const result = await googleSignIn();
      setUser(result.user);
      setAccessToken(result.accessToken);
      pushToast(
        'success',
        'Google Workspace connected',
        'Direct sync is now active for Quizzes, Slides, Drive organization, and Classroom.'
      );
    } catch (err) {
      pushToast(
        'error',
        'Google sign-in canceled or failed',
        err instanceof Error
          ? err.message
          : 'You can still generate and export Google Apps Scripts (.gs) without signing in.'
      );
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    setUser(null);
    setAccessToken(null);
    pushToast('info', 'Signed out of Google Workspace', 'In-memory access token cleared.');
  };

  const handleRouteDocument = (
    doc: ParsedDocument,
    target: 'quiz' | 'slides' | 'classroom'
  ) => {
    setLastUploadedDoc(doc);
    if (target === 'quiz') {
      setIncomingQuizDoc(doc);
      setActiveSection('quiz');
      pushToast(
        'info',
        `Interpreted "${doc.fileName}"`,
        `${doc.summary} Opening Quiz Builder to draft for your review.`
      );
    } else if (target === 'slides') {
      setIncomingSlidesDoc(doc);
      setActiveSection('slides');
      pushToast(
        'info',
        `Interpreted "${doc.fileName}"`,
        `${doc.summary} Opening Slides Builder to draft for your review.`
      );
    } else {
      setIncomingClassroomDoc(doc);
      setActiveSection('classroom');
      pushToast(
        'info',
        `Interpreted "${doc.fileName}"`,
        `${doc.summary} Opening Classroom Builder to draft for your review.`
      );
    }
  };

  const handleOpenScriptDrawer = (payload: {
    title: string;
    category: 'quiz' | 'slides' | 'drive' | 'classroom';
    summary: string;
    code: string;
  }) => {
    setScriptDrawer({ isOpen: true, ...payload });
  };

  const handleSaveCurrentScript = () => {
    const record: GeneratedScript = {
      id: `script_${Date.now()}`,
      title: scriptDrawer.title,
      category: scriptDrawer.category,
      summary: scriptDrawer.summary,
      code: scriptDrawer.code,
      createdAt: new Date().toISOString(),
    };
    setScripts((prev) => [record, ...prev]);
    pushToast('success', 'Saved to Script Library', `"${record.title}" is archived locally.`);
  };

  const handleRecordUndoRun = (run: DriveUndoRun) => {
    setUndoRuns((prev) => [run, ...prev]);
  };

  const handleMarkRunReverted = (runId: string) => {
    setUndoRuns((prev) =>
      prev.map((r) =>
        r.runId === runId
          ? { ...r, status: 'reverted', revertedAt: new Date().toISOString() }
          : r
      )
    );
  };

  const activeNavMeta =
    NAV_ITEMS.find((item) => item.id === activeSection) || NAV_ITEMS[0];

  const SidebarContent = (
    <div className="flex h-full flex-col justify-between">
      <div>
        <div className="flex h-16 items-center border-b border-[#E4DDD0] px-6">
          <button
            type="button"
            onClick={() => {
              setActiveSection('overview');
              setMobileNavOpen(false);
            }}
            className="font-editorial text-xl font-semibold tracking-tight text-[#1C242B] whitespace-nowrap shrink-0"
          >
            Chalkline
          </button>
        </div>

        <nav className="space-y-1 px-3 py-5" aria-label="Workspace navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveSection(item.id);
                  setMobileNavOpen(false);
                }}
                className={`flex h-10 w-full items-center justify-between rounded-lg px-3 text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#EBF3EF] font-semibold text-[#235342]'
                    : 'text-[#5A6570] hover:bg-[#EAE3D7] hover:text-[#1C242B]'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      active ? 'text-[#2D6A54]' : 'text-[#5A6570]'
                    }`}
                  />
                  <span>{item.label}</span>
                </span>
                {item.id === 'quiz' && draftBadges.quiz && (
                  <span className="font-mono text-[11px] font-medium text-[#2D6A54] tabular-nums">
                    {draftBadges.quiz}
                  </span>
                )}
                {item.id === 'slides' && draftBadges.slides && (
                  <span className="font-mono text-[11px] font-medium text-[#2D6A54] tabular-nums">
                    {draftBadges.slides}
                  </span>
                )}
                {item.id === 'classroom' && draftBadges.classroom && (
                  <span className="font-mono text-[11px] font-medium text-[#2D6A54] tabular-nums">
                    {draftBadges.classroom}
                  </span>
                )}
                {item.id === 'drive' &&
                  (draftBadges.drive ? (
                    <span className="font-mono text-[11px] font-medium text-[#2D6A54] tabular-nums">
                      {draftBadges.drive}
                    </span>
                  ) : undoRuns.some((r) => r.status === 'applied') ? (
                    <span className="font-mono text-[11px] text-[#2D6A54] tabular-nums">
                      {undoRuns.filter((r) => r.status === 'applied').length}
                    </span>
                  ) : null)}
                {item.id === 'scripts' && scripts.length > 0 && (
                  <span className="font-mono text-[11px] text-[#5A6570] tabular-nums">
                    {scripts.length}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-[#E4DDD0] px-5 py-4">
        <div className="flex items-start gap-2.5 text-xs leading-relaxed text-[#5A6570]">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#2D6A54]" />
          <div>
            <p className="font-semibold text-[#1C242B]">Zero Student Data</p>
            <p className="mt-0.5 text-[11px]">
              No rosters, quiz responses, or student PII are ever requested or stored.
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#FAF8F4] text-[#1C242B]">
      {/* Fixed Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-[#E4DDD0] bg-[#F2EDE4] lg:block">
        <div className="sticky top-0 h-screen">{SidebarContent}</div>
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#1C242B]/40"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative z-10 w-64 border-r border-[#E4DDD0] bg-[#F2EDE4]">
            <button
              type="button"
              onClick={() => setMobileNavOpen(false)}
              aria-label="Close navigation menu"
              className="absolute top-3.5 right-3 flex h-9 w-9 items-center justify-center rounded-lg text-[#5A6570] hover:bg-[#EAE3D7]"
            >
              <X className="h-4 w-4" />
            </button>
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-6 border-b border-[#E4DDD0] bg-[#FAF8F4]/95 px-6 backdrop-blur-xs">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation menu"
              className="flex h-10 w-10 items-center justify-center rounded-lg text-[#1C242B] hover:bg-[#F2EDE4] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>

            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-2 text-sm text-[#5A6570] whitespace-nowrap"
            >
              <span className="hidden sm:inline">Workspace</span>
              <span className="hidden sm:inline" aria-hidden="true">
                /
              </span>
              <span className="font-semibold text-[#1C242B]">
                {activeNavMeta.breadcrumb}
              </span>
            </nav>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {accessToken && user ? (
              <div className="flex items-center gap-3">
                <div className="hidden text-right sm:block">
                  <p className="max-w-[180px] truncate text-xs font-semibold text-[#1C242B]">
                    {user.displayName || user.email}
                  </p>
                  <p className="text-[11px] text-[#2D6A54]">Google Connected</p>
                </div>
                <button
                  type="button"
                  onClick={() => void handleLogout()}
                  className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#D7CFC1] bg-white px-3.5 text-xs font-semibold text-[#1C242B] transition-colors hover:bg-[#F2EDE4] whitespace-nowrap shrink-0"
                >
                  <LogOut className="h-3.5 w-3.5 text-[#5A6570]" />
                  <span>Sign Out</span>
                </button>
              </div>
            ) : (
              <GoogleSignInButton
                onClick={() => void handleSignIn()}
                disabled={isLoggingIn}
                label={isLoggingIn ? 'Connecting...' : 'Sign in with Google'}
              />
            )}
          </div>
        </header>

        <main className="flex-1 px-6 py-8 sm:px-8 lg:px-10">
          {lastUploadedDoc &&
            (activeSection === 'quiz' ||
              activeSection === 'slides' ||
              activeSection === 'classroom') && (
              <div className="mx-auto mb-6 flex max-w-6xl flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E4DDD0] bg-white px-4 py-3 text-xs">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-[#1C242B]">
                    AI interpreted &ldquo;{lastUploadedDoc.fileName}&rdquo;
                    <span className="ml-2 font-mono font-normal text-[#5A6570]">
                      {lastUploadedDoc.fileType}
                    </span>
                  </p>
                  <p className="truncate text-[#5A6570]">{lastUploadedDoc.summary}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <span className="text-[11px] text-[#5A6570]">Also draft as:</span>
                  {activeSection !== 'quiz' && (
                    <button
                      type="button"
                      onClick={() => handleRouteDocument(lastUploadedDoc, 'quiz')}
                      className="rounded-md border border-[#D7CFC1] bg-[#FAF8F4] px-2.5 py-1 text-xs font-semibold text-[#1C242B] hover:border-[#2D6A54] hover:bg-white whitespace-nowrap"
                    >
                      Google Quiz
                    </button>
                  )}
                  {activeSection !== 'slides' && (
                    <button
                      type="button"
                      onClick={() => handleRouteDocument(lastUploadedDoc, 'slides')}
                      className="rounded-md border border-[#D7CFC1] bg-[#FAF8F4] px-2.5 py-1 text-xs font-semibold text-[#1C242B] hover:border-[#2D6A54] hover:bg-white whitespace-nowrap"
                    >
                      Google Slides
                    </button>
                  )}
                  {activeSection !== 'classroom' && (
                    <button
                      type="button"
                      onClick={() => handleRouteDocument(lastUploadedDoc, 'classroom')}
                      className="rounded-md border border-[#D7CFC1] bg-[#FAF8F4] px-2.5 py-1 text-xs font-semibold text-[#1C242B] hover:border-[#2D6A54] hover:bg-white whitespace-nowrap"
                    >
                      Classroom
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setLastUploadedDoc(null)}
                    aria-label="Dismiss uploaded file bar"
                    className="ml-1 text-[#5A6570] hover:text-[#1C242B]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}

          {activeSection === 'overview' && (
            <OverviewView
              isConnected={Boolean(accessToken)}
              onNavigate={setActiveSection}
              draftBadges={draftBadges}
              undoRuns={undoRuns}
              scripts={scripts}
              createdQuizzes={createdQuizzes}
              createdSlides={createdSlides}
            />
          )}

          {/* Keep core studio views mounted so switching tools never loses generated previews or edits */}
          <div className={activeSection === 'quiz' ? '' : 'hidden'}>
            <QuizBuilderView
              accessToken={accessToken}
              onRequestSignIn={() => void handleSignIn()}
              incomingDoc={incomingQuizDoc}
              onConsumeIncomingDoc={() => setIncomingQuizDoc(null)}
              onDocumentLoaded={setLastUploadedDoc}
              onOpenScript={handleOpenScriptDrawer}
              onRequestConfirm={setConfirmConfig}
              onQuizCreated={(link) => setCreatedQuizzes((prev) => [link, ...prev])}
              onSendQuizToClassroom={(link) => {
                setPendingClassroomQuiz(link);
                setActiveSection('classroom');
              }}
              onDraftBadgeChange={handleQuizBadge}
              onToast={pushToast}
            />
          </div>

          <div className={activeSection === 'slides' ? '' : 'hidden'}>
            <SlidesBuilderView
              accessToken={accessToken}
              onRequestSignIn={() => void handleSignIn()}
              incomingDoc={incomingSlidesDoc}
              onConsumeIncomingDoc={() => setIncomingSlidesDoc(null)}
              onDocumentLoaded={setLastUploadedDoc}
              onOpenScript={handleOpenScriptDrawer}
              onRequestConfirm={setConfirmConfig}
              onSlidesCreated={(link) => setCreatedSlides((prev) => [link, ...prev])}
              onSendSlidesToClassroom={(link) => {
                setPendingClassroomSlides(link);
                setActiveSection('classroom');
              }}
              onDraftBadgeChange={handleSlidesBadge}
              onToast={pushToast}
            />
          </div>

          <div className={activeSection === 'drive' ? '' : 'hidden'}>
            <DriveOrganizerView
              accessToken={accessToken}
              onRequestSignIn={() => void handleSignIn()}
              undoRuns={undoRuns}
              onRecordUndoRun={handleRecordUndoRun}
              onMarkRunReverted={handleMarkRunReverted}
              onOpenScript={handleOpenScriptDrawer}
              onRequestConfirm={setConfirmConfig}
              onDraftBadgeChange={handleDriveBadge}
              onToast={pushToast}
            />
          </div>

          <div className={activeSection === 'classroom' ? '' : 'hidden'}>
            <ClassroomBuilderView
              accessToken={accessToken}
              onRequestSignIn={() => void handleSignIn()}
              incomingDoc={incomingClassroomDoc}
              onConsumeIncomingDoc={() => setIncomingClassroomDoc(null)}
              onDocumentLoaded={setLastUploadedDoc}
              createdQuizzes={createdQuizzes}
              pendingQuizLink={pendingClassroomQuiz}
              onConsumePendingQuizLink={() => setPendingClassroomQuiz(null)}
              pendingSlidesLink={pendingClassroomSlides}
              onConsumePendingSlidesLink={() => setPendingClassroomSlides(null)}
              onOpenScript={handleOpenScriptDrawer}
              onRequestConfirm={setConfirmConfig}
              onDraftBadgeChange={handleClassroomBadge}
              onToast={pushToast}
            />
          </div>

          {activeSection === 'scripts' && (
            <ScriptLibraryView
              scripts={scripts}
              onDeleteScript={(id) =>
                setScripts((prev) => prev.filter((s) => s.id !== id))
              }
              onNavigate={setActiveSection}
            />
          )}
        </main>
      </div>

      {/* Global Confirmation Modal (Mandatory for Workspace Mutations) */}
      <ConfirmActionModal
        config={confirmConfig}
        onClose={() => setConfirmConfig(null)}
      />

      {/* Global Apps Script (.gs) Drawer */}
      <ScriptDrawerModal
        isOpen={scriptDrawer.isOpen}
        title={scriptDrawer.title}
        category={scriptDrawer.category}
        summary={scriptDrawer.summary}
        code={scriptDrawer.code}
        onClose={() => setScriptDrawer((prev) => ({ ...prev, isOpen: false }))}
        onSaveToLibrary={handleSaveCurrentScript}
      />

      {/* Toast Stack */}
      {toasts.length > 0 && (
        <div
          aria-live="polite"
          className="fixed right-5 bottom-5 z-50 flex w-full max-w-sm flex-col gap-2.5"
        >
          {toasts.map((t) => (
            <div
              key={t.id}
              className="flex items-start gap-3 rounded-xl border border-[#E4DDD0] bg-white p-4 shadow-lg"
            >
              {t.type === 'success' ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1F7A4C]" />
              ) : t.type === 'error' ? (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#B83232]" />
              ) : (
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#2D6A54]" />
              )}
              <div className="min-w-0 flex-1 text-xs">
                <p className="font-semibold text-[#1C242B]">{t.title}</p>
                {t.detail && (
                  <p className="mt-0.5 leading-relaxed text-[#5A6570]">{t.detail}</p>
                )}
                {t.linkUrl && (
                  <a
                    href={t.linkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1.5 inline-flex items-center gap-1 font-semibold text-[#2D6A54] hover:underline"
                  >
                    <span>{t.linkLabel || 'Open link'}</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
              <button
                type="button"
                onClick={() => setToasts((prev) => prev.filter((item) => item.id !== t.id))}
                aria-label="Dismiss notification"
                className="text-[#5A6570] hover:text-[#1C242B]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
