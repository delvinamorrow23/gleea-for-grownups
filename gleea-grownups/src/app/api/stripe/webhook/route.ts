/**
 * POST /api/stripe/webhook — subscription lifecycle for the paid family-share tier.
 *
 * Verifies the Stripe signature against the raw request body, then flips the
 * user's subscriptionStatus so family-share gating (see /api/invite) reflects
 * reality. Verify the current webhook/event shapes in Stripe's docs; pricing is
 * a business decision (STRIPE_PRICE_ID).
 */
import { NextResponse } from 'next/server';
import type Stripe from 'stripe';
import { repo } from '@/lib/server/db';
import { constructWebhookEvent, stripeConfigured } from '@/lib/server/payments/stripe';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  if (!stripeConfigured()) {
    return NextResponse.json({ error: 'Stripe not configured' }, { status: 501 });
  }
  const signature = req.headers.get('stripe-signature');
  if (!signature) {
    return NextResponse.json({ error: 'Missing signature' }, { status: 400 });
  }

  const payload = await req.text();
  let event: Stripe.Event;
  try {
    event = constructWebhookEvent(payload, signature);
  } catch (err) {
    return NextResponse.json({ error: `Webhook signature verification failed: ${String(err)}` }, { status: 400 });
  }

  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object as Stripe.Checkout.Session;
      const userId = session.client_reference_id;
      if (userId) await repo.updateUser(userId, { subscriptionStatus: 'active' });
      break;
    }
    case 'customer.subscription.deleted': {
      // Map customer → user (needs a stored stripeCustomerId in production) and
      // set subscriptionStatus to 'canceled'. Left as a scaffold hook.
      break;
    }
    case 'customer.subscription.updated': {
      // Reflect past_due / active transitions here.
      break;
    }
    default:
      break;
  }

  return NextResponse.json({ received: true });
}
