/**
 * GET /api/auth/callback?token=... — consume a magic link.
 *
 * Verifies the short-lived token, mints a 30-day session cookie, and redirects to
 * the reflections view. Invalid/expired links redirect back with an error flag so
 * the UI can offer to send a fresh one.
 */
import { NextResponse } from 'next/server';
import { env } from '@/lib/server/env';
import { mintSession, verifyMagicToken, SESSION_COOKIE, SESSION_MAX_AGE_S } from '@/lib/server/auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const token = new URL(req.url).searchParams.get('token');
  const base = env.appBaseUrl();

  const userId = token ? verifyMagicToken(token) : null;
  if (!userId) {
    return NextResponse.redirect(`${base}/reflections?auth=invalid`);
  }

  const res = NextResponse.redirect(`${base}/reflections`);
  res.cookies.set(SESSION_COOKIE, mintSession(userId), {
    httpOnly: true,
    secure: env.isProd(),
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_MAX_AGE_S,
  });
  return res;
}
