'use client';

/**
 * Reflections — the no-login web view: a few recent moments, plus settings with
 * a gentle pause toggle and an obvious "stop texts completely". Sign-in method
 * (magic link vs token) is an open decision, flagged in the README.
 */
import { useRouter } from 'next/navigation';
import { color, font } from '@/lib/design';
import { BrandMark } from '@/components/BrandMark';
import { useAppState } from '@/lib/appState';

const REFLECTIONS = [
  {
    tag: 'Tue · Family',
    tagColor: color.sage,
    when: '2 days ago',
    prompt: '"Catch someone doing something right and say it out loud."',
    reply: 'did it at breakfast, she beamed 🥹',
    dim: false,
  },
  {
    tag: 'Mon · Self',
    tagColor: color.clay,
    when: '3 days ago',
    prompt: '"Hand on your chest, three slow breaths."',
    reply: '🌿',
    dim: false,
  },
  {
    tag: 'Sat · Family',
    tagColor: color.sage,
    when: 'last week',
    prompt: '"Ask the question you already know the answer to, just to hear them talk."',
    reply: 'No reply — and that’s fine.',
    dim: true,
    replyMuted: true,
  },
];

export default function ReflectionsPage() {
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
        <span style={{ fontSize: 13, color: color.faint }}>Private link · no password needed</span>
      </nav>

      <div style={{ maxWidth: 1040, margin: '0 auto', padding: '24px 40px 90px', display: 'flex', gap: 36, flexWrap: 'wrap' }}>
        {/* history */}
        <div style={{ flex: '1.6 1 380px', minWidth: 380 }}>
          <h2 style={{ fontFamily: font.serif, fontWeight: 400, fontSize: 34, margin: '0 0 6px', letterSpacing: '-0.3px', color: color.ink }}>
            Hi, {app.name}.
          </h2>
          <p style={{ fontSize: 15, color: color.muted, margin: '0 0 28px' }}>
            A few of your recent moments. No numbers to hit — just what you noticed.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {REFLECTIONS.map((r, i) => (
              <div key={i} style={{ background: color.card, border: `1px solid ${color.border}`, borderRadius: 16, padding: '18px 20px', opacity: r.dim ? 0.75 : 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.5px', color: r.tagColor, textTransform: 'uppercase' }}>{r.tag}</span>
                  <span style={{ fontSize: 12, color: color.faint }}>{r.when}</span>
                </div>
                <p style={{ margin: '0 0 8px', fontSize: 14, color: color.muted, fontStyle: 'italic' }}>{r.prompt}</p>
                <p style={{ margin: 0, fontSize: r.replyMuted ? 14 : 15, color: r.replyMuted ? color.faint : color.ink, lineHeight: 1.5 }}>{r.reply}</p>
              </div>
            ))}
          </div>
        </div>

        {/* settings */}
        <div style={{ flex: '1 1 300px', minWidth: 300 }}>
          <div style={{ background: color.card, border: `1px solid ${color.border}`, borderRadius: 20, padding: '30px 32px' }}>
            <h4 style={{ fontFamily: font.serif, fontWeight: 500, fontSize: 20, margin: '0 0 20px', color: color.ink }}>Settings</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16, fontSize: 14 }}>
              <SettingRow label="Send time" value={app.sendTimeLabel} />
              <SettingRow label="Cadence" value={app.cadenceLabel} />
              <SettingRow label="Focus" value={app.whoLabel} />
            </div>

            <div style={{ marginTop: 24, background: color.cream, border: `1px solid ${color.border}`, borderRadius: 16, padding: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 15, color: color.ink }}>{app.paused ? 'Paused' : 'Pause for a while'}</div>
                  <div style={{ fontSize: 13, color: color.muted, marginTop: 2 }}>
                    {app.paused ? 'Resume whenever you like.' : 'Take a break, no guilt.'}
                  </div>
                </div>
                <button
                  onClick={app.togglePause}
                  aria-label="Toggle pause"
                  style={{ width: 52, height: 30, borderRadius: 999, border: 'none', background: app.paused ? color.clay : color.borderStrong, position: 'relative', cursor: 'pointer', flexShrink: 0 }}
                >
                  <span style={{ position: 'absolute', top: 3, left: app.paused ? 25 : 3, width: 24, height: 24, borderRadius: '50%', background: '#fff', transition: 'left .2s', boxShadow: '0 1px 3px rgba(0,0,0,0.2)' }} />
                </button>
              </div>
            </div>

            <button
              style={{ marginTop: 16, width: '100%', background: 'transparent', color: color.muted, border: `1px solid ${color.borderStrong}`, fontFamily: 'inherit', fontSize: 14, fontWeight: 600, padding: 12, borderRadius: 13, cursor: 'pointer' }}
            >
              Stop texts completely
            </button>
            <p style={{ fontSize: 12, color: color.faint4, margin: '14px 0 0', lineHeight: 1.5 }}>
              We never sell your data or train models on your reflections.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function SettingRow({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 16, borderBottom: `1px solid ${color.borderSoft}` }}>
      <span style={{ color: color.muted }}>{label}</span>
      <span style={{ fontWeight: 500, color: color.ink }}>{value}</span>
    </div>
  );
}
