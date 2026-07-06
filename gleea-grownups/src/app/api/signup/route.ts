/**
 * POST /api/signup — create a user from the web onboarding flow.
 *
 * Captures express consent with a timestamp + method. In production this would
 * kick off a double opt-in confirmation ("reply YES") before the daily cadence
 * begins, and enforce the allowlist for the initial rollout.
 */
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { repo } from '@/lib/server/db';
import { normalizePhone, sendSms, smsConfigured } from '@/lib/server/sms/provider';
import type { Cadence } from '@/lib/server/types';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const SignupSchema = z.object({
  firstName: z.string().min(1).max(60),
  phone: z.string().min(7).max(20),
  timezone: z.string().default('America/New_York'),
  sendTime: z.string().regex(/^\d{2}:\d{2}$/).default('08:00'),
  cadence: z.enum(['daily', 'alt', 'week']).default('daily'),
  focus: z.enum(['self', 'family', 'caregiver']).default('family'),
  partnerInclusive: z.boolean().default(false),
  consent: z.literal(true, { message: 'Consent is required.' }),
});

const CADENCE_MAP: Record<'daily' | 'alt' | 'week', Cadence> = {
  daily: 'daily',
  alt: 'every_other_day',
  week: 'weekdays',
};

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const parsed = SignupSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Validation failed', issues: parsed.error.issues }, { status: 400 });
  }
  const data = parsed.data;
  const phoneE164 = normalizePhone(data.phone);

  const existing = await repo.getUserByPhone(phoneE164);
  if (existing) {
    return NextResponse.json({ error: 'A user already exists for this number.' }, { status: 409 });
  }

  const user = await repo.createUser({
    firstName: data.firstName.trim(),
    phoneE164,
    timezone: data.timezone,
    sendTime: data.sendTime,
    cadence: CADENCE_MAP[data.cadence],
    selfFamilyMix:
      data.focus === 'self' ? 'self_only' : data.focus === 'caregiver' ? 'caregiver_child' : 'alternating',
    partnerInclusive: data.partnerInclusive,
    status: 'active',
    subscriptionStatus: 'free',
    consentAt: new Date().toISOString(),
    consentMethod: 'web_checkbox',
    householdId: null,
  });

  // Double opt-in hello (guarded — only when SMS is configured).
  if (smsConfigured()) {
    try {
      await sendSms(
        user.phoneE164,
        `Hi ${user.firstName} — it's Gleea for Grownups. Reply YES to confirm and your first kindness arrives at ${user.sendTime}. Reply STOP to cancel, HELP for help. Msg & data rates may apply.`,
      );
    } catch {
      // Non-fatal in the prototype; log & surface in a real system.
    }
  }

  return NextResponse.json({ userId: user.id, status: user.status });
}
