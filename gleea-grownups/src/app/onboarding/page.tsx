'use client';

/**
 * Onboarding — 8 navigable steps:
 *   0 welcome · 1 KIND intro · 2 who-for (+ partner toggle) · 3 name ·
 *   4 phone + plain-language consent · 5 send time + cadence · 6 confirm ·
 *   7 check-your-texts (double opt-in) → first text.
 *
 * Choices write into the shared app state so the name/time/focus carry through
 * the greeting, confirmation, SMS, reflections, and the family avatar.
 */
import { useState, type CSSProperties } from 'react';
import { useRouter } from 'next/navigation';
import { color, font } from '@/lib/design';
import { BrandMark } from '@/components/BrandMark';
import { HoverButton } from '@/components/ui';
import { useAppState, type Cadence, type Focus } from '@/lib/appState';

const TOTAL = 8;

const KIND_ROWS = [
  { l: 'K', strong: 'Keep looking out', rest: ' — for others, and for your own feelings' },
  { l: 'I', strong: 'Include someone new', rest: '' },
  { l: 'N', strong: 'Nice words matter', rest: ' — to others, and to yourself' },
  { l: 'D', strong: 'Do something kind', rest: ' — for others, and for yourself' },
];

const WHO_OPTIONS: { key: Focus; emoji: string; title: string; sub: string }[] = [
  { key: 'self', emoji: '🫶', title: 'Just me', sub: 'Kindness toward yourself' },
  { key: 'family', emoji: '🏡', title: 'Me + my family', sub: 'Alternates self & the people you live with' },
  { key: 'caregiver', emoji: '🌱', title: 'A caregiver + a child', sub: 'Framed around caring for a little one' },
];

const CADENCE_OPTIONS: { key: Cadence; label: string }[] = [
  { key: 'daily', label: 'Every day' },
  { key: 'alt', label: 'Every other day' },
  { key: 'week', label: 'Weekdays only' },
];

const baseCard: CSSProperties = {
  textAlign: 'left',
  cursor: 'pointer',
  borderRadius: 16,
  padding: '16px 18px',
  fontFamily: 'inherit',
  fontSize: 15,
  width: '100%',
  transition: 'all .15s',
  display: 'flex',
  gap: 14,
  alignItems: 'center',
  color: color.ink,
};
const selCard: CSSProperties = { background: color.clayTint, border: `2px solid ${color.clay}` };
const unselCard: CSSProperties = { background: color.card, border: `2px solid ${color.border}` };

const kicker: CSSProperties = {
  fontSize: 12,
  fontWeight: 700,
  letterSpacing: '0.5px',
  color: color.clayDark,
  textTransform: 'uppercase',
  marginBottom: 6,
};
const heading: CSSProperties = {
  fontFamily: font.serif,
  fontWeight: 400,
  fontSize: 28,
  lineHeight: 1.2,
  color: color.ink,
};
const inputStyle: CSSProperties = {
  width: '100%',
  fontFamily: 'inherit',
  fontSize: 17,
  padding: '15px 16px',
  border: `2px solid ${color.border}`,
  borderRadius: 14,
  background: '#fff',
  color: color.ink,
  outline: 'none',
};

export default function OnboardingPage() {
  const router = useRouter();
  const app = useAppState();
  const { profile, setProfile } = app;
  const [step, setStep] = useState(0);

  const next = () => setStep((s) => Math.min(TOTAL - 1, s + 1));
  const back = () => setStep((s) => Math.max(0, s - 1));
  const progressPct = Math.round((step / (TOTAL - 1)) * 100);

  const goFirstText = () => {
    app.ensureFirstText();
    router.push('/texts');
  };

  const whoStyle = (k: Focus): CSSProperties => ({ ...baseCard, ...(profile.who === k ? selCard : unselCard) });
  const cadStyle = (k: Cadence): CSSProperties => ({
    ...baseCard,
    ...(profile.cadence === k ? selCard : unselCard),
  });

  return (
    <div style={{ minHeight: '100vh', background: color.cream, display: 'flex', flexDirection: 'column' }}>
      <nav style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '22px 40px' }}>
        <button
          onClick={() => router.push('/')}
          style={{ display: 'flex', alignItems: 'center', gap: 10, background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'inherit', padding: 0 }}
        >
          <BrandMark size={24} fill={color.clay} />
          <span style={{ fontFamily: font.serif, fontSize: 18, fontWeight: 500, color: color.ink }}>
            Gleea <span style={{ color: color.clayDark }}>for Grownups</span>
          </span>
        </button>
        <button
          onClick={() => router.push('/')}
          style={{ background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'inherit', fontSize: 14, color: color.faint }}
        >
          Exit — no hard feelings
        </button>
      </nav>

      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px 20px 60px' }}>
        <div style={{ width: 520, maxWidth: '100%' }}>
          {/* progress */}
          <div style={{ height: 4, background: color.border, borderRadius: 999, overflow: 'hidden', marginBottom: 28 }}>
            <div style={{ height: '100%', background: color.clay, borderRadius: 999, width: `${progressPct}%`, transition: 'width .35s' }} />
          </div>

          <div
            style={{
              background: color.card,
              border: `1px solid ${color.border}`,
              borderRadius: 24,
              padding: '40px 42px',
              boxShadow: '0 12px 40px rgba(51,48,42,0.07)',
              minHeight: 440,
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            {step === 0 && (
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
                <div style={{ marginBottom: 20 }}>
                  <BrandMark size={60} fill={color.clay} highlight highlightColor={color.cream} highlightOpacity={0.7} />
                </div>
                <h3 style={{ ...heading, fontSize: 32, lineHeight: 1.15, margin: 0 }}>One kind thing a day.</h3>
                <p style={{ fontSize: 16, color: color.muted, lineHeight: 1.6, margin: '14px 0 0', maxWidth: '38ch' }}>
                  A gentle text — for you and the people you love. Setup takes about a minute.
                </p>
              </div>
            )}

            {step === 1 && (
              <div>
                <div style={kicker}>The practice</div>
                <h3 style={{ ...heading, margin: '0 0 6px' }}>Every day draws from KIND.</h3>
                <p style={{ fontSize: 15, color: color.muted, margin: '0 0 22px' }}>
                  Four small moves. Your texts will mix them, one at a time.
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {KIND_ROWS.map((r) => (
                    <div key={r.l} style={{ display: 'flex', gap: 16, alignItems: 'center', background: color.cream, borderRadius: 14, padding: '14px 18px' }}>
                      <span style={{ fontFamily: font.serif, fontSize: 30, color: color.clay, width: 26, textAlign: 'center' }}>{r.l}</span>
                      <span style={{ fontSize: 15, lineHeight: 1.45, color: color.ink }}>
                        <strong>{r.strong}</strong>
                        {r.rest}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {step === 2 && (
              <div>
                <div style={kicker}>Step 2 of 6</div>
                <h3 style={{ ...heading, margin: '0 0 4px' }}>Who is this practice for?</h3>
                <p style={{ fontSize: 14, color: color.muted, margin: '0 0 20px' }}>You can change this later.</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {WHO_OPTIONS.map((o) => (
                    <button key={o.key} onClick={() => setProfile({ who: o.key })} style={whoStyle(o.key)}>
                      <span style={{ fontSize: 22 }}>{o.emoji}</span>
                      <span>
                        <span style={{ fontWeight: 600, display: 'block' }}>{o.title}</span>
                        <span style={{ fontSize: 13, color: color.muted }}>{o.sub}</span>
                      </span>
                    </button>
                  ))}
                </div>
                <label onClick={() => setProfile({ partner: !profile.partner })} style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 18, cursor: 'pointer', fontSize: 14, color: color.ink }}>
                  <span style={{ width: 44, height: 26, borderRadius: 999, background: profile.partner ? color.clay : color.borderStrong, position: 'relative', transition: 'background .2s', flexShrink: 0, display: 'inline-block' }}>
                    <span style={{ position: 'absolute', top: 3, left: profile.partner ? 21 : 3, width: 20, height: 20, borderRadius: '50%', background: '#fff', transition: 'left .2s', boxShadow: '0 1px 3px rgba(0,0,0,0.2)' }} />
                  </span>
                  <span>Include partner-inclusive prompts</span>
                </label>
              </div>
            )}

            {step === 3 && (
              <div>
                <div style={kicker}>Step 3 of 6</div>
                <h3 style={{ ...heading, margin: '0 0 4px' }}>What should we call you?</h3>
                <p style={{ fontSize: 14, color: color.muted, margin: '0 0 20px' }}>
                  Just a first name. It&apos;s how your texts will greet you.
                </p>
                <input
                  value={profile.firstName}
                  onChange={(e) => setProfile({ firstName: e.target.value })}
                  placeholder="First name"
                  style={inputStyle}
                />
                <div style={{ marginTop: 20, background: color.clayTint, borderRadius: 14, padding: '14px 16px', fontSize: 14, color: color.muted2, lineHeight: 1.5 }}>
                  Preview: <span style={{ color: color.ink, fontWeight: 500 }}>&quot;Morning, {app.name}.&quot;</span>
                </div>
              </div>
            )}

            {step === 4 && (
              <div>
                <div style={kicker}>Step 4 of 6</div>
                <h3 style={{ ...heading, margin: '0 0 4px' }}>Where should we text you?</h3>
                <p style={{ fontSize: 14, color: color.muted, margin: '0 0 18px' }}>
                  One message a day. Never more, unless you write first.
                </p>
                <input
                  value={profile.phone}
                  onChange={(e) => setProfile({ phone: e.target.value })}
                  placeholder="(555) 000-0000"
                  inputMode="tel"
                  style={inputStyle}
                />
                <label onClick={() => setProfile({ consent: !profile.consent })} style={{ display: 'flex', alignItems: 'flex-start', gap: 12, marginTop: 18, cursor: 'pointer' }}>
                  <span style={{ width: 24, height: 24, borderRadius: 7, border: `2px solid ${profile.consent ? color.clay : '#C9BCA6'}`, background: profile.consent ? color.clay : color.card, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: 1, transition: 'all .15s' }}>
                    <span style={{ color: '#fff', fontSize: 14, opacity: profile.consent ? 1 : 0 }}>✓</span>
                  </span>
                  <span style={{ fontSize: 13, color: color.muted2, lineHeight: 1.5 }}>
                    I agree to receive a daily Gleea for Grownups text at this number. Message frequency is one per day.
                    Msg &amp; data rates may apply. Reply <strong>STOP</strong> to cancel or <strong>HELP</strong> for help.
                    Consent isn&apos;t a condition of any purchase.
                  </span>
                </label>
              </div>
            )}

            {step === 5 && (
              <div>
                <div style={kicker}>Step 5 of 6</div>
                <h3 style={{ ...heading, margin: '0 0 16px' }}>When feels good?</h3>
                <label style={{ fontSize: 13, fontWeight: 600, color: color.muted, display: 'block', marginBottom: 8 }}>Send time</label>
                <select
                  value={profile.sendTime}
                  onChange={(e) => setProfile({ sendTime: e.target.value })}
                  style={{ width: '100%', fontFamily: 'inherit', fontSize: 16, padding: '14px 16px', border: `2px solid ${color.border}`, borderRadius: 14, background: '#fff', color: color.ink, outline: 'none', marginBottom: 20 }}
                >
                  <option value="07:00">7:00 AM</option>
                  <option value="08:00">8:00 AM</option>
                  <option value="09:00">9:00 AM</option>
                  <option value="12:00">12:00 PM</option>
                  <option value="18:00">6:00 PM</option>
                  <option value="21:00">9:00 PM</option>
                </select>
                <label style={{ fontSize: 13, fontWeight: 600, color: color.muted, display: 'block', marginBottom: 8 }}>How often</label>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {CADENCE_OPTIONS.map((c) => (
                    <button key={c.key} onClick={() => setProfile({ cadence: c.key })} style={cadStyle(c.key)}>
                      <span style={{ fontWeight: 500 }}>{c.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {step === 6 && (
              <div>
                <div style={kicker}>Almost there</div>
                <h3 style={{ ...heading, margin: '0 0 20px' }}>Here&apos;s your setup.</h3>
                <div style={{ background: color.cream, border: `1px solid ${color.border}`, borderRadius: 16, overflow: 'hidden' }}>
                  <SummaryRow label="Name" value={app.name} />
                  <SummaryRow label="For" value={app.whoLabel} />
                  <SummaryRow label="Time" value={app.sendTimeLabel} />
                  <SummaryRow label="Cadence" value={app.cadenceLabel} last />
                </div>
                <p style={{ fontSize: 13, color: color.faint, margin: '16px 0 0', lineHeight: 1.5 }}>
                  You can change any of this, pause, or stop by replying to any text. Free for one person.
                </p>
              </div>
            )}

            {step === 7 && (
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
                <div style={{ width: 64, height: 64, borderRadius: '50%', background: color.sageTint, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 20 }}>
                  <span style={{ fontSize: 30 }}>💬</span>
                </div>
                <h3 style={{ ...heading, fontSize: 30, lineHeight: 1.15, margin: 0 }}>Check your texts, {app.name}.</h3>
                <p style={{ fontSize: 15, color: color.muted, lineHeight: 1.6, margin: '14px 0 24px', maxWidth: '40ch' }}>
                  We just sent a hello to confirm your number. Reply <strong>YES</strong> and your first kindness arrives
                  at {app.sendTimeLabel}.
                </p>
                <HoverButton
                  onClick={goFirstText}
                  style={{ background: color.clay, color: color.cream, border: 'none', fontFamily: 'inherit', fontSize: 16, fontWeight: 600, padding: '15px 32px', borderRadius: 999, cursor: 'pointer' }}
                  hoverStyle={{ background: color.clayDark }}
                >
                  See your first text →
                </HoverButton>
              </div>
            )}

            {/* footer buttons */}
            {step === 0 && (
              <HoverButton
                onClick={next}
                style={{ marginTop: 28, width: '100%', background: color.clay, color: color.cream, border: 'none', fontFamily: 'inherit', fontSize: 16, fontWeight: 600, padding: 15, borderRadius: 14, cursor: 'pointer' }}
                hoverStyle={{ background: color.clayDark }}
              >
                Get started
              </HoverButton>
            )}
            {step >= 1 && step <= 6 && (
              <div style={{ display: 'flex', gap: 10, marginTop: 28 }}>
                <button
                  onClick={back}
                  style={{ background: 'transparent', color: color.muted, border: `1px solid ${color.borderStrong}`, fontFamily: 'inherit', fontSize: 16, fontWeight: 600, padding: '15px 24px', borderRadius: 14, cursor: 'pointer' }}
                >
                  Back
                </button>
                <HoverButton
                  onClick={next}
                  style={{ flex: 1, background: color.clay, color: color.cream, border: 'none', fontFamily: 'inherit', fontSize: 16, fontWeight: 600, padding: 15, borderRadius: 14, cursor: 'pointer' }}
                  hoverStyle={{ background: color.clayDark }}
                >
                  Continue
                </HoverButton>
              </div>
            )}
          </div>

          <p style={{ textAlign: 'center', fontSize: 13, color: color.faint4, margin: '18px 0 0' }}>
            Ready when you are — no rush.
          </p>
        </div>
      </div>
    </div>
  );
}

function SummaryRow({ label, value, last }: { label: string; value: string; last?: boolean }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '14px 16px', borderBottom: last ? 'none' : `1px solid ${color.borderSoft}`, fontSize: 14 }}>
      <span style={{ color: color.muted }}>{label}</span>
      <span style={{ fontWeight: 500, color: color.ink }}>{value}</span>
    </div>
  );
}
