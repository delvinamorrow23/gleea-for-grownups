/**
 * POST /api/auth/request-link — send a magic sign-in link to the reflections view.
 *
 * Always responds ok, whether or not the number is registered, so it can't be
 * used to probe which numbers exist. When a matching active user is found, we SMS
 * them a 15-minute link. In development (SMS unconfigured, non-prod), the link is
 * returned in the response so the flow is testable without a phone.
 */
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { repo } from '@/lib/server/db';
import { env } from '@/lib/server/env';
import { mintMagicToken } from '@/lib/server/auth';
import { normalizePhone, sendSms, smsConfigured } from '@/lib/server/sms/provider';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const Schema = z.object({ phone: z.string().min(7).max(20) });

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }
  const parsed = Schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Validation failed' }, { status: 400 });
  }

  const user = await repo.getUserByPhone(normalizePhone(parsed.data.phone));
  if (!user) {
    // Do not reveal whether the number is registered.
    return NextResponse.json({ ok: true });
  }

  const token = mintMagicToken(user.id);
  const link = `${env.appBaseUrl()}/api/auth/callback?token=${encodeURIComponent(token)}`;

  if (smsConfigured()) {
    try {
      await sendSms(user.phoneE164, `Your Gleea reflections link (expires in 15 min): ${link}`);
    } catch {
      // Non-fatal in the prototype.
    }
    return NextResponse.json({ ok: true });
  }

  // Dev convenience only — never expose the link in production.
  return NextResponse.json({ ok: true, devLink: env.isProd() ? undefined : link });
}
