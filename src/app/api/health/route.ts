import { NextResponse } from 'next/server';
import { isEnvPasswordConfigured, isSetupRequired } from '@/lib/server/auth';
import { getGasConfigStatus } from '@/lib/server/gasClient';

export const dynamic = 'force-dynamic';

export async function GET() {
  const gas = getGasConfigStatus();
  return NextResponse.json({
    ok: true,
    gasConfigured: gas.configured,
    missingEnv: gas.missing,
    setupRequired: isSetupRequired(),
    envPasswordConfigured: isEnvPasswordConfigured(),
  });
}
