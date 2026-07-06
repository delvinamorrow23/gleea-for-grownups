/**
 * Deterministic fallback bank — a SMALL set of pre-written, human-approved safe
 * prompts. Used when generation fails, is filtered, or the LLM is unavailable so
 * the user always gets something safe. This is a safety net, NOT the main content
 * source.
 *
 * PLACEHOLDER copy — the real bank must be written and approved by a human
 * (Delvina can draft; needs safety/wellbeing sign-off). Keep it short.
 */
import type { DayType, FallbackPrompt } from '../types';

const SELF: FallbackPrompt[] = [
  {
    dayType: 'self',
    readText: 'Before the day grabs you, one small thing that is only yours.',
    doText: 'Hand on your chest, three slow breaths. That is the whole thing.',
    shineText: 'Reply anytime. Ready when you are.',
  },
  {
    dayType: 'self',
    readText: 'You give everyone else the good, unhurried voice.',
    doText: 'Try it on yourself once today — out loud, when you catch yourself rushing.',
    shineText: 'No reply needed. Just notice.',
  },
];

const FAMILY: FallbackPrompt[] = [
  {
    dayType: 'family',
    readText: 'Specific beats sweet. Being seen lands harder than being praised.',
    doText: 'Catch someone in your home doing something right and say it out loud.',
    shineText: 'Ready when you are.',
  },
  {
    dayType: 'family',
    readText: 'People are quietly good at things no one mentions.',
    doText: 'Tell someone you noticed one such thing — a single sentence, today.',
    shineText: 'Reply if you feel like it. No rush.',
  },
];

let selfIdx = 0;
let familyIdx = 0;

/** Returns the next safe fallback for the given day type, rotating through the bank. */
export function pickFallback(dayType: DayType): FallbackPrompt {
  if (dayType === 'self') {
    const p = SELF[selfIdx % SELF.length];
    selfIdx += 1;
    return p;
  }
  const p = FAMILY[familyIdx % FAMILY.length];
  familyIdx += 1;
  return p;
}
