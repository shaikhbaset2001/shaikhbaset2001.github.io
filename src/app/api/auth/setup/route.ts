import { NextRequest, NextResponse } from 'next/server';
import { claimInitialPassword, isSetupRequired, issueSessionToken } from '@/lib/server/auth';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  if (!isSetupRequired()) {
    return NextResponse.json(
      { ok: false, error: 'Admin password is already configured.' },
      { status: 409 },
    );
  }

  let body: { password?: unknown } = {};
  try {
    body = (await req.json()) as { password?: unknown };
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid request body.' }, { status: 400 });
  }

  const password = typeof body.password === 'string' ? body.password.trim() : '';
  if (password.length < 6) {
    return NextResponse.json(
      { ok: false, error: 'Password must be at least 6 characters long.' },
      { status: 400 },
    );
  }

  const claimed = claimInitialPassword(password);
  if (!claimed) {
    return NextResponse.json({ ok: false, error: 'Setup already completed.' }, { status: 409 });
  }

  const session = issueSessionToken();
  return NextResponse.json({
    ok: true,
    token: session.token,
    expiresAt: session.expiresAt,
  });
}
