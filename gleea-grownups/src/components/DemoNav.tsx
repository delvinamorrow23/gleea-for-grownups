'use client';

/**
 * Floating pill nav to jump between the prototype's views — the same demo aid
 * from the design canvas. Highlights the active route. Hideable for clean
 * handoff screenshots via ?nav=off.
 */
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { color } from '@/lib/design';

const LINKS = [
  { href: '/', label: 'Landing' },
  { href: '/onboarding', label: 'Signup' },
  { href: '/texts', label: 'Texts' },
  { href: '/family', label: 'Family' },
  { href: '/reflections', label: 'Reflections' },
] as const;

export function DemoNav() {
  const pathname = usePathname();
  const params = useSearchParams();
  if (params.get('nav') === 'off') return null;

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 18,
        left: '50%',
        transform: 'translateX(-50%)',
        background: 'rgba(15,15,16,0.92)',
        backdropFilter: 'blur(8px)',
        borderRadius: 999,
        padding: 7,
        display: 'flex',
        gap: 4,
        zIndex: 99,
        boxShadow: '0 8px 30px rgba(0,0,0,0.35)',
      }}
    >
      {LINKS.map(({ href, label }) => {
        const active = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            style={{
              background: active ? color.clay : 'transparent',
              color: color.cream,
              border: 'none',
              fontFamily: 'inherit',
              fontSize: 13,
              fontWeight: 600,
              padding: '9px 16px',
              borderRadius: 999,
              cursor: 'pointer',
              textDecoration: 'none',
            }}
          >
            {label}
          </Link>
        );
      })}
    </div>
  );
}
