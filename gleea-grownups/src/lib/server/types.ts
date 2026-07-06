/**
 * Domain types for the Gleea for Grownups backend (Section 4 data model).
 *
 * These mirror prisma/schema.prisma. The in-memory repository (db.ts) uses them
 * directly so the app runs without a database; swap in Prisma for real storage.
 */

export type DayType = 'self' | 'family';
export type Cadence = 'daily' | 'every_other_day' | 'weekdays';
export type UserStatus = 'active' | 'paused' | 'opted_out';
export type SubscriptionStatus = 'free' | 'active' | 'canceled' | 'past_due';
export type SafetyStatus = 'passed' | 'fallback' | 'rejected';
export type Direction = 'outbound' | 'inbound';
export type ConsentMethod = 'web_checkbox' | 'double_opt_in_reply';

export interface User {
  id: string;
  firstName: string;
  phoneE164: string;
  timezone: string;
  sendTime: string; // "HH:MM" local
  cadence: Cadence;
  /** self-only, alternating, or caregiver+child framing. */
  selfFamilyMix: 'self_only' | 'alternating' | 'caregiver_child';
  partnerInclusive: boolean;
  status: UserStatus;
  subscriptionStatus: SubscriptionStatus;
  consentAt: string | null; // ISO timestamp
  consentMethod: ConsentMethod | null;
  householdId: string | null;
  createdAt: string;
}

/** Links two or more adults for the paid family-share tier (and the kids bridge). */
export interface Household {
  id: string;
  ownerUserId: string;
  memberUserIds: string[];
  createdAt: string;
}

export interface GeneratedPrompt {
  id: string;
  userId: string;
  dayType: DayType;
  readText: string;
  doText: string;
  shineText: string;
  modelMetadata: Record<string, unknown>;
  safetyStatus: SafetyStatus;
  createdAt: string;
}

export interface MessageLog {
  id: string;
  userId: string;
  generatedPromptId: string | null;
  direction: Direction;
  body: string;
  providerMessageId: string | null;
  status: string; // provider status, e.g. queued/sent/delivered/failed/received
  timestamp: string;
}

export interface Reflection {
  id: string;
  userId: string;
  generatedPromptId: string | null;
  responseText: string;
  /** true when inbound safety flagged possible distress/crisis. */
  inboundSafetyFlag: boolean;
  timestamp: string;
}

/** The small, human-approved safe bank used when generation fails or is filtered. */
export interface FallbackPrompt {
  dayType: DayType;
  readText: string;
  doText: string;
  shineText: string;
}
