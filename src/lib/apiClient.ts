/**
 * Resilient same-origin API client with automatic single retry on transient
 * network blips ("Failed to fetch", connection reset, or 502/503/504 gateway
 * hiccups) and safe JSON parsing.
 */

function isNetworkFetchError(err: unknown): boolean {
  if (!(err instanceof Error)) return false;
  const msg = err.message.toLowerCase();
  return (
    err.name === 'TypeError' ||
    msg.includes('failed to fetch') ||
    msg.includes('load failed') ||
    msg.includes('networkerror') ||
    msg.includes('network request failed') ||
    msg.includes('err_network')
  );
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

const API_BASE_URL = String(import.meta.env.VITE_API_BASE_URL || '')
  .trim()
  .replace(/\/+$/, '');

export function resolveApiUrl(url: string): string {
  if (/^https?:\/\//i.test(url)) return url;
  if (!API_BASE_URL) return url;
  const normalizedPath = url.startsWith('/') ? url : `/${url}`;
  return `${API_BASE_URL}${normalizedPath}`;
}

export async function fetchApiJson<T>(
  url: string,
  options: RequestInit = {},
  fallbackErrorMessage = 'Request failed. Please try again.'
): Promise<T> {
  const targetUrl = resolveApiUrl(url);
  const maxAttempts = 2;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const res = await fetch(targetUrl, options);
      const rawText = await res.text();

      let parsed: Record<string, unknown> = {};
      if (rawText.trim()) {
        try {
          parsed = JSON.parse(rawText) as Record<string, unknown>;
        } catch {
          // Transient reverse-proxy HTML 502/503/504 page -> retry once
          if ((res.status === 502 || res.status === 503 || res.status === 504) && attempt < maxAttempts) {
            await wait(850);
            continue;
          }
          if (!res.ok) {
            if (res.status === 404 || res.status === 405) {
              throw new Error(
                'The Chalkline AI backend is not running on this static host. Deploy the Node server (or set VITE_API_BASE_URL to your hosted Chalkline server URL) to use AI generation.'
              );
            }
            throw new Error(
              res.status === 413
                ? 'That file is too large to upload. Please choose a file under 25 MB.'
                : `The server returned an unexpected response (${res.status}). Please try again.`
            );
          }
          throw new Error('Received an unexpected non-JSON response from the server.');
        }
      }

      if (!res.ok) {
        if ((res.status === 502 || res.status === 504) && attempt < maxAttempts) {
          await wait(850);
          continue;
        }
        const errMsg =
          typeof parsed.error === 'string' && parsed.error.trim()
            ? parsed.error
            : fallbackErrorMessage;
        throw new Error(errMsg);
      }

      return parsed as T;
    } catch (err) {
      if (isNetworkFetchError(err)) {
        if (attempt < maxAttempts) {
          await wait(900);
          continue;
        }
        throw new Error(
          'Could not reach the Chalkline server. Check your connection or refresh the page and try again.'
        );
      }
      throw err;
    }
  }

  throw new Error(fallbackErrorMessage);
}
