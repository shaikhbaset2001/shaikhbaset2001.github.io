import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';

interface ClaimedCredential {
  saltHex: string;
  hashHex: string;
}

let claimedCredential: ClaimedCredential | null = null;
const runtimeFallbackSecret = crypto.randomBytes(32).toString('hex');

function getSessionSecret(): string {
  if (process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim()) {
    return process.env.SESSION_SECRET.trim();
  }
  const envSeed = `${process.env.ADMIN_PASSWORD || ''}:${process.env.APPS_SCRIPT_SECRET || ''}`;
  if (envSeed !== ':') {
    return crypto.createHmac('sha256', 'lifeos-derived-session-key').update(envSeed).digest('hex');
  }
  return runtimeFallbackSecret;
}

export function isEnvPasswordConfigured(): boolean {
  return Boolean(process.env.ADMIN_PASSWORD && process.env.ADMIN_PASSWORD.trim().length > 0);
}

export function isSetupRequired(): boolean {
  return !isEnvPasswordConfigured() && claimedCredential === null;
}

export function claimInitialPassword(password: string): boolean {
  if (!isSetupRequired()) {
    return false;
  }
  const saltHex = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, saltHex, 64).toString('hex');
  claimedCredential = { saltHex, hashHex: derived };
  return true;
}

export function verifyAdminPassword(password: string): boolean {
  if (!password) return false;

  if (isEnvPasswordConfigured()) {
    const expected = process.env.ADMIN_PASSWORD!.trim();
    const expectedDigest = crypto.createHash('sha256').update(expected).digest();
    const actualDigest = crypto.createHash('sha256').update(password).digest();
    return crypto.timingSafeEqual(expectedDigest, actualDigest);
  }

  if (!claimedCredential) {
    return false;
  }

  const derivedBuf = crypto.scryptSync(password, claimedCredential.saltHex, 64);
  const storedBuf = Buffer.from(claimedCredential.hashHex, 'hex');
  if (derivedBuf.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derivedBuf, storedBuf);
}

export function issueSessionToken(): { token: string; expiresAt: number } {
  const expiresAt = Date.now() + 24 * 60 * 60 * 1000;
  const payload = Buffer.from(
    JSON.stringify({
      sub: 'admin',
      iat: Date.now(),
      exp: expiresAt,
      nonce: crypto.randomBytes(8).toString('hex'),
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

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    res.status(401).json({ ok: false, error: 'Unauthorized: Missing session token' });
    return;
  }
  const token = authHeader.slice(7).trim();
  if (!verifySessionToken(token)) {
    res.status(401).json({ ok: false, error: 'Unauthorized: Invalid or expired session' });
    return;
  }
  next();
}
