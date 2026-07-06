import type { Metadata, Viewport } from 'next';
import { Suspense } from 'react';
import './globals.css';
import { AppStateProvider } from '@/lib/appState';
import { DemoNav } from '@/components/DemoNav';

export const metadata: Metadata = {
  title: 'Gleea for Grownups — one kind thing a day',
  description:
    'A gentle daily text that gives you one small, real act of kindness — alternating between you and the people you live with. No app to open, no streaks, no pressure.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#33302A',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <AppStateProvider>
          {children}
          <Suspense fallback={null}>
            <DemoNav />
          </Suspense>
        </AppStateProvider>
      </body>
    </html>
  );
}
