import type { AuthStatusResponse, LifeOSBundle } from '../types/lifeos';

let memoryToken: string | null = null;

export function setAuthToken(token: string | null): void {
  memoryToken = token;
}

export function getAuthToken(): string | null {
  return memoryToken;
}

async function requestJson<T>(url: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers || {});
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (memoryToken) {
    headers.set('Authorization', `Bearer ${memoryToken}`);
  }

  const res = await fetch(url, { ...options, headers });
  const data = (await res.json()) as T & { ok?: boolean; error?: string };
  if (!res.ok && res.status === 401) {
    memoryToken = null;
  }
  return data;
}

export async function fetchAuthStatus(): Promise<AuthStatusResponse> {
  return requestJson<AuthStatusResponse>('/api/auth/status');
}

export async function setupInitialPassword(
  password: string,
): Promise<{ ok: boolean; token?: string; error?: string }> {
  const res = await requestJson<{ ok: boolean; token?: string; error?: string }>('/api/auth/setup', {
    method: 'POST',
    body: JSON.stringify({ password }),
  });
  if (res.ok && res.token) {
    setAuthToken(res.token);
  }
  return res;
}

export async function loginAdmin(
  password: string,
): Promise<{ ok: boolean; token?: string; error?: string }> {
  const res = await requestJson<{ ok: boolean; token?: string; error?: string }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ password }),
  });
  if (res.ok && res.token) {
    setAuthToken(res.token);
  }
  return res;
}

export async function fetchAppsScriptTemplate(): Promise<{ ok: boolean; code?: string; error?: string }> {
  return requestJson<{ ok: boolean; code?: string; error?: string }>('/api/setup/apps-script');
}

export async function callGas<T = unknown>(
  action: string,
  payload: Record<string, unknown> = {},
): Promise<{
  ok: boolean;
  data?: T;
  notConfigured?: boolean;
  missing?: string[];
  error?: string;
  [key: string]: unknown;
}> {
  return requestJson('/api/gas', {
    method: 'POST',
    body: JSON.stringify({ action, payload }),
  });
}

export async function bootstrapLifeOS(): Promise<{
  ok: boolean;
  data?: LifeOSBundle;
  notConfigured?: boolean;
  missing?: string[];
  error?: string;
}> {
  return callGas<LifeOSBundle>('bootstrap');
}

export async function fetchPublicShowcase(): Promise<{
  ok: boolean;
  configured?: boolean;
  data?: {
    publicProfile: Record<string, string>;
    writings: LifeOSBundle['writings'];
  };
  error?: string;
}> {
  return requestJson('/api/public');
}
