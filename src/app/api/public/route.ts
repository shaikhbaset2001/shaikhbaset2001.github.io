import { NextResponse } from 'next/server';
import { getPublicShowcaseBundle } from '@/lib/server/gasClient';

export const dynamic = 'force-dynamic';

export async function GET() {
  const result = await getPublicShowcaseBundle();
  if (!result.ok) {
    return NextResponse.json(
      { ok: false, error: result.error || 'Failed to load public showcase data.' },
      { status: 502 },
    );
  }
  return NextResponse.json(result);
}
