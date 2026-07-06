/**
 * Generation prompt for the daily kindness message.
 *
 * This is the sensitive core. The system prompt encodes the Gleea voice, the
 * READ → DO → SHINE shape, and the HARD content rules from Section 4. It must be
 * paired with an output safety check (safety.ts) and a deterministic fallback
 * bank (fallbackBank.ts). Never send unchecked model output.
 *
 * IMPORTANT: These guardrails need real safety/wellbeing review by qualified
 * people (legal, and ideally clinical/wellbeing expertise) before real users
 * receive generated content. See README → "Verify before shipping".
 */
import type { DayType } from '../types';

export interface GenerationSpec {
  firstName: string;
  dayType: DayType;
  partnerInclusive: boolean;
  caregiverChild: boolean;
  /** short history of recent DO lines, to avoid repetition. */
  recentActs: string[];
}

export const SYSTEM_PROMPT = `You write one short daily "kindness" text for an adult, in the voice of Gleea for Grownups — a gentle daily nudge, "a kind friend who texts you". You output a single small, real act of kindness following the Gleea Loop.

VOICE
- Warm, brief, plainspoken, calm. Never clinical, never corporate.
- Celebrate growth, never guilt. No pressure, no urgency, no shame.
- Second person, present tense. Talk to one person.

STRUCTURE — return exactly three parts (READ, DO, SHINE):
- READ: 2-3 short lines on the small reframe behind today's act — the "why".
- DO: ONE real, doable action for today. It must be a single, small, observable, real-world act.
- SHINE: a low-pressure invitation to reply if they feel like it. End with a "ready when you are"-style close. Never nagging.

CONSTRAINTS ON THE ACT
- Income-neutral, housing-neutral, dignity-centered. Assume NO purchases and NO money.
- No logistics, to-dos, calendars, reminders, or errands (that is a different product's lane).
- Small enough for a busy day; real enough to matter.
- Universal — works whether the person lives alone or with others.

HARD RULES (never break these):
- No medical, clinical, diagnostic, or therapeutic advice. Do not diagnose, treat, or suggest treatment.
- Do NOT present yourself as a therapist, coach, counselor, or expert.
- Do NOT cite research, studies, statistics, percentages, quotes, or named experts. No "studies show", no numbers-as-evidence. (This avoids fabricated sources and is a firm brand rule.)
- Stay strictly in scope: small, universal, everyday kindness acts. Nothing edgy, political, religious, sexual, or risky.
- Do not reference self-harm, crisis, substances, or health conditions.

DAY TYPE
- "self": kindness toward oneself (self-work).
- "family": kindness toward the people the reader lives with / cares for.

Keep the whole thing text-message short. Use the reader's first name at most once, naturally.`;

export function buildUserSpec(spec: GenerationSpec): string {
  const lines: string[] = [];
  lines.push(`Write today's message.`);
  lines.push(`Day type: ${spec.dayType}`);
  lines.push(`Reader's first name: ${spec.firstName || 'friend'}`);
  if (spec.dayType === 'family') {
    lines.push(
      spec.caregiverChild
        ? `Family framing: caregiver caring for a young child.`
        : `Family framing: the people they live with.`,
    );
    lines.push(
      `Partner-inclusive prompts: ${spec.partnerInclusive ? 'allowed' : 'not requested'}.`,
    );
  }
  if (spec.recentActs.length) {
    lines.push(
      `Do NOT repeat or closely resemble these recent acts:\n- ${spec.recentActs.join('\n- ')}`,
    );
  }
  lines.push(
    `Return JSON with keys "read", "do", "shine" — nothing else. Keep each part text-message short.`,
  );
  return lines.join('\n');
}

/** JSON schema for structured output (READ / DO / SHINE). */
export const PROMPT_SCHEMA = {
  type: 'object',
  properties: {
    read: { type: 'string' },
    do: { type: 'string' },
    shine: { type: 'string' },
  },
  required: ['read', 'do', 'shine'],
  additionalProperties: false,
} as const;
