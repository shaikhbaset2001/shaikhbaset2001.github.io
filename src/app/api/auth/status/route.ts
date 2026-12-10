import { NextRequest, NextResponse } from 'next/server';
import {
  isEnvPasswordConfigured,
  isSetupRequired,
  verifyBearerRequest,
} from '@/lib/server/auth';
import { getGasConfigStatus } from '@/lib/server/gasClient';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const authenticated = verifyBearerRequest(req);
  const gas = getGasConfigStatus();

  return NextResponse.json({
    ok: true,
    authenticated,
    setupRequired: isSetupRequired(),
    envPasswordConfigured: isEnvPasswordConfigured(),
    gasConfigured: gas.configured,
    missingEnv: gas.missing,
  });
}
