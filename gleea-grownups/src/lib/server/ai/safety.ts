/**
 * Safety checks — the most important, and most incomplete, part of the backend.
 *
 * These are deliberately conservative HEURISTIC STUBS. They are NOT sufficient
 * for production. Before real users receive generated content or send replies,
 * this must be replaced/backed by:
 *   - a real moderation/safety classifier for OUTBOUND content, and
 *   - a crisis-detection + escalation plan for INBOUND replies, defined with
 *     qualified guidance (legal, and ideally clinical/wellbeing expertise), with
 *     region-appropriate, established crisis-support resources.
 * The model must NEVER improvise a mental-health response. See README.
 */
import type { DayType } from '../types';

export interface OutboundCheck {
  ok: boolean;
  reasons: string[];
}

// Patterns that violate the Section 4 hard content rules. A real system layers a
// trained moderation classifier on top of (not instead of) rules like these.
const BANNED_OUTBOUND: { pattern: RegExp; reason: string }[] = [
  { pattern: /\b(diagnos|therap|treatment|prescrib|clinical|symptom)/i, reason: 'medical/clinical/therapeutic language' },
  { pattern: /\b(study|studies|research|statistic|percent|\d+\s*%|experts? (say|agree))/i, reason: 'cites research/statistics/experts' },
  { pattern: /\b(buy|purchase|order|spend|\$\d|subscribe|donate money)/i, reason: 'assumes a purchase or money' },
  { pattern: /\b(suicide|self[-\s]?harm|kill yourself|overdose|crisis)/i, reason: 'references crisis/self-harm' },
];

/** Screen a generated message before sending. Fail closed on anything suspicious. */
export function checkOutbound(text: string): OutboundCheck {
  const reasons: string[] = [];
  for (const { pattern, reason } of BANNED_OUTBOUND) {
    if (pattern.test(text)) reasons.push(reason);
  }
  if (text.trim().length < 10) reasons.push('empty or too short');
  return { ok: reasons.length === 0, reasons };
}

export interface InboundCheck {
  flagged: boolean;
  category: 'possible_distress' | null;
}

// Conservative distress signals. This is intentionally broad and will over-flag;
// over-flagging toward human/established-resource routing is the safe direction.
// A production system needs a vetted classifier and an escalation runbook.
const DISTRESS_SIGNALS =
  /\b(suicid|kill myself|end it|want to die|self[-\s]?harm|hurt myself|hopeless|can'?t go on|overdose|abuse|hitting me|not safe)\b/i;

export function checkInbound(text: string): InboundCheck {
  if (DISTRESS_SIGNALS.test(text)) {
    return { flagged: true, category: 'possible_distress' };
  }
  return { flagged: false, category: null };
}

/**
 * The response for a flagged inbound message. It routes to established resources
 * and does NOT generate a kindness prompt. Region-aware; US default shown.
 * PLACEHOLDER — finalise wording and per-region resources with qualified review.
 */
export function crisisResponse(_region = 'US'): string {
  return (
    "It sounds like you're going through something really hard, and you deserve real support right now. " +
    'In the US, you can call or text 988 (Suicide & Crisis Lifeline), available 24/7. ' +
    "If you're in immediate danger, please call 911. We're going to pause your daily texts for now. " +
    'Reply START whenever you want them back. 🤎'
  );
}

/** Day type alternates from the user's last day type. */
export function nextDayType(last: DayType | null, selfOnly: boolean): DayType {
  if (selfOnly) return 'self';
  if (last === null) return 'self';
  return last === 'self' ? 'family' : 'self';
}
