/**
 * POST /api/sms/status — Twilio delivery-status callback.
 *
 * Records provider status transitions (queued → sent → delivered → failed) so
 * the team can monitor deliverability. Verify the callback shape in the
 * provider's docs before shipping.
 */
import { validateInboundSignature } from '@/lib/server/sms/provider';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const form = await req.formData();
  const params: Record<string, string> = {};
  for (const [k, v] of form.entries()) params[k] = String(v);

  if (!validateInboundSignature(req.headers.get('x-twilio-signature'), req.url, params)) {
    return new Response('Invalid signature', { status: 403 });
  }

  // In a real system: look up the MessageLog by providerMessageId and update its
  // status. The in-memory repo doesn't index by SID; this is where that update
  // would live (params.MessageSid, params.MessageStatus).
  return new Response(null, { status: 204 });
}
