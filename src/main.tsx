import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

interface ErrorBoundaryState {
  error: Error | null;
}

class RootErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  handleReset = () => {
    try {
      for (const key of Object.keys(localStorage)) {
        if (key.startsWith('chalkline_')) {
          localStorage.removeItem(key);
        }
      }
    } catch {
      // ignore storage errors
    }
    window.location.reload();
  };

  render() {
    if (this.state.error) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] p-6 text-[#0F172A]">
          <div className="w-full max-w-md rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-sm">
            <h1 className="text-base font-bold text-[#0F172A]">
              Chalkline hit an unexpected error
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-[#475569]">
              {this.state.error.message || 'The workspace could not render cleanly.'}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="inline-flex h-9 items-center rounded-lg bg-[#1E5641] px-3.5 text-xs font-semibold text-white hover:bg-[#164232]"
              >
                Reload Page
              </button>
              <button
                type="button"
                onClick={this.handleReset}
                className="inline-flex h-9 items-center rounded-lg border border-[#CBD5E1] bg-white px-3.5 text-xs font-semibold text-[#334155] hover:bg-[#F8FAFC]"
              >
                Reset Local Drafts &amp; Reload
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

createRoot(document.getElementById('root')!).render(
  <RootErrorBoundary>
    <App />
  </RootErrorBoundary>
);
