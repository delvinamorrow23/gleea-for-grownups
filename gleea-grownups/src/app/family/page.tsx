'use client';

/**
 * Upgrade / family share — an honest, low-pressure paywall (price marked
 * placeholder), a live invite flow, and a gentle shared-progress view that is
 * explicitly "never a scoreboard".
 */
import { useRouter } from 'next/navigation';
import { color, font } from '@/lib/design';
import { BrandMark } from '@/components/BrandMark';
import { HoverButton } from '@/components/ui';
import { useAppState } from '@/lib/appState';

export default function FamilyPage() {
  const router = useRouter();
  const app = useAppState();

  return (
    <div style={{ minHeight: '100vh', background: color.cream }}>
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
          ← Back
        </button>
      </nav>

      <div style={{ maxWidth: 1080, margin: '0 auto', padding: '24px 40px 90px' }}>
        <h2 style={{ fontFamily: font.serif, fontWeight: 400, fontSize: 40, margin: '0 0 8px', letterSpacing: '-0.3px', color: color.ink }}>
          Gleea Together
        </h2>
        <p style={{ fontSize: 16, color: color.muted, margin: '0 0 32px', maxWidth: '60ch', lineHeight: 1.6 }}>
          Add a partner or household member. You each get your own daily practice — and a shared view to cheer each
          other on. Happy on your own? Staying free is completely fine.
        </p>

        <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap', alignItems: 'flex-start' }}>
          {/* offer + invite */}
          <div style={{ flex: '1 1 340px', minWidth: 340, background: color.ink, borderRadius: 24, padding: 36, color: color.cream }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
              <span style={{ fontFamily: font.serif, fontSize: 44 }}>$9</span>
              <span style={{ color: color.faint2, fontSize: 15 }}>/ month</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, margin: '24px 0 28px' }}>
              {[
                'Add a partner or household member',
                'Each adult gets their own daily text',
                'Shared progress — gentle, never a scoreboard',
                'Cancel in one tap, anytime',
              ].map((line) => (
                <div key={line} style={{ display: 'flex', gap: 11, fontSize: 15, color: color.onInk }}>
                  <span style={{ color: color.clayLight }}>✓</span>
                  <span>{line}</span>
                </div>
              ))}
            </div>

            <div style={{ background: color.card, borderRadius: 18, padding: 24, color: color.ink }}>
              <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 4 }}>Invite a family member</div>
              {!app.invited ? (
                <div>
                  <p style={{ fontSize: 13, color: color.muted, margin: '4px 0 14px', lineHeight: 1.5 }}>
                    They choose their own name, time, and cadence — nothing is shared without their yes.
                  </p>
                  <input
                    placeholder="Their first name"
                    style={{ width: '100%', fontFamily: 'inherit', fontSize: 14, padding: '12px 14px', border: `2px solid ${color.border}`, borderRadius: 12, background: '#fff', outline: 'none', marginBottom: 10, color: color.ink }}
                  />
                  <input
                    placeholder="Their mobile number"
                    inputMode="tel"
                    style={{ width: '100%', fontFamily: 'inherit', fontSize: 14, padding: '12px 14px', border: `2px solid ${color.border}`, borderRadius: 12, background: '#fff', outline: 'none', color: color.ink }}
                  />
                  <HoverButton
                    onClick={app.sendInvite}
                    style={{ marginTop: 12, width: '100%', background: color.clay, color: color.cream, border: 'none', fontFamily: 'inherit', fontSize: 15, fontWeight: 600, padding: 13, borderRadius: 12, cursor: 'pointer' }}
                    hoverStyle={{ background: color.clayDark }}
                  >
                    Send invite
                  </HoverButton>
                </div>
              ) : (
                <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', background: color.sageTint, borderRadius: 12, padding: '14px 16px', marginTop: 10 }}>
                  <span style={{ fontSize: 20 }}>✅</span>
                  <div>
                    <p style={{ margin: 0, fontSize: 14, fontWeight: 600 }}>Invite sent.</p>
                    <p style={{ margin: '4px 0 0', fontSize: 13, color: color.muted2, lineHeight: 1.5 }}>
                      They&apos;ll get a text with a link to set up their own practice.{' '}
                      <span onClick={app.resetInvite} style={{ color: color.clayDark, textDecoration: 'underline', cursor: 'pointer' }}>
                        Reset demo
                      </span>
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* shared progress */}
          <div style={{ flex: '1 1 340px', minWidth: 340, background: color.card, border: `1px solid ${color.border}`, borderRadius: 24, padding: '34px 36px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 6 }}>
              <h4 style={{ fontFamily: font.serif, fontWeight: 500, fontSize: 22, margin: 0, color: color.ink }}>Together, this week</h4>
              <span style={{ fontSize: 13, color: color.faint }}>never a scoreboard</span>
            </div>
            <p style={{ fontSize: 14, color: color.muted, margin: '0 0 22px', lineHeight: 1.55 }}>
              Kind acts you&apos;ve each done — counted up, never compared. No streaks to break.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <ProgressRow
                avatar={app.initial}
                avatarBg={color.clay}
                name={app.name}
                role="you"
                acts="5 kind acts"
                filled={5}
                total={7}
                fillColor={color.clay}
                trackColor={color.claySelection}
              />
              <ProgressRow
                avatar="D"
                avatarBg={color.sage}
                name="Dev"
                role="partner"
                acts="4 kind acts"
                filled={4}
                total={7}
                fillColor={color.sage}
                trackColor={color.sageTint2}
              />
            </div>

            <div style={{ marginTop: 22, paddingTop: 18, borderTop: `1px solid ${color.borderSoft}`, fontSize: 14, color: color.muted2, lineHeight: 1.55 }}>
              🤎 <strong style={{ color: color.ink }}>9 small kindnesses</strong> between you this week. That&apos;s the whole point.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ProgressRow({
  avatar,
  avatarBg,
  name,
  role,
  acts,
  filled,
  total,
  fillColor,
  trackColor,
}: {
  avatar: string;
  avatarBg: string;
  name: string;
  role: string;
  acts: string;
  filled: number;
  total: number;
  fillColor: string;
  trackColor: string;
}) {
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 }}>
        <span style={{ width: 38, height: 38, borderRadius: '50%', background: avatarBg, color: color.cream, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600 }}>
          {avatar}
        </span>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 600, fontSize: 15, color: color.ink }}>
            {name} <span style={{ color: color.faint, fontWeight: 400, fontSize: 13 }}>· {role}</span>
          </div>
        </div>
        <span style={{ fontSize: 14, color: color.muted2 }}>{acts}</span>
      </div>
      <div style={{ display: 'flex', gap: 6 }}>
        {Array.from({ length: total }).map((_, i) => (
          <span key={i} style={{ flex: 1, height: 26, borderRadius: 6, background: i < filled ? fillColor : trackColor }} />
        ))}
      </div>
    </div>
  );
}
