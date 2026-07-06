'use client';

/**
 * SMS "day-after" simulator — a working chat that demonstrates the daily send.
 * You can type replies and get gentle acks; STOP / HELP / START keywords behave
 * per compliance; "Skip to next morning" delivers the next alternating self/
 * family day. Replies are canned — real per-user generation is the backend's job
 * (Section 4).
 */
import { useEffect, useRef } from 'react';
import { color } from '@/lib/design';
import { BrandMark } from '@/components/BrandMark';
import { HoverButton } from '@/components/ui';
import { useAppState } from '@/lib/appState';

export default function TextsPage() {
  const app = useAppState();
  const chatRef = useRef<HTMLDivElement>(null);

  // Seed the first text if the user navigated here directly.
  useEffect(() => {
    app.ensureFirstText();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep the conversation pinned to the newest message.
  useEffect(() => {
    const el = chatRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [app.messages, app.typing]);

  const statusLabel = app.optedOut
    ? 'Opted out — reply START to resume'
    : 'Daily kindness · texts only';

  return (
    <div
      style={{
        minHeight: '100vh',
        background: color.ink,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '40px 20px',
        gap: 22,
      }}
    >
      <div style={{ width: 380, maxWidth: '100%', background: '#0f0f10', borderRadius: 46, padding: 12, boxShadow: '0 30px 70px rgba(0,0,0,0.5)' }}>
        <div style={{ background: color.paper, borderRadius: 36, overflow: 'hidden', height: 680, display: 'flex', flexDirection: 'column' }}>
          {/* header */}
          <div style={{ background: color.cream, padding: '14px 20px 12px', borderBottom: '1px solid #E4DAC7', display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}>
            <BrandMark size={32} fill={color.clay} />
            <div>
              <div style={{ fontWeight: 600, fontSize: 15, color: color.ink }}>Gleea</div>
              <div style={{ fontSize: 12, color: color.faint3 }}>{statusLabel}</div>
            </div>
          </div>

          {/* messages */}
          <div ref={chatRef} style={{ flex: 1, overflowY: 'auto', padding: '18px 14px', display: 'flex', flexDirection: 'column', gap: 9 }}>
            {app.messages.map((m, i) => (
              <div key={i} style={{ display: 'flex', flexDirection: 'column' }}>
                {m.kind === 'div' && (
                  <div style={{ textAlign: 'center', fontSize: 11, color: color.faint3, margin: '8px 0 4px' }}>{m.text}</div>
                )}
                {m.kind === 'gleea' && (
                  <div style={{ background: '#fff', borderRadius: '18px 18px 18px 5px', padding: '13px 15px', fontSize: 14, lineHeight: 1.5, color: color.ink, maxWidth: '86%', alignSelf: 'flex-start', boxShadow: '0 1px 2px rgba(0,0,0,0.06)' }}>
                    {m.text}
                    {m.sub && <div style={{ marginTop: 7, color: '#8a8172', fontSize: 13 }}>{m.sub}</div>}
                  </div>
                )}
                {m.kind === 'user' && (
                  <div style={{ background: color.clay, color: '#fff', borderRadius: '18px 18px 5px 18px', padding: '11px 15px', fontSize: 14, lineHeight: 1.5, maxWidth: '78%', alignSelf: 'flex-end' }}>
                    {m.text}
                  </div>
                )}
              </div>
            ))}
            {app.typing && (
              <div style={{ background: '#fff', borderRadius: '18px 18px 18px 5px', padding: '12px 16px', alignSelf: 'flex-start', boxShadow: '0 1px 2px rgba(0,0,0,0.06)', color: color.faint3, fontSize: 14, letterSpacing: '2px' }}>
                •••
              </div>
            )}
          </div>

          {/* composer */}
          <div style={{ padding: '12px 14px 18px', background: color.cream, borderTop: '1px solid #E4DAC7', display: 'flex', gap: 10, alignItems: 'center', flexShrink: 0 }}>
            <input
              value={app.draft}
              onChange={(e) => app.setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') app.sendDraft();
              }}
              placeholder="Text message · try STOP or HELP"
              style={{ flex: 1, fontFamily: 'inherit', fontSize: 14, padding: '12px 16px', border: `1px solid ${color.borderStrong}`, borderRadius: 999, background: '#fff', color: color.ink, outline: 'none' }}
            />
            <HoverButton
              onClick={app.sendDraft}
              aria-label="Send"
              style={{ width: 42, height: 42, borderRadius: '50%', background: color.clay, color: '#fff', border: 'none', cursor: 'pointer', fontSize: 17, flexShrink: 0 }}
              hoverStyle={{ background: color.clayDark }}
            >
              ↑
            </HoverButton>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap', justifyContent: 'center' }}>
        <HoverButton
          onClick={app.advanceDay}
          style={{ background: color.inkBorder, color: color.cream, border: 'none', fontFamily: 'inherit', fontSize: 14, fontWeight: 600, padding: '11px 22px', borderRadius: 999, cursor: 'pointer' }}
          hoverStyle={{ background: '#5a5347' }}
        >
          ⏭ Skip to next morning
        </HoverButton>
        <span style={{ fontSize: 13, color: color.faint2 }}>
          Simulates the daily send · replies are canned, generation is the backend&apos;s job
        </span>
      </div>
    </div>
  );
}
