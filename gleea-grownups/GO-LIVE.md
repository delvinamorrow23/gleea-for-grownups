# Going live — a plain-English guide

You don't have to do this all at once, and you don't have to be technical. "Live"
happens in **two stages**. Stage 1 is fast, free, and safe. Stage 2 (actually
texting real people) needs a few accounts and some approvals that take time — and,
for this particular product, a safety review before real users are involved.

The code is already built. Most of what's left is **accounts and decisions only you
can make**, plus me wiring each one in.

---

## Stage 1 — Put the website online (today, ~15 min, ~$0)

This gets you a real link (like `gleea-xyz.vercel.app`) showing the landing page,
the onboarding flow, the family/upgrade screen, the reflections screen, and the
**texts simulator**. It does **not** send real texts yet — it's perfect for showing
people, getting feedback, and sharing the idea.

1. **Make a free GitHub account** at github.com, and create an empty repository
   (call it `gleea-for-grownups`). Send me the repo address and I'll push the code
   into it.
2. **Make a free Vercel account** at vercel.com and click **"Add New → Project"**,
   then **"Import"** your GitHub repo. Vercel auto-detects Next.js — just click
   **Deploy**.
3. Done. You get a public URL. Cost: nothing (free tier).

That's the whole first stage. Nothing here can text anyone or charge anyone, so
there's no risk.

---

## Stage 2 — Make it actually text people (weeks, needs accounts + approvals)

Do these roughly in order. Each line ends with the setting name it maps to in
`.env.example` — you paste the value into Vercel's "Environment Variables" screen,
and I wire the rest.

1. **Turn on AI generation.** Create an Anthropic account (console.anthropic.com),
   add billing, make an API key → `ANTHROPIC_API_KEY`.
   *(Without this, the app still sends a safe pre-written message from the fallback
   bank — it just can't personalise.)*

2. **Turn on texting (the long pole).** Create a Twilio account, buy a phone number,
   and complete **A2P 10DLC registration** (a required carrier sign-up for business
   texting — this is an approval process that can take days to a few weeks; start it
   early). → `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM_NUMBER`. Then in
   Twilio, point the number's incoming-message webhook at `/api/sms/inbound` and its
   status callback at `/api/sms/status` (I'll give you the exact URLs).

3. **Add a real database** so data survives restarts. A free Postgres (Vercel
   Postgres, Neon, or Supabase) is fine → `DATABASE_URL`. I run the one-time setup
   migration.

4. **Turn on the paid tier.** Create a Stripe account, add a **$9/month** product,
   and a webhook pointing at `/api/stripe/webhook` → `STRIPE_SECRET_KEY`,
   `STRIPE_PRICE_ID`, `STRIPE_WEBHOOK_SECRET`.

5. **Schedule the daily send.** Turn on Vercel Cron (or any scheduler) to call
   `/api/cron/daily` every ~15 minutes → `CRON_SECRET` (any random password).

6. **Sign-in links.** Set `SESSION_SECRET` to a random string (for the reflections
   magic link). I can generate one for you.

---

## Before real strangers use it — please don't skip

This app writes wellbeing-adjacent messages and can receive replies from people
having a hard time. That makes a few things genuinely important, not optional:

- **Safety & wellbeing review.** Have qualified people (legal, and ideally someone
  with clinical/wellbeing expertise) review the AI content rules and the crisis
  routing, and replace the placeholder safety checks with a real one. This is the
  single most important item.
- **The crisis reply already routes to 988** and pauses texts, but the wording and
  the plan behind it should be reviewed by the right people.
- **Legal review** of the consent language, plus finishing 10DLC (Twilio's process).
- **Approved daily-message wording** (Delvina's copy) to replace my placeholders.
- **Start tiny:** turn it on for just you and a few friends first, and run the whole
  loop (sign up → daily text → reply → opt out → upgrade) before opening it up.

---

## Who does what

| You (accounts, money, approvals) | Me (all the code) |
| --- | --- |
| GitHub, Vercel, Anthropic billing, Twilio + 10DLC, Stripe, a database, and lining up the safety/legal reviewers | Push the code, wire every credential, run the database setup, configure the daily scheduler, swap in your final copy/brand, and help you debug anything that breaks |

**The one thing I need from you to start Stage 1:** a GitHub repo to push to. Make
one (step 1 above) and send me the address — or tell me and I'll walk you through it
click by click.
