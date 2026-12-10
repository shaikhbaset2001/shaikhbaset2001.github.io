import { NextRequest, NextResponse } from 'next/server';
import {
  checkLoginRateLimit,
  clearFailedLogins,
  getClientIp,
  isEnvPasswordConfigured,
  issueSessionToken,
  recordFailedLogin,
  verifyAdminPassword,
} from '@/lib/server/auth';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const rateCheck = checkLoginRateLimit(ip);
  if (!rateCheck.allowed) {
    return NextResponse.json(
      {
        ok: false,
        locked: true,
        retryAfterSec: rateCheck.retryAfterSec,
        error: `Too many failed attempts. Try again in ${Math.ceil(rateCheck.retryAfterSec / 60)} minutes.`,
      },
      {
        status: 429,
        headers: { 'Retry-After': String(rateCheck.retryAfterSec) },
      },
    );
  }

  if (!isEnvPasswordConfigured()) {
    return NextResponse.json(
      {
        ok: false,
        error: 'Administrator authentication is not configured on the server.',
      },
      { status: 503 },
    );
  }

  let body: { password?: unknown } = {};
  try {
    body = (await req.json()) as { password?: unknown };
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid request.' }, { status: 400 });
  }

  const password = typeof body.password === 'string' ? body.password : '';
  if (!verifyAdminPassword(password)) {
    const failState = recordFailedLogin(ip);
    if (failState.locked) {
      return NextResponse.json(
        {
          ok: false,
          locked: true,
          retryAfterSec: failState.retryAfterSec,
          error: 'Account temporarily locked for 15 minutes due to multiple failed attempts.',
        },
        { status: 429 },
      );
    }
    return NextResponse.json({ ok: false, error: 'Invalid credentials.' }, { status: 401 });
  }

  clearFailedLogins(ip);
  const session = issueSessionToken();
  return NextResponse.json({
    ok: true,
    token: session.token,
    expiresAt: session.expiresAt,
  });
}
