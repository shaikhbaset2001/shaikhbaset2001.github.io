import { NextRequest, NextResponse } from 'next/server';
import { isSetupRequired, issueSessionToken, verifyAdminPassword } from '@/lib/server/auth';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  if (isSetupRequired()) {
    return NextResponse.json(
      {
        ok: false,
        setupRequired: true,
        error: 'Please set up your initial admin password first.',
      },
      { status: 400 },
    );
  }

  let body: { password?: unknown } = {};
  try {
    body = (await req.json()) as { password?: unknown };
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid request body.' }, { status: 400 });
  }

  const password = typeof body.password === 'string' ? body.password : '';
  if (!verifyAdminPassword(password)) {
    return NextResponse.json({ ok: false, error: 'Invalid password.' }, { status: 401 });
  }

  const session = issueSessionToken();
  return NextResponse.json({
    ok: true,
    token: session.token,
    expiresAt: session.expiresAt,
  });
}
