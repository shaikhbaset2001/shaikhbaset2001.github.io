import { NextRequest, NextResponse } from 'next/server';
import { isEnvPasswordConfigured, verifyBearerRequest } from '@/lib/server/auth';
import { getGasConfigStatus } from '@/lib/server/gasClient';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const authenticated = verifyBearerRequest(req);
  const gas = getGasConfigStatus();

  return NextResponse.json({
    ok: true,
    authenticated,
    envPasswordConfigured: isEnvPasswordConfigured(),
    // Only expose gas configuration details to authenticated admin sessions
    gasConfigured: authenticated ? gas.configured : undefined,
    missingEnv: authenticated ? gas.missing : undefined,
  });
}
