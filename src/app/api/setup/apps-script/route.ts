import fs from 'node:fs';
import path from 'node:path';
import { NextRequest, NextResponse } from 'next/server';
import { verifyBearerRequest } from '@/lib/server/auth';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  if (!verifyBearerRequest(req)) {
    return NextResponse.json(
      { ok: false, error: 'Unauthorized: Missing or invalid session token' },
      { status: 401 },
    );
  }

  try {
    const scriptPath = path.resolve(process.cwd(), 'apps-script', 'Code.gs');
    const code = fs.readFileSync(scriptPath, 'utf-8');
    return NextResponse.json({ ok: true, code });
  } catch {
    return NextResponse.json({ ok: false, error: 'Code.gs template not found.' }, { status: 404 });
  }
}
