/**
 * Daily generate-and-send job.
 *
 * Intended to run on a scheduled job runner (e.g. a cron hitting
 * /api/cron/daily every ~15 min). For each active, due user it: picks the day
 * type (alternating self/family), generates the prompt under guardrails, records
 * it, sends the SMS, and logs the message.
 *
 * Cost/latency: per-user generation has API cost. In production, pre-generate a
 * short time BEFORE each user's send window rather than exactly at send time.
 *
 * Rollout: start behind a small allowlist and test the full loop end-to-end
 * (consent → generation → safety filter → fallback → send → reply → inbound
 * safety → opt-out → paid upgrade) before opening signups.
 */
import { repo } from '../db';
import type { Cadence, User } from '../types';
import { generateDailyPrompt, renderMessageBody } from '../ai/generate';
import { nextDayType } from '../ai/safety';
import { sendSms, smsConfigured } from '../sms/provider';

export interface SendSummary {
  processed: number;
  sent: number;
  fallback: number;
  skipped: number;
  errors: number;
}

/**
 * Approximate "is this user due right now?" check. Uses the user's timezone,
 * send time (within a 15-min window), and cadence. Replace with a robust,
 * idempotent scheduler (one send per local day) for production.
 */
export function isDueNow(user: User, at: Date = new Date()): boolean {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: user.timezone || 'UTC',
    hour: '2-digit',
    minute: '2-digit',
    weekday: 'short',
    hour12: false,
  }).formatToParts(at);

  const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? '0');
  const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? '0');
  const weekday = parts.find((p) => p.type === 'weekday')?.value ?? '';

  const [sendH, sendM] = user.sendTime.split(':').map(Number);
  const nowMins = hour * 60 + minute;
  const sendMins = sendH * 60 + sendM;
  if (Math.abs(nowMins - sendMins) > 15) return false;

  return matchesCadence(user.cadence, at, weekday);
}

function matchesCadence(cadence: Cadence, at: Date, weekday: string): boolean {
  if (cadence === 'weekdays') {
    return !['Sat', 'Sun'].includes(weekday);
  }
  if (cadence === 'every_other_day') {
    const dayOfYear = Math.floor(
      (at.getTime() - Date.UTC(at.getUTCFullYear(), 0, 0)) / 86_400_000,
    );
    return dayOfYear % 2 === 0;
  }
  return true; // daily
}

export async function runDailySend(at: Date = new Date()): Promise<SendSummary> {
  const summary: SendSummary = { processed: 0, sent: 0, fallback: 0, skipped: 0, errors: 0 };
  const users = await repo.listSendableUsers();

  for (const user of users) {
    summary.processed += 1;
    if (!isDueNow(user, at)) {
      summary.skipped += 1;
      continue;
    }

    try {
      const last = await repo.lastPrompt(user.id);
      const dayType = nextDayType(last?.dayType ?? null, user.selfFamilyMix === 'self_only');
      const recent = (await repo.recentPrompts(user.id, 6)).map((p) => p.doText);

      const content = await generateDailyPrompt({
        firstName: user.firstName,
        dayType,
        partnerInclusive: user.partnerInclusive,
        caregiverChild: user.selfFamilyMix === 'caregiver_child',
        recentActs: recent,
      });

      const prompt = await repo.createGeneratedPrompt({
        userId: user.id,
        dayType: content.dayType,
        readText: content.readText,
        doText: content.doText,
        shineText: content.shineText,
        modelMetadata: content.modelMetadata,
        safetyStatus: content.safetyStatus,
      });

      const body = renderMessageBody(content);

      if (smsConfigured()) {
        const res = await sendSms(user.phoneE164, body);
        await repo.logMessage({
          userId: user.id,
          generatedPromptId: prompt.id,
          direction: 'outbound',
          body,
          providerMessageId: res.providerMessageId,
          status: res.status,
          timestamp: new Date().toISOString(),
        });
      } else {
        // Prototype: record the intended send without dispatching.
        await repo.logMessage({
          userId: user.id,
          generatedPromptId: prompt.id,
          direction: 'outbound',
          body,
          providerMessageId: null,
          status: 'not_sent_sms_unconfigured',
          timestamp: new Date().toISOString(),
        });
      }

      summary.sent += 1;
      if (content.safetyStatus === 'fallback') summary.fallback += 1;
    } catch {
      summary.errors += 1;
    }
  }

  return summary;
}
