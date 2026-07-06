/**
 * SMS provider adapter (Twilio).
 *
 * Verify the current send API, inbound webhook, and delivery-status callback in
 * the provider's docs before shipping. Plain SMS has no buttons — replies are
 * freeform text, parsed by simple keyword/emoji matching.
 *
 * Compliance note: US business texting generally requires A2P 10DLC brand +
 * campaign registration before reliable sending. Provision a number and complete
 * registration (a vendor/account task) — see README.
 */
import twilio from 'twilio';
import { env, requireEnv } from '../env';

export interface SendResult {
  providerMessageId: string;
  status: string;
}

/** True when Twilio credentials are configured (so callers can no-op in the prototype). */
export function smsConfigured(): boolean {
  return Boolean(env.twilioAccountSid() && env.twilioAuthToken() && env.twilioFromNumber());
}

function client() {
  return twilio(requireEnv('TWILIO_ACCOUNT_SID'), requireEnv('TWILIO_AUTH_TOKEN'));
}

export async function sendSms(to: string, body: string): Promise<SendResult> {
  const from = requireEnv('TWILIO_FROM_NUMBER');
  const msg = await client().messages.create({ to, from, body });
  return { providerMessageId: msg.sid, status: msg.status };
}

/** Validate an inbound Twilio webhook signature. Returns true if valid (or if not configured, in the prototype). */
export function validateInboundSignature(
  signature: string | null,
  url: string,
  params: Record<string, string>,
): boolean {
  const token = env.twilioAuthToken();
  if (!token) return true; // prototype: no token configured, skip validation
  if (!signature) return false;
  return twilio.validateRequest(token, signature, url, params);
}

export type InboundKeyword = 'stop' | 'start' | 'help' | null;

/** Parse a freeform reply for the compliance keywords we must honour. */
export function parseKeyword(body: string): InboundKeyword {
  const t = body.trim().toLowerCase();
  if (['stop', 'stopall', 'unsubscribe', 'cancel', 'end', 'quit'].includes(t)) return 'stop';
  if (['start', 'unstop', 'yes', 'resume'].includes(t)) return 'start';
  if (t === 'help' || t === 'info') return 'help';
  return null;
}

/** Best-effort E.164 normalisation (US default). Replace with libphonenumber for production. */
export function normalizePhone(input: string, defaultCountry = '1'): string {
  const digits = input.replace(/[^\d]/g, '');
  if (input.trim().startsWith('+')) return `+${digits}`;
  if (digits.length === 10) return `+${defaultCountry}${digits}`;
  return `+${digits}`;
}
