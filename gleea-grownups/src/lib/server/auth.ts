/**
 * Magic-link + session auth for the no-login reflections view.
 *
 * Sign-in method (chosen): a magic link. The user requests a link (sent by SMS to
 * their registered number); clicking it verifies a short-lived, HMAC-signed token
 * and mints a longer-lived session cookie. No passwords.
 *
 * Tokens are stateless HMACs: `base64url(userId.expiry) . base64url(hmac)`. For a
 * hardened system, add server-side single-use tracking (so a link can't be
 * replayed) and rotate SESSION_SECRET support. Set SESSION_SECRET in production —
 * a fixed dev fallback is used only when unset.
 */
import crypto from 'node:crypto';
import { env } from './env';

const MAGIC_TTL_MS = 15 * 60 * 1000; // 15 minutes
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days
export const SESSION_COOKIE = 'gleea_session';
export const SESSION_MAX_AGE_S = SESSION_TTL_MS / 1000;

function secret(): string {
  return env.sessionSecret() ?? 'dev-insecure-secret-set-SESSION_SECRET';
}

function sign(payload: string): string {
  return crypto.createHmac('sha256', secret()).update(payload).digest('base64url');
}

function mint(userId: string, ttlMs: number, now: number): string {
  const payload = `${userId}.${now + ttlMs}`;
  const b64 = Buffer.from(payload).toString('base64url');
  return `${b64}.${sign(payload)}`;
}

function verify(token: string, now: number): string | null {
  const dot = token.lastIndexOf('.');
  if (dot < 0) return null;
  const b64 = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  let payload: string;
  try {
    payload = Buffer.from(b64, 'base64url').toString();
  } catch {
    return null;
  }
  const expected = sign(payload);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

  const sep = payload.lastIndexOf('.');
  const userId = payload.slice(0, sep);
  const exp = Number(payload.slice(sep + 1));
  if (!userId || !Number.isFinite(exp) || exp < now) return null;
  return userId;
}

export function mintMagicToken(userId: string, now: number = Date.now()): string {
  return mint(userId, MAGIC_TTL_MS, now);
}
export function verifyMagicToken(token: string, now: number = Date.now()): string | null {
  return verify(token, now);
}
export function mintSession(userId: string, now: number = Date.now()): string {
  return mint(userId, SESSION_TTL_MS, now);
}
export function verifySession(token: string, now: number = Date.now()): string | null {
  return verify(token, now);
}
