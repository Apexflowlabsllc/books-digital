import type { Metadata, Viewport } from 'next';
import { env } from '@/lib/env';
import Script from 'next/script';
import { Suspense } from 'react';
import { ReferralCapture } from '@/components/ReferralCapture';

import './globals.css';
import './christmas.css';
import './library.css';

export const metadata: Metadata = {
  metadataBase: new URL(env.siteUrl),
  title: { default: 'Apex Flow Publishing House', template: '%s | Apex Flow Publishing House' },
  description: 'An independent self-help library by Brian Spiker. Explore 636 titles across 12 series.',
  applicationName: 'Apex Flow Publishing House',
  authors: [{ name: 'Brian Spiker', url: env.siteUrl + '/about-brian' }],
  creator: 'Brian Spiker',
  publisher: 'Apex Flow Publishing House',
  formatDetection: { telephone: false, email: false, address: false },
  other: { 'p:domain_verify': '01f0af0244665e2b9e0b2f102c9572ff' },
};

export const viewport: Viewport = { themeColor: '#f8f5ef', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>
        {children}
        <Suspense fallback={null}><ReferralCapture /></Suspense>
        <Script src="/embed/apex-events.js" strategy="lazyOnload" />
      </body>
    </html>
  );
}

