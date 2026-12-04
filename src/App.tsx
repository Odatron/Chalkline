import React, { useCallback, useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  AlertCircle,
  CheckCircle2,
  Code2,
  ExternalLink,
  FolderTree,
  Info,
  Layers,
  LogOut,
  Menu,
  ShieldCheck,
  X,
} from 'lucide-react';
import { ConfirmActionModal } from './components/ConfirmActionModal';
import { ContentStudioView } from './components/ContentStudioView';
import { DriveOrganizerView } from './components/DriveOrganizerView';
import { GoogleSignInButton } from './components/GoogleSignInButton';
import { ScriptDrawerModal } from './components/ScriptDrawerModal';
import { ScriptLibraryView } from './components/ScriptLibraryView';
import { googleSignIn, initAuth, logout } from './lib/googleAuth';
import { isSafeHttpUrl } from './lib/googleWorkspace';
import type {
  ActiveSection,
  ConfirmActionConfig,
  CreatedQuizLink,
  DriveUndoRun,
  GeneratedScript,
  ScriptCategory,
  ToastMessage,
} from './types';

const UNDO_STORAGE_KEY = 'chalkline_drive_undo_runs_v2';
const SCRIPTS_STORAGE_KEY = 'chalkline_saved_scripts_v2';

const NAV_ITEMS: Array<{
  id: ActiveSection;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'studio', label: 'Content Studio', shortLabel: 'Studio', icon: Layers },
  { id: 'drive', label: 'Drive Organizer', shortLabel: 'Drive', icon: FolderTree },
  { id: 'scripts', label: 'Saved Scripts', shortLabel: 'Scripts', icon: Code2 },
];

function loadJsonArrayStorage<T>(key: string): T[] {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [activeSection, setActiveSection] = useState<ActiveSection>('studio');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Strictly in-memory Google Workspace OAuth session
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const [, setCreatedQuizzes] = useState<CreatedQuizLink[]>([]);

  const [undoRuns, setUndoRuns] = useState<DriveUndoRun[]>(() =>
    loadJsonArrayStorage<DriveUndoRun>(UNDO_STORAGE_KEY)
  );
  const [scripts, setScripts] = useState<GeneratedScript[]>(() =>
    loadJsonArrayStorage<GeneratedScript>(SCRIPTS_STORAGE_KEY)
  );

  const [confirmConfig, setConfirmConfig] = useState<ConfirmActionConfig | null>(null);
  const [scriptDrawer, setScriptDrawer] = useState<{
    isOpen: boolean;
    title: string;
    category: ScriptCategory;
    summary: string;
    code: string;
  }>({
    isOpen: false,
    title: '',
    category: 'quiz',
    summary: '',
    code: '',
  });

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
      }, 6000);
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
      // ignore quota errors
    }
  }, [undoRuns]);

  useEffect(() => {
    try {
      localStorage.setItem(SCRIPTS_STORAGE_KEY, JSON.stringify(scripts));
    } catch {
      // ignore quota errors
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
        'Direct Google Forms quiz sync, Drive file import, and Drive organization are ready.'
      );
    } catch (err) {
      pushToast(
        'error',
        'Google sign-in canceled or unavailable',
        err instanceof Error
          ? err.message
          : 'You can still build prompts, export Apps Scripts (.gs), and download printable handouts without signing in.'
      );
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    setUser(null);
    setAccessToken(null);
    pushToast('info', 'Signed out of Google', 'In-memory access token cleared.');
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
    pushToast('success', 'Saved to Script Library', `"${record.title}" is stored locally.`);
  };

  const activeNavMeta = NAV_ITEMS.find((item) => item.id === activeSection) || NAV_ITEMS[0];

  const SidebarContent = (
    <div className="flex h-full flex-col justify-between">
      <div>
        <div className="flex h-16 items-center border-b border-[#E2E8F0] px-6">
          <button
            type="button"
            onClick={() => {
              setActiveSection('studio');
              setMobileNavOpen(false);
            }}
            className="text-lg font-bold tracking-tight text-[#0F172A] whitespace-nowrap shrink-0"
          >
            Chalkline
          </button>
        </div>

        <nav className="space-y-1 px-3 py-5" aria-label="Primary navigation">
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
                    ? 'bg-[#EFF7F3] font-semibold text-[#164232]'
                    : 'text-[#475569] hover:bg-[#E2E8F0]/60 hover:text-[#0F172A]'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      active ? 'text-[#1E5641]' : 'text-[#64748B]'
                    }`}
                  />
                  <span>{item.label}</span>
                </span>
                {item.id === 'scripts' && scripts.length > 0 && (
                  <span className="font-mono text-[11px] text-[#64748B] tabular-nums">
                    {scripts.length}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-[#E2E8F0] px-5 py-4">
        <div className="flex items-start gap-2.5 text-xs leading-relaxed text-[#475569]">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#1E5641]" />
          <div>
            <p className="font-semibold text-[#0F172A]">Zero Student Data</p>
            <p className="mt-0.5 text-[11px] text-[#64748B]">
              Runs locally in your browser with no paid API keys, no rosters, and no student responses.
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-62 shrink-0 border-r border-[#E2E8F0] bg-[#F1F5F9] lg:block">
        <div className="sticky top-0 h-screen">{SidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#0F172A]/40"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative z-10 w-64 border-r border-[#E2E8F0] bg-[#F1F5F9]">
            <button
              type="button"
              onClick={() => setMobileNavOpen(false)}
              aria-label="Close navigation menu"
              className="absolute top-3.5 right-3 flex h-9 w-9 items-center justify-center rounded-lg text-[#64748B] hover:bg-[#E2E8F0]"
            >
              <X className="h-4 w-4" />
            </button>
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-[#E2E8F0] bg-[#F8FAFC]/95 px-4 backdrop-blur-xs sm:px-6 lg:h-16 lg:gap-8">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation menu"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-[#0F172A] hover:bg-[#E2E8F0]/60 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>

            <nav
              aria-label="Breadcrumb"
              className="flex min-w-0 items-center gap-2 text-sm text-[#64748B] whitespace-nowrap"
            >
              <span className="font-bold tracking-tight text-[#0F172A] lg:font-normal lg:text-[#64748B]">
                Chalkline
              </span>
              <span className="hidden sm:inline" aria-hidden="true">
                /
              </span>
              <span className="hidden truncate font-semibold text-[#0F172A] sm:inline">
                {activeNavMeta.label}
              </span>
            </nav>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {accessToken && user ? (
              <div className="flex items-center gap-2.5 sm:gap-3">
                <div className="hidden text-right sm:block">
                  <p className="max-w-[180px] truncate text-xs font-semibold text-[#0F172A]">
                    {user.displayName || user.email}
                  </p>
                  <p className="text-[11px] text-[#1E5641]">Google Connected</p>
                </div>
                <button
                  type="button"
                  onClick={() => void handleLogout()}
                  className="inline-flex h-10 items-center gap-1.5 sm:gap-2 rounded-lg border border-[#CBD5E1] bg-white px-3 sm:px-3.5 text-xs font-semibold text-[#0F172A] transition-colors hover:bg-[#F1F5F9] whitespace-nowrap shrink-0"
                >
                  <LogOut className="h-3.5 w-3.5 text-[#64748B]" />
                  <span>Sign Out</span>
                </button>
              </div>
            ) : (
              <GoogleSignInButton
                onClick={() => void handleSignIn()}
                disabled={isLoggingIn}
                label={isLoggingIn ? 'Connecting...' : 'Sign in with Google'}
                mobileLabel={isLoggingIn ? 'Connecting...' : 'Sign in'}
              />
            )}
          </div>
        </header>

        <main className="flex-1 px-4 pt-5 pb-24 sm:px-6 sm:pt-7 lg:px-10 lg:py-8">
          {/* Keep Content Studio and Drive Organizer mounted so switching tabs preserves work */}
          <div className={activeSection === 'studio' ? '' : 'hidden'}>
            <ContentStudioView
              accessToken={accessToken}
              onRequestSignIn={() => void handleSignIn()}
              onOpenScript={(payload) => setScriptDrawer({ isOpen: true, ...payload })}
              onRequestConfirm={setConfirmConfig}
              onQuizCreated={(link) => setCreatedQuizzes((prev) => [link, ...prev])}
              onToast={pushToast}
            />
          </div>

          <div className={activeSection === 'drive' ? '' : 'hidden'}>
            <DriveOrganizerView
              accessToken={accessToken}
              onRequestSignIn={() => void handleSignIn()}
              undoRuns={undoRuns}
              onRecordUndoRun={(run) => setUndoRuns((prev) => [run, ...prev])}
              onMarkRunReverted={(runId) =>
                setUndoRuns((prev) =>
                  prev.map((r) =>
                    r.runId === runId
                      ? { ...r, status: 'reverted', revertedAt: new Date().toISOString() }
                      : r
                  )
                )
              }
              onOpenScript={(payload) => setScriptDrawer({ isOpen: true, ...payload })}
              onRequestConfirm={setConfirmConfig}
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

      <ConfirmActionModal
        config={confirmConfig}
        onClose={() => setConfirmConfig(null)}
      />

      <ScriptDrawerModal
        isOpen={scriptDrawer.isOpen}
        title={scriptDrawer.title}
        category={scriptDrawer.category}
        summary={scriptDrawer.summary}
        code={scriptDrawer.code}
        onClose={() => setScriptDrawer((prev) => ({ ...prev, isOpen: false }))}
        onSaveToLibrary={handleSaveCurrentScript}
      />

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-[#E2E8F0] bg-white/95 backdrop-blur-md pb-safe lg:hidden"
      >
        <div className="grid h-14 grid-cols-3 items-stretch">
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
                aria-current={active ? 'page' : undefined}
                className={`relative flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors whitespace-nowrap ${
                  active ? 'font-semibold text-[#1E5641]' : 'text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute top-0 left-1/2 h-0.5 w-10 -translate-x-1/2 rounded-full bg-[#1E5641]"
                  />
                )}
                <Icon className="h-5 w-5 shrink-0" />
                <span>
                  {item.shortLabel}
                  {item.id === 'scripts' && scripts.length > 0 ? ` (${scripts.length})` : ''}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {toasts.length > 0 && (
        <div
          aria-live="polite"
          className="fixed right-4 bottom-20 left-4 z-50 flex flex-col gap-2.5 sm:left-auto sm:w-full sm:max-w-sm lg:right-5 lg:bottom-5"
        >
          {toasts.map((t) => (
            <div
              key={t.id}
              className="flex items-start gap-3 rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-lg"
            >
              {t.type === 'success' ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#16A34A]" />
              ) : t.type === 'error' ? (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]" />
              ) : (
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#1E5641]" />
              )}
              <div className="min-w-0 flex-1 text-xs">
                <p className="font-semibold text-[#0F172A]">{t.title}</p>
                {t.detail && (
                  <p className="mt-0.5 leading-relaxed text-[#475569]">{t.detail}</p>
                )}
                {t.linkUrl && isSafeHttpUrl(t.linkUrl) && (
                  <a
                    href={t.linkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1.5 inline-flex items-center gap-1 font-semibold text-[#1E5641] hover:underline"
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
                className="flex h-8 w-8 -mt-1 -mr-1 items-center justify-center rounded-md text-[#64748B] hover:text-[#0F172A]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
