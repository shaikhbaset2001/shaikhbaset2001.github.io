export interface GasConfigStatus {
  configured: boolean;
  missing: string[];
  urlValid: boolean;
}

const ALLOWED_GAS_HOSTS = new Set(['script.google.com', 'script.googleusercontent.com']);

export function validateGasUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return false;
    return ALLOWED_GAS_HOSTS.has(parsed.hostname);
  } catch {
    return false;
  }
}

export function getGasConfigStatus(): GasConfigStatus {
  const url = (process.env.APPS_SCRIPT_URL || '').trim();
  const secret = (process.env.APPS_SCRIPT_SECRET || '').trim();
  const missing: string[] = [];
  if (!url) missing.push('APPS_SCRIPT_URL');
  if (!secret) missing.push('APPS_SCRIPT_SECRET');
  const urlValid = url ? validateGasUrl(url) : false;
  return {
    configured: missing.length === 0 && urlValid,
    missing,
    urlValid,
  };
}

let publicBundleCache: { expiresAt: number; data: unknown } | null = null;

export function invalidatePublicBundleCache(): void {
  publicBundleCache = null;
}

export function getCachedPublicBundle(): unknown | null {
  if (!publicBundleCache) return null;
  if (Date.now() > publicBundleCache.expiresAt) {
    publicBundleCache = null;
    return null;
  }
  return publicBundleCache.data;
}

export function setCachedPublicBundle(data: unknown): void {
  publicBundleCache = {
    expiresAt: Date.now() + 30_000,
    data,
  };
}

export async function callAppsScript<T = unknown>(
  action: string,
  payload: Record<string, unknown> = {},
): Promise<{ ok: boolean; data?: T; error?: string; [key: string]: unknown }> {
  const status = getGasConfigStatus();
  if (!status.configured) {
    return {
      ok: false,
      notConfigured: true,
      missing: status.missing,
      error: !status.urlValid && status.missing.length === 0
        ? 'Invalid APPS_SCRIPT_URL: must be an https://script.google.com/... Web App URL'
        : `Missing server configuration: ${status.missing.join(', ')}`,
    };
  }

  const url = process.env.APPS_SCRIPT_URL!.trim();
  const secret = process.env.APPS_SCRIPT_SECRET!.trim();

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 25_000);

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify({
        secret,
        action,
        payload,
      }),
      redirect: 'follow',
      signal: controller.signal,
    });

    const text = await response.text();
    const trimmed = text.trim();

    if (trimmed.startsWith('<!DOCTYPE') || trimmed.startsWith('<html')) {
      return {
        ok: false,
        error:
          'Google Apps Script returned an HTML login page instead of JSON. Please verify your Web App deployment is set to "Execute as: Me" and "Who has access: Anyone".',
      };
    }

    const parsed = JSON.parse(trimmed) as { ok: boolean; data?: T; error?: string };
    return parsed;
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to connect to Google Apps Script';
    return {
      ok: false,
      error: `Apps Script proxy error: ${msg}`,
    };
  } finally {
    clearTimeout(timeout);
  }
}
