import { revalidatePath } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';
import { verifyBearerRequest } from '@/lib/server/auth';
import { callAppsScript, invalidatePublicBundleCache } from '@/lib/server/gasClient';

export const dynamic = 'force-dynamic';

const ALLOWED_ACTIONS = new Set([
  'ping',
  'bootstrap',
  'upsertRow',
  'deleteRow',
  'createWorkspace',
  'updateWorkspace',
  'deleteWorkspace',
  'saveSchemaField',
  'deleteSchemaField',
  'uploadMedia',
  'deleteMedia',
  'updateConfig',
  'updatePublicProfile',
]);

const PUBLIC_CACHE_INVALIDATING_TABS = new Set([
  'Public_Profile',
  'Public_Projects',
  'Public_Experience',
  'Writings',
]);

export async function POST(req: NextRequest) {
  if (!verifyBearerRequest(req)) {
    return NextResponse.json(
      { ok: false, error: 'Unauthorized: Missing or invalid session token' },
      { status: 401 },
    );
  }

  let body: { action?: unknown; payload?: unknown } = {};
  try {
    body = (await req.json()) as { action?: unknown; payload?: unknown };
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid JSON body.' }, { status: 400 });
  }

  const action = typeof body.action === 'string' ? body.action.trim() : '';
  const payload =
    body.payload && typeof body.payload === 'object'
      ? (body.payload as Record<string, unknown>)
      : {};

  if (!ALLOWED_ACTIONS.has(action)) {
    return NextResponse.json({ ok: false, error: `Unsupported action: ${action}` }, { status: 400 });
  }

  if (action === 'uploadMedia') {
    const base64Data = typeof payload.base64Data === 'string' ? payload.base64Data : '';
    const mimeType = typeof payload.mimeType === 'string' ? payload.mimeType : '';
    if (!base64Data || base64Data.length > 10 * 1024 * 1024) {
      return NextResponse.json(
        {
          ok: false,
          error: 'File is empty or exceeds the 7MB upload limit for Apps Script bridge.',
        },
        { status: 400 },
      );
    }
    if (!mimeType || mimeType.includes('javascript') || mimeType.includes('html')) {
      return NextResponse.json({ ok: false, error: 'Disallowed file MIME type.' }, { status: 400 });
    }
  }

  const result = await callAppsScript(action, payload);

  if (
    result.ok &&
    (action === 'updatePublicProfile' ||
      ((action === 'upsertRow' || action === 'deleteRow') &&
        PUBLIC_CACHE_INVALIDATING_TABS.has(String(payload.sheetName || ''))))
  ) {
    invalidatePublicBundleCache();
    try {
      revalidatePath('/');
    } catch {
      // ignore outside request cache context
    }
  }

  if (!result.ok && result.notConfigured) {
    return NextResponse.json(result, { status: 200 });
  }

  return NextResponse.json(result, { status: result.ok ? 200 : 502 });
}
