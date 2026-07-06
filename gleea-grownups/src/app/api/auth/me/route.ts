/**
 * GET /api/auth/me — the signed-in user for the reflections session, or 401.
 *
 * This is the seam a production reflections view fetches through: verify the
 * session cookie, then return that user's real settings + reflection history from
 * the repository (the prototype UI currently renders client-side sample data).
 */
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { repo } from '@/lib/server/db';
import { SESSION_COOKIE, verifySession } from '@/lib/server/auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const userId = token ? verifySession(token) : null;
  if (!userId) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }
  const user = await repo.getUser(userId);
  if (!user) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }
  return NextResponse.json({
    authenticated: true,
    user: {
      firstName: user.firstName,
      sendTime: user.sendTime,
      cadence: user.cadence,
      selfFamilyMix: user.selfFamilyMix,
      status: user.status,
      subscriptionStatus: user.subscriptionStatus,
    },
  });
}
