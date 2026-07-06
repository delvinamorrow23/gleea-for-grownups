'use client';

/**
 * Landing — the "2b brown" direction the user picked: dark ink hero with a phone
 * mock, the KIND practice section, a "Powered by GLEEA™ technology" Read·Do·Shine
 * band, and honest, dark-pattern-free pricing.
 */
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { color, font } from '@/lib/design';
import { BrandMark } from '@/components/BrandMark';
import { HoverButton, HoverLink } from '@/components/ui';

const KIND = [
  { letter: 'K', title: 'Keep looking out', body: 'For others — and for your own feelings.' },
  { letter: 'I', title: 'Include someone new', body: 'Widen the circle, one person at a time.' },
  { letter: 'N', title: 'Nice words matter', body: 'To others — and to yourself.' },
  { letter: 'D', title: 'Do something kind', body: 'For others — and for yourself.' },
];

const LOOP = [
  { word: 'Read', body: "Two lines on the small reframe behind today's act." },
  { word: 'Do', body: 'One real, doable thing. No purchases, no logistics.' },
  { word: 'Shine', body: 'Reply if you feel like it. Never a second nagging message.' },
];

export default function LandingPage() {
  const router = useRouter();
  const goOnboarding = () => router.push('/onboarding');
  const goUpgrade = () => router.push('/family');

  return (
    <div style={{ minHeight: '100vh', background: color.ink }}>
      {/* nav */}
      <nav
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '22px 56px',
          maxWidth: 1280,
          margin: '0 auto',
          flexWrap: 'wrap',
          gap: 16,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <BrandMark size={26} highlight highlightColor={color.ink} />
          <span style={{ fontFamily: font.serif, fontSize: 19, fontWeight: 500, color: color.cream }}>
            Gleea <span style={{ color: color.clayLight }}>for Grownups</span>
          </span>
        </div>
        <div style={{ display: 'flex', gap: 28, alignItems: 'center', fontSize: 15, color: color.onInk }}>
          <HoverLink href="#kind" style={{ color: color.onInk, textDecoration: 'none' }} hoverStyle={{ color: color.cream }}>
            KIND
          </HoverLink>
          <HoverLink href="#loop" style={{ color: color.onInk, textDecoration: 'none' }} hoverStyle={{ color: color.cream }}>
            How it works
          </HoverLink>
          <HoverLink href="#pricing" style={{ color: color.onInk, textDecoration: 'none' }} hoverStyle={{ color: color.cream }}>
            Pricing
          </HoverLink>
          <HoverButton
            onClick={goOnboarding}
            style={{
              background: color.clay,
              color: color.cream,
              border: 'none',
              fontFamily: 'inherit',
              fontSize: 15,
              fontWeight: 600,
              padding: '10px 22px',
              borderRadius: 999,
              cursor: 'pointer',
            }}
            hoverStyle={{ background: color.clayDark }}
          >
            Get started
          </HoverButton>
        </div>
      </nav>

      {/* hero */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 40,
          maxWidth: 1280,
          margin: '0 auto',
          padding: '64px 56px 96px',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ flex: '1.1 1 340px', minWidth: 340 }}>
          <h1
            style={{
              fontFamily: font.serif,
              fontWeight: 400,
              fontSize: 60,
              lineHeight: 1.06,
              letterSpacing: '-0.5px',
              margin: 0,
              color: color.cream,
              maxWidth: '15ch',
            }}
          >
            Kindness, delivered like a text from a friend.
          </h1>
          <p style={{ fontSize: 19, lineHeight: 1.65, color: color.onInk, maxWidth: '44ch', margin: '26px 0 0' }}>
            One small, real act a day — alternating between you and the people you live with. Two minutes. No app to
            open, no streaks to keep, no pressure. Ever.
          </p>
          <div style={{ display: 'flex', gap: 14, marginTop: 36, alignItems: 'center', flexWrap: 'wrap' }}>
            <HoverButton
              onClick={goOnboarding}
              style={{
                background: color.clay,
                color: color.cream,
                border: 'none',
                fontFamily: 'inherit',
                padding: '16px 34px',
                borderRadius: 999,
                fontWeight: 600,
                fontSize: 17,
                cursor: 'pointer',
              }}
              hoverStyle={{ background: color.clayDark }}
            >
              Get started free
            </HoverButton>
            <a href="#kind" style={{ color: color.onInk, fontSize: 16, textDecoration: 'underline', textUnderlineOffset: 3 }}>
              What&apos;s a KIND act?
            </a>
          </div>
          <p style={{ fontSize: 13, color: color.faint2, marginTop: 22 }}>
            Free for one person · pause or stop anytime · we never sell your data
          </p>
        </div>

        {/* phone mock */}
        <div style={{ flex: '0.9 1 320px', minWidth: 320, display: 'flex', justifyContent: 'center' }}>
          <div style={{ width: 280, background: '#0f0f10', borderRadius: 40, padding: 11, boxShadow: '0 30px 70px rgba(0,0,0,0.45)' }}>
            <div style={{ background: color.paper, borderRadius: 30, overflow: 'hidden', padding: '16px 12px 22px', minHeight: 430 }}>
              <div style={{ textAlign: 'center', fontSize: 12, color: color.faint3, marginBottom: 14 }}>Today · 8:00 AM</div>
              <div
                style={{
                  background: '#fff',
                  borderRadius: '18px 18px 18px 5px',
                  padding: '14px 15px',
                  fontSize: 14,
                  lineHeight: 1.5,
                  color: color.ink,
                  maxWidth: '90%',
                  boxShadow: '0 1px 2px rgba(0,0,0,0.06)',
                }}
              >
                <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.5px', color: color.clay, textTransform: 'uppercase', marginBottom: 6 }}>
                  Gleea
                </div>
                Morning. Before the day grabs you: hand on your chest, three slow breaths. That&apos;s the whole thing.
                <div style={{ marginTop: 8, color: '#8a8172', fontSize: 13 }}>Reply anytime. 🤎</div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 12 }}>
                <div style={{ background: color.clay, color: '#fff', borderRadius: '18px 18px 5px 18px', padding: '11px 15px', fontSize: 14, maxWidth: '70%' }}>
                  done. felt good actually
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-start', marginTop: 12 }}>
                <div style={{ background: '#fff', borderRadius: '18px 18px 18px 5px', padding: '11px 15px', fontSize: 14, color: color.ink, maxWidth: '80%', boxShadow: '0 1px 2px rgba(0,0,0,0.06)' }}>
                  That&apos;s the whole practice. See you tomorrow. 🌱
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* KIND */}
      <div id="kind" style={{ background: color.cream, padding: '88px 56px' }}>
        <div style={{ maxWidth: 1080, margin: '0 auto' }}>
          <span style={{ fontSize: 13, fontWeight: 700, letterSpacing: '1.5px', textTransform: 'uppercase', color: color.clayDark }}>
            The practice
          </span>
          <h2
            style={{
              fontFamily: font.serif,
              fontWeight: 400,
              fontSize: 44,
              lineHeight: 1.1,
              letterSpacing: '-0.5px',
              margin: '14px 0 10px',
              maxWidth: '22ch',
              color: color.ink,
            }}
          >
            Being kind is a skill. KIND is how we practice it.
          </h2>
          <p style={{ fontSize: 17, color: color.muted, lineHeight: 1.6, maxWidth: '56ch', margin: '0 0 44px' }}>
            Every daily text draws from four simple moves — small enough for a busy day, real enough to change one.
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 18 }}>
            {KIND.map((k) => (
              <div key={k.letter} style={{ background: color.card, border: `1px solid ${color.border}`, borderRadius: 20, padding: '28px 26px' }}>
                <div style={{ fontFamily: font.serif, fontSize: 54, lineHeight: 1, color: color.clay }}>{k.letter}</div>
                <div style={{ fontWeight: 600, fontSize: 17, margin: '14px 0 6px', color: color.ink }}>{k.title}</div>
                <p style={{ margin: 0, fontSize: 15, lineHeight: 1.55, color: color.muted }}>{k.body}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* loop */}
      <div id="loop" style={{ background: color.cream, padding: '0 56px 96px' }}>
        <div style={{ maxWidth: 1080, margin: '0 auto', background: color.card, border: `1px solid ${color.border}`, borderRadius: 24, padding: '52px 56px' }}>
          <div style={{ textAlign: 'center', marginBottom: 12 }}>
            <span
              style={{
                fontSize: 12,
                fontWeight: 700,
                letterSpacing: '2px',
                textTransform: 'uppercase',
                color: color.clayDark,
                background: color.clayTint,
                padding: '6px 14px',
                borderRadius: 999,
              }}
            >
              Powered by GLEEA™ technology
            </span>
          </div>
          <h2 style={{ fontFamily: font.serif, fontWeight: 400, fontSize: 34, margin: '0 0 36px', letterSpacing: '-0.3px', textAlign: 'center', color: color.ink }}>
            Read. Do. Shine.
          </h2>
          <div style={{ display: 'flex', gap: 0, flexWrap: 'wrap' }}>
            {LOOP.map((l, i) => (
              <div
                key={l.word}
                style={{
                  flex: '1 1 220px',
                  minWidth: 220,
                  padding: '0 28px',
                  textAlign: 'center',
                  borderRight: i < LOOP.length - 1 ? `1px solid ${color.borderSoft}` : 'none',
                }}
              >
                <div style={{ fontFamily: font.serif, fontSize: 15, letterSpacing: '2px', color: color.clay, textTransform: 'uppercase', fontWeight: 500 }}>
                  {l.word}
                </div>
                <p style={{ fontSize: 15, lineHeight: 1.6, color: color.muted2, marginTop: 10 }}>{l.body}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* pricing */}
      <div id="pricing" style={{ background: color.cream, padding: '0 56px 100px' }}>
        <div style={{ maxWidth: 1080, margin: '0 auto' }}>
          <h2 style={{ fontFamily: font.serif, fontWeight: 400, fontSize: 38, margin: '0 0 8px', letterSpacing: '-0.3px', color: color.ink }}>
            Simple, honest pricing
          </h2>
          <p style={{ fontSize: 16, color: color.muted, margin: '0 0 32px' }}>
            No trials that quietly convert. No countdown timers. Ready when you are.
          </p>
          <div style={{ display: 'flex', gap: 22, flexWrap: 'wrap' }}>
            {/* free */}
            <div style={{ flex: '1 1 300px', minWidth: 300, background: color.card, border: `1px solid ${color.border}`, borderRadius: 24, padding: 36 }}>
              <div style={{ fontWeight: 600, fontSize: 15, color: color.muted }}>Just you</div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, margin: '10px 0 4px' }}>
                <span style={{ fontFamily: font.serif, fontSize: 42, color: color.ink }}>Free</span>
                <span style={{ color: color.faint }}>forever</span>
              </div>
              <div style={{ height: 1, background: color.borderSoft, margin: '22px 0' }} />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 11, fontSize: 15, color: color.muted2 }}>
                <div style={{ display: 'flex', gap: 10 }}><span style={{ color: color.sage }}>✓</span>One kind text a day, your time, your pace</div>
                <div style={{ display: 'flex', gap: 10 }}><span style={{ color: color.sage }}>✓</span>Self &amp; family days, partner-inclusive toggle</div>
                <div style={{ display: 'flex', gap: 10 }}><span style={{ color: color.sage }}>✓</span>Your private reflection history</div>
              </div>
              <HoverButton
                onClick={goOnboarding}
                style={{
                  marginTop: 28,
                  width: '100%',
                  background: 'transparent',
                  color: color.ink,
                  border: `1.5px solid ${color.borderStrong}`,
                  fontFamily: 'inherit',
                  fontSize: 15,
                  fontWeight: 600,
                  padding: 13,
                  borderRadius: 999,
                  cursor: 'pointer',
                }}
                hoverStyle={{ borderColor: color.clay, color: color.clayDark }}
              >
                Start free
              </HoverButton>
            </div>
            {/* paid */}
            <div style={{ flex: '1 1 300px', minWidth: 300, background: color.ink, borderRadius: 24, padding: 36, color: color.cream }}>
              <div style={{ fontWeight: 600, fontSize: 15, color: '#E0A98C' }}>Gleea Together</div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, margin: '10px 0 4px' }}>
                <span style={{ fontFamily: font.serif, fontSize: 42 }}>$9</span>
                <span style={{ color: color.faint2 }}>/ month</span>
              </div>
              <div style={{ height: 1, background: color.inkBorder, margin: '22px 0' }} />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 11, fontSize: 15, color: color.onInk }}>
                <div style={{ display: 'flex', gap: 10 }}><span style={{ color: color.clayLight }}>✓</span>Everything in free</div>
                <div style={{ display: 'flex', gap: 10 }}><span style={{ color: color.clayLight }}>✓</span>Add a partner or household member</div>
                <div style={{ display: 'flex', gap: 10 }}><span style={{ color: color.clayLight }}>✓</span>A shared progress view — never a scoreboard</div>
              </div>
              <HoverButton
                onClick={goUpgrade}
                style={{
                  marginTop: 28,
                  width: '100%',
                  background: color.clay,
                  color: color.cream,
                  border: 'none',
                  fontFamily: 'inherit',
                  fontSize: 15,
                  fontWeight: 600,
                  padding: 13,
                  borderRadius: 999,
                  cursor: 'pointer',
                }}
                hoverStyle={{ background: color.clayDark }}
              >
                See family share
              </HoverButton>
            </div>
          </div>
        </div>
      </div>

      {/* footer */}
      <footer style={{ background: color.ink, padding: '40px 56px', borderTop: `1px solid ${color.inkBorder}` }}>
        <div
          style={{
            maxWidth: 1280,
            margin: '0 auto',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 16,
            fontSize: 14,
            color: color.faint2,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <BrandMark size={18} />
            <span>Gleea for Grownups</span>
          </div>
          <div style={{ display: 'flex', gap: 24 }}>
            <Link href="/reflections" style={{ color: color.faint2, textDecoration: 'none' }}>
              Privacy
            </Link>
            <span>Terms</span>
            <span>Reply STOP anytime</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
