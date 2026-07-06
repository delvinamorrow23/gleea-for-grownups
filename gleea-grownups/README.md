# Gleea for Grownups

A gentle daily kindness app for adults, delivered as "just a text": one small, real
act of kindness a day (alternating self and family) with a light reflection — the
Gleea Loop (**Read → Do → Shine**) rebuilt for grown-ups.

This is v1: a **web landing + onboarding + paid family-share upgrade** front end, plus
a **backend that generates one AI daily kindness text per user, sends it by SMS, and
records replies** — built to the spec in the build handoff (`../chats/chat1.md`,
Section 4).

> **Brand note.** The visual system ("Warm Paper / Clay" — cream paper, terracotta
> accent, warm ink, Spectral + Hanken Grotesk) is **proposed**, not official Gleea
> brand. No official brand tokens were provided. The painted-heart mark is a proposed
> rendering. Final brand decisions and copy are Delvina's.

---

## Stack

- **Next.js 15** (App Router) + **React 19** + **TypeScript**
- **Anthropic API** (`@anthropic-ai/sdk`) for daily prompt generation — model
  `claude-opus-4-8`
- **Twilio** (`twilio`) for SMS send / inbound webhook / status callbacks
- **Stripe** (`stripe`) for the paid family-share subscription
- **Prisma / Postgres** schema for the data model (the prototype runs on an
  in-memory store; see below)

## Quick start

```bash
npm install
npm run dev        # http://localhost:3000
```

Everything runs with **no configuration**. Copy `.env.example` → `.env.local` and fill
in a credential to activate each backend piece; unset values degrade gracefully.

```bash
npm run build      # production build
npm run typecheck  # tsc --noEmit
```

---

## What you can click (front end)

Five connected, navigable views (floating pill nav jumps between them; add `?nav=off`
for clean screenshots):

| Route          | Screen                                                                    |
| -------------- | ------------------------------------------------------------------------- |
| `/`            | Landing (dark "2b brown" hero + phone, **KIND** section, Read·Do·Shine band, honest pricing) |
| `/onboarding`  | 8-step signup: welcome → KIND intro → who-for (+ partner toggle) → name → phone + plain-language consent → time & cadence → confirm → check-your-texts |
| `/texts`       | Working SMS simulator — type replies, get gentle acks; **STOP / HELP / START** behave; "skip to next morning" delivers the next alternating self/family day |
| `/family`      | Paid upgrade ($9/mo Gleea Together), live invite flow, gentle shared-progress view |
| `/reflections` | Reflection history + settings with pause / stop toggles (reached via a magic sign-in link) |

Your onboarding choices (name, focus, time, cadence) carry through every view. SMS
replies here are **canned** — real per-user generation is the backend's job.

Design guardrails honoured throughout: no dark patterns anywhere (including the
paywall), clear consent, easy opt-out, gentle defaults ("ready when you are"),
mobile-first and legible.

---

## Backend (Section 4)

Structured, wired, and runnable. Lives under `src/lib/server/` and `src/app/api/`.

### The AI generation core (`src/lib/server/ai/`)

The sensitive part, built as specified:

1. **`generate.ts`** — at send time, generate the day's prompt from scratch with the
   LLM, conditioned on a structured spec (day type, first name, toggles, short history
   to avoid repetition), constrained to the Read/Do/Shine shape via structured output.
2. **`safety.ts` → `checkOutbound`** — every generated message is screened before
   sending. On failure it **regenerates once**, then falls back.
3. **`fallbackBank.ts`** — a small, human-approved safe bank. Used when generation
   fails, is filtered, or the LLM is unavailable, so the user always gets something safe.
4. **`systemPrompt.ts`** — encodes the Gleea voice and the **hard content rules**: no
   medical/clinical/therapeutic advice; never present as a therapist/coach; **never
   cite research, studies, statistics, or quotes**; income/housing-neutral,
   dignity-centered, no purchases; one small observable act; "ready when you are" close.
5. **Inbound safety** (`safety.ts → checkInbound`, `crisisResponse`) — inbound replies
   are checked **first**. A possible-distress signal routes to **established crisis
   resources** (US 988 by default), **pauses** the cadence, and never answers with a
   generated prompt. The model never improvises a mental-health response.
6. **Logging** — every generated prompt and every reply is stored for monitoring,
   sampling/curation, and human review.

### Messaging, payments, scheduling

- `sms/provider.ts` — Twilio send, inbound-signature validation, keyword/emoji reply
  parsing, E.164 normalisation.
- `payments/stripe.ts` — subscription checkout + webhook verification; family-share
  features are gated behind an active subscription.
- `scheduler/dailySend.ts` — the generate-and-send tick: for each active, due user,
  pick the alternating day type, generate under guardrails, record, send, log.

### API routes (`src/app/api/`)

| Route                 | Purpose                                                             |
| --------------------- | ------------------------------------------------------------------- |
| `POST /api/signup`    | Create a user; capture express consent + timestamp                  |
| `POST /api/invite`    | Invite a household member (gated behind active subscription)         |
| `POST /api/sms/inbound` | Inbound webhook: inbound safety → STOP/HELP/START → store reflection |
| `POST /api/sms/status`  | Delivery-status callback                                            |
| `GET·POST /api/cron/daily` | Scheduled generate-and-send (protected by `CRON_SECRET`)         |
| `POST /api/stripe/webhook` | Subscription lifecycle → `subscriptionStatus`                   |
| `POST /api/auth/request-link` | Email/SMS a 15-min magic sign-in link for reflections           |
| `GET /api/auth/callback`   | Consume the magic link → set a 30-day session cookie                |
| `GET /api/auth/me`         | The signed-in user for the reflections session (or 401)             |

**Reflections sign-in** is a magic link (`src/lib/server/auth.ts`): request a link
→ it's texted to the registered number → clicking it verifies a short-lived
HMAC-signed token and mints a session cookie. No passwords. `/api/auth/me` is the
seam a production reflections view would fetch real per-user data through. Set
`SESSION_SECRET` in production; for hardening, add server-side single-use tracking
so a link can't be replayed.

### Data model

`prisma/schema.prisma` is the production schema (User, Household, GeneratedPrompt,
MessageLog, Reflection, FallbackPrompt). The prototype uses an **in-memory
repository** (`src/lib/server/db.ts`) implementing a `Repository` interface, so it runs
with no database. To adopt Postgres: set `DATABASE_URL`, run `npx prisma migrate dev`,
and implement `Repository` against Prisma — nothing else in the backend changes.

---

## What is intentionally NOT built (v1 non-goals)

No calendars, reminders, email, or to-dos (that's Ollie's lane). No kids-facing
features (but the `Household` model + family-share plumbing is the same the future
kids bridge needs — architected so a user can link child profiles without a rebuild).
No community feed.

---

## ⚠️ Verify before shipping (human, business & vendor tasks)

This code cannot complete these — they are on you or a vendor. Do them before any real
user receives anything:

- **Safety & wellbeing review of AI-generated content — the most important item.** The
  generation guardrails, the output filter, the fallback bank, and the crisis-routing /
  escalation plan need review by qualified people (legal, and ideally clinical/wellbeing
  expertise). The `safety.ts` checks are **conservative heuristic stubs**, not a
  production safety system — back them with a real moderation classifier (outbound) and a
  vetted crisis-detection + escalation runbook (inbound), with region-appropriate
  resources. Assume a human periodically reviews generated output.
- **SMS compliance.** Provision a number and complete **A2P 10DLC** brand + campaign
  registration (through the provider + The Campaign Registry) before reliable sending.
  Honour STOP/HELP and resume; TCPA/CTIA apply. This is not legal advice — verify current
  specifics with the provider and counsel.
- **Provider API details.** Confirm the current Anthropic model/syntax, Twilio send +
  webhook + status-callback shapes, and Stripe subscription/billing + webhook shapes
  against each provider's live docs.
- **Pricing** — set to **$9/mo** for Gleea Together (your call; trivial to change —
  it lives in the landing + family screens and `STRIPE_PRICE_ID`).
- **The fallback prompt bank** — replace the placeholder copy with a small,
  human-approved, safe set.
- **Magic-link hardening** — sign-in is implemented (magic link → session cookie).
  For production, set `SESSION_SECRET` and add server-side single-use tracking so a
  link can't be replayed; the prototype tokens are stateless HMACs.
- **Final brand tokens and copy.**

## Privacy & security

Never sell user data. Never train models on user reflections. Collect the minimum
needed, encrypt PII at rest where feasible, and keep secrets in a secret manager or the
environment — never in code.
