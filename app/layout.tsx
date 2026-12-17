import NetworkFooter from "../components/ecosystem/NetworkFooter";
import type { Metadata, Viewport } from 'next';
import { Geist, Fraunces, JetBrains_Mono } from 'next/font/google';
import { env } from '@/lib/env';
import Script from 'next/script';
import { Suspense } from 'react';
import { ReferralCapture } from '@/components/ReferralCapture';
import { ChristmasPromo } from '@/components/ChristmasPromo';

import './globals.css';
import './christmas.css';

const geist = Geist({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
  preload: false,
});

/*
 * Only the optical-size axis. Every variable axis ships inside the woff2
 * whether it is used or not, and dropping SOFT cut this file materially.
 * `swap` is kept: switching to `optional` was measured and changed LCP by
 * nothing, so there is no reason to risk the fallback face showing.
 */
const fraunces = Fraunces({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
  axes: ['opsz'],
  preload: true,
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(env.siteUrl || 'https://books.apexflowlabs.com'),
  title: {
    default: 'Apex Flow Publishing House — a war-manual library across 12 series.',
    template: '%s | Apex Flow Publishing House',
  },
  description:
    'A war-manual library across 12 series, releasing book by book. Built on 13 years of operations at Spiker Carpet and Tile Care. Not therapist-speak — operator-grade self-help.',
  applicationName: 'Apex Flow Publishing House',
  authors: [{ name: 'Brian Spiker', url: `${env.siteUrl}/about-brian` }],
  creator: 'Brian Spiker',
  publisher: 'Apex Flow Publishing House',
  keywords: [
    'r-rated self-help',
    'war manual',
    'discipline books',
    'operator books',
    'Brian Spiker',
    'Apex Flow Publishing House',
  ],
  formatDetection: { telephone: false, email: false, address: false },
  other: { 'p:domain_verify': '01f0af0244665e2b9e0b2f102c9572ff' },
};

export const viewport: Viewport = {
  themeColor: '#060606',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geist.variable} ${fraunces.variable} ${jetbrainsMono.variable}`} suppressHydrationWarning>
      {/* suppressHydrationWarning on <body> swallows the mismatch from
          browser extensions (ColorZilla `cz-shortcut-listen`, Grammarly
          `data-gr-*`, Honey, etc.) that inject attributes before React
          hydrates. Scoped to this element only — the rest of the tree
          still gets full hydration checking. */}
      <body suppressHydrationWarning>
        <ChristmasPromo variant="banner" />
        {children}
        <Suspense fallback={null}>
          <ReferralCapture />
        </Suspense>
        <script src="https://www.apexflowlabs.com/af-growth.js" defer />
        <Script src="/pulse-status.js" strategy="afterInteractive" />
        <Script src="https://www.apexflowlabs.com/embed/apex-arcade.js" data-side="left" data-bottom="92" strategy="lazyOnload" />
        <NetworkFooter site="publishing" />
      </body>
    </html>
  );
}
