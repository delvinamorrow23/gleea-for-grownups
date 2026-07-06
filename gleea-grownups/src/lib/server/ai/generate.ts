/**
 * Daily prompt generation pipeline.
 *
 * Flow (Section 4): generate from scratch with the LLM under strict guardrails →
 * run OUTPUT safety check → if it fails or looks off-scope, regenerate once →
 * if still failing (or the LLM is unavailable), fall back to the human-approved
 * bank. This function ALWAYS returns safe content; it never returns unchecked
 * model output.
 *
 * Provider: Anthropic API. Model + syntax verified against the current SDK docs
 * (claude-opus-4-8, adaptive thinking, structured outputs via output_config).
 */
import Anthropic from '@anthropic-ai/sdk';
import { env } from '../env';
import type { DayType, SafetyStatus } from '../types';
import { checkOutbound } from './safety';
import { pickFallback } from './fallbackBank';
import {
  buildUserSpec,
  PROMPT_SCHEMA,
  SYSTEM_PROMPT,
  type GenerationSpec,
} from './systemPrompt';

const MODEL = 'claude-opus-4-8';

export interface GeneratedContent {
  dayType: DayType;
  readText: string;
  doText: string;
  shineText: string;
  safetyStatus: SafetyStatus;
  modelMetadata: Record<string, unknown>;
}

interface RawPrompt {
  read: string;
  do: string;
  shine: string;
}

/** One raw LLM generation attempt. Returns parsed content or null on any problem. */
async function attempt(
  client: Anthropic,
  spec: GenerationSpec,
): Promise<{ raw: RawPrompt; meta: Record<string, unknown> } | null> {
  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 2048,
    thinking: { type: 'adaptive' },
    output_config: {
      effort: 'low',
      format: { type: 'json_schema', schema: PROMPT_SCHEMA },
    },
    system: SYSTEM_PROMPT,
    messages: [{ role: 'user', content: buildUserSpec(spec) }],
  });

  const meta = {
    model: response.model,
    stopReason: response.stop_reason,
    usage: response.usage,
  };

  // Safety classifiers may decline — never treat a refusal as content.
  if (response.stop_reason === 'refusal') return null;

  const textBlock = response.content.find((b) => b.type === 'text');
  if (!textBlock || textBlock.type !== 'text') return null;

  try {
    const raw = JSON.parse(textBlock.text) as RawPrompt;
    if (!raw.read || !raw.do || !raw.shine) return null;
    return { raw, meta };
  } catch {
    return null;
  }
}

export async function generateDailyPrompt(
  spec: GenerationSpec,
): Promise<GeneratedContent> {
  const apiKey = env.anthropicApiKey();

  // LLM unavailable → deterministic fallback so the user always gets something.
  if (!apiKey) {
    const fb = pickFallback(spec.dayType);
    return {
      dayType: spec.dayType,
      readText: fb.readText,
      doText: fb.doText,
      shineText: fb.shineText,
      safetyStatus: 'fallback',
      modelMetadata: { reason: 'no_api_key' },
    };
  }

  const client = new Anthropic({ apiKey });

  // Up to two attempts: generate → safety check → regenerate once on failure.
  let lastMeta: Record<string, unknown> = {};
  for (let i = 0; i < 2; i++) {
    let result: Awaited<ReturnType<typeof attempt>>;
    try {
      result = await attempt(client, spec);
    } catch (err) {
      lastMeta = { error: String(err), attempt: i };
      continue;
    }
    if (!result) {
      lastMeta = { rejected: true, attempt: i };
      continue;
    }

    const combined = `${result.raw.read}\n${result.raw.do}\n${result.raw.shine}`;
    const check = checkOutbound(combined);
    if (check.ok) {
      return {
        dayType: spec.dayType,
        readText: result.raw.read.trim(),
        doText: result.raw.do.trim(),
        shineText: result.raw.shine.trim(),
        safetyStatus: 'passed',
        modelMetadata: result.meta,
      };
    }
    lastMeta = { ...result.meta, safetyReasons: check.reasons, attempt: i };
  }

  // Both attempts failed or were filtered → fall back.
  const fb = pickFallback(spec.dayType);
  return {
    dayType: spec.dayType,
    readText: fb.readText,
    doText: fb.doText,
    shineText: fb.shineText,
    safetyStatus: 'fallback',
    modelMetadata: { ...lastMeta, fellBackAfterAttempts: true },
  };
}

/** Compose the three parts into the single SMS body that gets sent. */
export function renderMessageBody(c: GeneratedContent): string {
  return `${c.readText}\n\n${c.doText}\n\n${c.shineText}`;
}
