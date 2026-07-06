/**
 * Centralised environment access. Secrets belong in a secret manager or the
 * environment, never in code (see README → Privacy & security). Each getter
 * returns null when unset so callers can degrade gracefully in the prototype
 * and fail loudly only at the point a real send/charge is attempted.
 */

function opt(name: string): string | null {
  const v = process.env[name];
  return v && v.length > 0 ? v : null;
}

export function requireEnv(name: string): string {
  const v = opt(name);
  if (!v) {
    throw new Error(
      `Missing required environment variable ${name}. See .env.example — this ` +
        `is expected in the prototype; wire the real credential to enable it.`,
    );
  }
  return v;
}

export const env = {
  anthropicApiKey: () => opt('ANTHROPIC_API_KEY'),

  twilioAccountSid: () => opt('TWILIO_ACCOUNT_SID'),
  twilioAuthToken: () => opt('TWILIO_AUTH_TOKEN'),
  twilioFromNumber: () => opt('TWILIO_FROM_NUMBER'),

  stripeSecretKey: () => opt('STRIPE_SECRET_KEY'),
  stripeWebhookSecret: () => opt('STRIPE_WEBHOOK_SECRET'),
  stripePriceId: () => opt('STRIPE_PRICE_ID'),

  cronSecret: () => opt('CRON_SECRET'),
  appBaseUrl: () => opt('APP_BASE_URL') ?? 'http://localhost:3000',

  /** HMAC secret for magic-link + session tokens (reflections sign-in). */
  sessionSecret: () => opt('SESSION_SECRET'),

  isProd: () => process.env.NODE_ENV === 'production',
} as const;
