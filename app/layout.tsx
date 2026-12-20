import NetworkFooter from "../components/ecosystem/NetworkFooter";
import Script from "next/script";
import type { Metadata, Viewport } from 'next';
import { env } from '@/lib/env';
import { Suspense } from 'react';
import { ReferralCapture } from '@/components/ReferralCapture';
import { PainBanner } from '@/components/library/PainBanner';
import { BookMagic } from '@/components/library/BookMagic';

import './globals.css';
import './christmas.css';
import './library.css';
import './legacy.css';

export const metadata: Metadata = {
  facebook: { appId: '1014923684650270' },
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
        <BookMagic />
        <PainBanner />
        {children}
        <NetworkFooter site="publishing" />
        <Suspense fallback={null}><ReferralCapture /></Suspense>
        <script src="/embed/apex-events.js" async fetchPriority="low" />
      <Script src="https://www.apexflowlabs.com/af-growth.js" strategy="afterInteractive" /><Script src="https://assist.159.223.109.53.nip.io/w.js" data-side="right" strategy="lazyOnload" /></body>
    </html>
  );
}

