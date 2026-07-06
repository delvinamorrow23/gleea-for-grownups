/**
 * POST /api/sms/inbound — Twilio inbound-message webhook.
 *
 * Order matters: run INBOUND SAFETY first. If a reply signals possible distress,
 * we DO NOT answer with a generated kindness prompt — we route to established
 * crisis resources, pause the normal cadence, and (in a real system) escalate per
 * a plan defined with qualified guidance. The model never improvises a
 * mental-health response.
 *
 * Otherwise we honour STOP/HELP/START keywords for compliance, and store ordinary
 * replies as reflections matched to the last prompt. We do NOT send a second
 * nagging message for ordinary replies.
 */
import { repo } from '@/lib/server/db';
import { checkInbound, crisisResponse } from '@/lib/server/ai/safety';
import {
  normalizePhone,
  parseKeyword,
  validateInboundSignature,
} from '@/lib/server/sms/provider';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function xmlEscape(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function twiml(message?: string): Response {
  const inner = message ? `<Message>${xmlEscape(message)}</Message>` : '';
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><Response>${inner}</Response>`, {
    headers: { 'Content-Type': 'text/xml' },
  });
}

export async function POST(req: Request) {
  const form = await req.formData();
  const params: Record<string, string> = {};
  for (const [k, v] of form.entries()) params[k] = String(v);

  if (!validateInboundSignature(req.headers.get('x-twilio-signature'), req.url, params)) {
    return new Response('Invalid signature', { status: 403 });
  }

  const from = params.From ?? '';
  const bodyText = params.Body ?? '';
  const user = await repo.getUserByPhone(normalizePhone(from));

  // Always log the inbound message (for monitoring, sampling, curation).
  if (user) {
    await repo.logMessage({
      userId: user.id,
      generatedPromptId: null,
      direction: 'inbound',
      body: bodyText,
      providerMessageId: params.MessageSid ?? null,
      status: 'received',
      timestamp: new Date().toISOString(),
    });
  }

  // 1) Inbound safety FIRST.
  const safety = checkInbound(bodyText);
  if (safety.flagged) {
    if (user) {
      await repo.updateUser(user.id, { status: 'paused' });
      await repo.createReflection({
        userId: user.id,
        generatedPromptId: (await repo.lastPrompt(user.id))?.id ?? null,
        responseText: bodyText,
        inboundSafetyFlag: true,
        timestamp: new Date().toISOString(),
      });
      // TODO: escalate per the plan defined with qualified guidance.
    }
    return twiml(crisisResponse('US'));
  }

  // 2) Compliance keywords.
  const keyword = parseKeyword(bodyText);
  if (keyword === 'stop') {
    if (user) await repo.updateUser(user.id, { status: 'opted_out' });
    return twiml(); // carriers manage the STOP confirmation
  }
  if (keyword === 'start') {
    if (user) await repo.updateUser(user.id, { status: 'active' });
    return twiml('Welcome back. Your next kindness arrives on your next scheduled day. 🌱');
  }
  if (keyword === 'help') {
    return twiml(
      'Gleea for Grownups: one kind text a day. Reply STOP to opt out, START to resume. Msg & data rates may apply.',
    );
  }

  // 3) Ordinary reply → store as a reflection matched to the last prompt.
  if (user) {
    await repo.createReflection({
      userId: user.id,
      generatedPromptId: (await repo.lastPrompt(user.id))?.id ?? null,
      responseText: bodyText,
      inboundSafetyFlag: false,
      timestamp: new Date().toISOString(),
    });
  }
  return twiml(); // never a second nagging message
}
