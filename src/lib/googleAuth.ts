import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInWithPopup,
  GoogleAuthProvider,
  onAuthStateChanged,
  type Auth,
  type User,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

// Minimal least-privilege teacher authoring scopes only.
// Strictly excludes student rosters, student emails, grades, and Google Form responses.
export const WORKSPACE_SCOPES = [
  'https://www.googleapis.com/auth/forms.body',
  'https://www.googleapis.com/auth/drive',
];

let authInstance: Auth | null = null;
let providerInstance: GoogleAuthProvider | null = null;
let authInitError: string | null = null;

function ensureAuth(): { auth: Auth; provider: GoogleAuthProvider } | null {
  if (authInstance && providerInstance) {
    return { auth: authInstance, provider: providerInstance };
  }
  if (authInitError) return null;
  try {
    const app = initializeApp(firebaseConfig);
    authInstance = getAuth(app);
    providerInstance = new GoogleAuthProvider();
    for (const scope of WORKSPACE_SCOPES) {
      providerInstance.addScope(scope);
    }
    return { auth: authInstance, provider: providerInstance };
  } catch (err) {
    authInitError =
      err instanceof Error
        ? err.message
        : 'Google sign-in could not initialize in this browser.';
    return null;
  }
}

let isSigningIn = false;
// Access tokens stay strictly in memory and are never written to localStorage or sessionStorage.
let cachedAccessToken: string | null = null;

export const initAuth = (
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: () => void
) => {
  const ctx = ensureAuth();
  if (!ctx) {
    onAuthFailure?.();
    return () => {};
  }
  try {
    return onAuthStateChanged(ctx.auth, (user: User | null) => {
      if (user) {
        if (cachedAccessToken) {
          onAuthSuccess?.(user, cachedAccessToken);
        } else if (!isSigningIn) {
          cachedAccessToken = null;
          onAuthFailure?.();
        }
      } else {
        cachedAccessToken = null;
        onAuthFailure?.();
      }
    });
  } catch {
    onAuthFailure?.();
    return () => {};
  }
};

export const googleSignIn = async (): Promise<{ user: User; accessToken: string }> => {
  const ctx = ensureAuth();
  if (!ctx) {
    throw new Error(
      authInitError ||
        'Google sign-in is unavailable here. You can still build prompts, export Apps Scripts (.gs), and download printable handouts.'
    );
  }
  try {
    isSigningIn = true;
    const result = await signInWithPopup(ctx.auth, ctx.provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Google sign-in completed, but no access token was returned.');
    }
    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
  } catch (err) {
    const code =
      typeof err === 'object' && err !== null && 'code' in err
        ? String((err as { code?: unknown }).code)
        : '';
    if (code === 'auth/unauthorized-domain') {
      const host =
        typeof window !== 'undefined' && window.location?.hostname
          ? window.location.hostname
          : 'this domain';
      throw new Error(
        `"${host}" is not listed in Firebase Authorized Domains yet. Add it in Firebase Console → Authentication → Settings → Authorized domains, or use Export Apps Script (.gs) without signing in.`
      );
    }
    if (code === 'auth/popup-blocked') {
      throw new Error(
        'Your browser blocked the Google sign-in pop-up. Allow pop-ups for this site and try again.'
      );
    }
    if (code === 'auth/popup-closed-by-user') {
      throw new Error('Google sign-in pop-up was closed before finishing.');
    }
    throw err;
  } finally {
    isSigningIn = false;
  }
};

export const getAccessToken = (): string | null => cachedAccessToken;

export const logout = async (): Promise<void> => {
  cachedAccessToken = null;
  if (authInstance) {
    await authInstance.signOut();
  }
};
