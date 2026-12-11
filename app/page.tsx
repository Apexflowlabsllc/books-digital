import Script from 'next/script';

import { JsonLdSchema } from '@/components/JsonLdSchema';
import { Bookstore } from '@/components/library/Bookstore';
import { LibraryShell } from '@/components/library/LibraryShell';
import { jacket, titles } from '@/lib/library';
import { env } from '@/lib/env';
import { buildMetadata, fallbackPageSchema } from '@/lib/seo';

const description = 'Browse all 636 books by Brian Spiker across 12 series from Apex Flow Publishing House.';
export const metadata = buildMetadata({
  title: 'The Spiker Library',
  description,
  path: '/',
  image: { url: new URL('/og-library.jpg', env.siteUrl).href, width: 1200, height: 630 },
});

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
