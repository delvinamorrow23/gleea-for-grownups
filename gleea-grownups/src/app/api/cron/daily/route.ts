/**
 * GET/POST /api/cron/daily — the scheduled generate-and-send tick.
 *
 * Point a job runner at this every ~15 minutes. Protected by a shared secret so
 * only the scheduler can trigger it. Returns a summary for observability.
 */
import { NextResponse } from 'next/server';
import { env } from '@/lib/server/env';
import { runDailySend } from '@/lib/server/scheduler/dailySend';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function authorized(req: Request): boolean {
  const secret = env.cronSecret();
  if (!secret) return true; // prototype: no secret set → allow (dev only)
  const header = req.headers.get('authorization');
  return header === `Bearer ${secret}`;
}

async function handle(req: Request) {
  if (!authorized(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const summary = await runDailySend();
  return NextResponse.json({ ok: true, ...summary });
}

export const GET = handle;
export const POST = handle;
