/**
 * Payments adapter (Stripe subscriptions) for the paid family-share tier.
 *
 * Verify the current subscription and billing API in Stripe's docs before
 * shipping. Family-share features are gated behind an active subscription
 * (see routes/invite and the scheduler). Pricing is a business decision — the
 * price is a placeholder here and set via STRIPE_PRICE_ID.
 */
import Stripe from 'stripe';
import { env, requireEnv } from '../env';

export function stripeConfigured(): boolean {
  return Boolean(env.stripeSecretKey());
}

function client(): Stripe {
  return new Stripe(requireEnv('STRIPE_SECRET_KEY'));
}

/** Create a Checkout Session for the Gleea Together subscription. */
export async function createSubscriptionCheckout(userId: string): Promise<string> {
  const stripe = client();
  const base = env.appBaseUrl();
  const session = await stripe.checkout.sessions.create({
    mode: 'subscription',
    line_items: [{ price: requireEnv('STRIPE_PRICE_ID'), quantity: 1 }],
    client_reference_id: userId,
    success_url: `${base}/family?upgraded=1`,
    cancel_url: `${base}/family`,
  });
  if (!session.url) throw new Error('Stripe did not return a checkout URL');
  return session.url;
}

/** Verify + parse a Stripe webhook payload. */
export function constructWebhookEvent(payload: string, signature: string): Stripe.Event {
  const stripe = client();
  return stripe.webhooks.constructEvent(payload, signature, requireEnv('STRIPE_WEBHOOK_SECRET'));
}
