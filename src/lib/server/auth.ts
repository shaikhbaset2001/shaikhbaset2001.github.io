import crypto from 'node:crypto';
import type { NextRequest } from 'next/server';

interface RateLimitBucket {
  failures: number;
  firstFailureAt: number;
  lockedUntil: number;
}

interface AuthGlobalState {
  runtimeFallbackSecret: string;
  rateLimitMap: Map<string, RateLimitBucket>;
}

const MAX_FAILED_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const LOCKOUT_MS = 15 * 60 * 1000; // 15 minutes
const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours max server token lifetime

const g = globalThis as typeof globalThis & { __lifeosAuthState?: AuthGlobalState };
if (!g.__lifeosAuthState) {
  g.__lifeosAuthState = {
    runtimeFallbackSecret: crypto.randomBytes(32).toString('hex'),
    rateLimitMap: new Map<string, RateLimitBucket>(),
  };
}

const state = g.__lifeosAuthState;

function getSessionSecret(): string {
  if (process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim()) {
    return process.env.SESSION_SECRET.trim();
  }
  const envSeed = `${process.env.ADMIN_PASSWORD || ''}:${process.env.APPS_SCRIPT_SECRET || ''}`;
  if (envSeed !== ':') {
    return crypto
      .createHmac('sha256', 'lifeos-derived-session-key')
      .update(envSeed)
      .digest('hex');
  }
  return state.runtimeFallbackSecret;
}

export function isEnvPasswordConfigured(): boolean {
  return Boolean(process.env.ADMIN_PASSWORD && process.env.ADMIN_PASSWORD.trim().length > 0);
}

export function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim() || 'unknown';
  }
  return req.headers.get('x-real-ip') || 'unknown';
}

export function checkLoginRateLimit(ip: string): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const bucket = state.rateLimitMap.get(ip);
  if (!bucket) {
    return { allowed: true, retryAfterSec: 0 };
  }

  if (bucket.lockedUntil > now) {
    return {
      allowed: false,
      retryAfterSec: Math.ceil((bucket.lockedUntil - now) / 1000),
    };
  }

  if (now - bucket.firstFailureAt > WINDOW_MS) {
    state.rateLimitMap.delete(ip);
    return { allowed: true, retryAfterSec: 0 };
  }

  return { allowed: true, retryAfterSec: 0 };
}

export function recordFailedLogin(ip: string): { locked: boolean; retryAfterSec: number } {
  const now = Date.now();
  const existing = state.rateLimitMap.get(ip);

  if (!existing || now - existing.firstFailureAt > WINDOW_MS) {
    state.rateLimitMap.set(ip, {
      failures: 1,
      firstFailureAt: now,
      lockedUntil: 0,
    });
    return { locked: false, retryAfterSec: 0 };
  }

  existing.failures += 1;
  if (existing.failures >= MAX_FAILED_ATTEMPTS) {
    existing.lockedUntil = now + LOCKOUT_MS;
    state.rateLimitMap.set(ip, existing);
    return {
      locked: true,
      retryAfterSec: Math.ceil(LOCKOUT_MS / 1000),
    };
  }

  state.rateLimitMap.set(ip, existing);
  return { locked: false, retryAfterSec: 0 };
}

export function clearFailedLogins(ip: string): void {
  state.rateLimitMap.delete(ip);
}

export function verifyAdminPassword(password: string): boolean {
  if (!password || !isEnvPasswordConfigured()) {
    return false;
  }

  const expected = process.env.ADMIN_PASSWORD!.trim();
  const expectedDigest = crypto.createHash('sha256').update(expected).digest();
  const actualDigest = crypto.createHash('sha256').update(password).digest();
  return crypto.timingSafeEqual(expectedDigest, actualDigest);
}

export function issueSessionToken(): { token: string; expiresAt: number } {
  const expiresAt = Date.now() + SESSION_TTL_MS;
  const payload = Buffer.from(
    JSON.stringify({
      sub: 'admin',
      iat: Date.now(),
      exp: expiresAt,
      nonce: crypto.randomBytes(12).toString('hex'),
    }),
  ).toString('base64url');

  const signature = crypto
    .createHmac('sha256', getSessionSecret())
    .update(payload)
    .digest('base64url');

  return { token: `${payload}.${signature}`, expiresAt };
}

export function verifySessionToken(token: string): boolean {
  if (!token || !token.includes('.')) return false;
  const [payload, signature] = token.split('.');
  if (!payload || !signature) return false;

  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(payload)
    .digest('base64url');

  const sigBuf = Buffer.from(signature);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return false;
  }

  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf-8')) as {
      sub?: string;
      exp?: number;
    };
    if (decoded.sub !== 'admin' || typeof decoded.exp !== 'number') {
      return false;
    }
    return decoded.exp > Date.now();
  } catch {
    return false;
  }
}

export function verifyBearerRequest(req: NextRequest): boolean {
  const authHeader = req.headers.get('authorization') || '';
  if (!authHeader.startsWith('Bearer ')) return false;
  const token = authHeader.slice(7).trim();
  return verifySessionToken(token);
}
