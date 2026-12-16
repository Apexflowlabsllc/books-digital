import Script from 'next/script';

import { JsonLdSchema } from '@/components/JsonLdSchema';
import { Bookstore } from '@/components/library/Bookstore';
import { LibraryShell } from '@/components/library/LibraryShell';
import { jacket, titles } from '@/lib/library';
import { env } from '@/lib/env';
import { buildMetadata, fallbackPageSchema } from '@/lib/seo';

const description = 'Choose a practical 90-day guide to building habits, handling stress or finding focus. Explore 636 self-help books in 12 series by Brian Spiker.';
export const metadata = buildMetadata({
  title: 'Self-Help Books by Brian Spiker',
  description,
  path: '/',
  image: { url: new URL('/og-library.jpg', env.siteUrl).href, width: 1200, height: 630 },
});

export const revalidate = 300;

export default function HomePage() {
  return <LibraryShell storefront>
    <JsonLdSchema bundle={null} fallback={fallbackPageSchema('/','Apex Flow Publishing House')} />
    <Bookstore />
    <section className="af-pulse-home" aria-labelledby="pulse-home-title">
      <div className="af-wrap">
        <p className="af-pulse-kicker">Live right now</p>
        <h2 id="pulse-home-title">Apex Flow Pulse</h2>
        <p className="af-pulse-lede">Our own live tracker: what AI answer engines say about the Spiker Library, measured in real time.</p>
        <a className="af-pulse-cta" href="/pulse">Open the full Pulse</a>
      </div>
      <div data-apex-pulse-showcase="apex-flow-publishing" data-mode="page" />
      <Script src="https://www.apexflowlabs.com/pulse-showcase.js" strategy="lazyOnload" />
    </section>
  </LibraryShell>;
}
