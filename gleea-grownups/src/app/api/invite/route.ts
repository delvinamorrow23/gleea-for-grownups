/**
 * POST /api/invite — invite a partner/household member (paid family-share tier).
 *
 * Gated behind an active subscription. Creates/extends the inviter's household
 * and texts the invitee a link to set up their own practice (they choose their
 * own name/time/cadence and give their own consent — nothing is shared without
 * their yes). The multi-user plumbing here is the same the future kids bridge
 * needs.
 */
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { repo } from '@/lib/server/db';
import { env } from '@/lib/server/env';
import { normalizePhone, sendSms, smsConfigured } from '@/lib/server/sms/provider';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const InviteSchema = z.object({
  inviterUserId: z.string().min(1),
  firstName: z.string().min(1).max(60),
  phone: z.string().min(7).max(20),
});

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const parsed = InviteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Validation failed', issues: parsed.error.issues }, { status: 400 });
  }

  const inviter = await repo.getUser(parsed.data.inviterUserId);
  if (!inviter) {
    return NextResponse.json({ error: 'Inviter not found' }, { status: 404 });
  }

  // Gate family share behind an active subscription (no dark patterns — the free
  // tier simply can't invite; upgrading is the honest path).
  if (inviter.subscriptionStatus !== 'active') {
    return NextResponse.json(
      { error: 'Family share requires an active Gleea Together subscription.' },
      { status: 402 },
    );
  }

  const household =
    inviter.householdId != null
      ? { id: inviter.householdId }
      : await repo.createHousehold(inviter.id);
  if (inviter.householdId == null) {
    await repo.updateUser(inviter.id, { householdId: household.id });
  }

  const invitePhone = normalizePhone(parsed.data.phone);
  const link = `${env.appBaseUrl()}/onboarding?invite=${encodeURIComponent(household.id)}`;

  if (smsConfigured()) {
    try {
      await sendSms(
        invitePhone,
        `${inviter.firstName} invited you to Gleea for Grownups — one small kind text a day. Set up your own practice (your name, your time): ${link}. Reply STOP to opt out.`,
      );
    } catch {
      // Non-fatal in the prototype.
    }
  }

  return NextResponse.json({ ok: true, householdId: household.id, inviteLink: link });
}
