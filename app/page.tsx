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

const HOME_SCHEMA_EXTRA = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': 'https://books.apexflowlabs.com/#organization-topics',
      name: 'Apex Flow Publishing House',
      url: 'https://books.apexflowlabs.com/',
      knowsAbout: [
        'Self-Help Books',
        '90-Day Habit and Focus Guides',
        'Stress Management Guides',
        'Digital Publishing',
        'Personal Development Library',
      ],
    },
    {
      '@type': 'FAQPage',
      mainEntity: [
        { '@type': 'Question', name: 'What is Apex Flow Publishing House?', acceptedAnswer: { '@type': 'Answer', text: 'Apex Flow Publishing House is the digital publishing catalog of Apex Flow Labs LLC, featuring 636 practical self-help books in 12 series by Brian Spiker.' } },
        { '@type': 'Question', name: 'How many books are in the catalog?', acceptedAnswer: { '@type': 'Answer', text: 'The Spiker Library includes 636 self-help books organized across 12 practical series.' } },
        { '@type': 'Question', name: 'What topics do the books cover?', acceptedAnswer: { '@type': 'Answer', text: 'Books focus on practical 90-day guides for building habits, handling stress, improving focus, and everyday personal development.' } },
        { '@type': 'Question', name: 'Where can I buy or read the books?', acceptedAnswer: { '@type': 'Answer', text: 'Browse the full catalog at https://books.apexflowlabs.com/ with links to Apple Books, Google Play Books, and direct library pages.' } },
        { '@type': 'Question', name: 'Are the books organized into series?', acceptedAnswer: { '@type': 'Answer', text: 'Yes. All 636 titles are grouped into 12 themed series so readers can pick a specific area and follow a structured 90-day path.' } },
        { '@type': 'Question', name: 'Who is the author of the Spiker Library?', acceptedAnswer: { '@type': 'Answer', text: 'The 636-book self-help catalog is written by Brian Spiker, founder of Apex Flow Labs LLC.' } },
        { '@type': 'Question', name: 'Does Apex Flow Publishing House publish other imprints?', acceptedAnswer: { '@type': 'Answer', text: 'Apex Flow Publishing House is part of the Apex Flow Labs ecosystem alongside Apex Flow Kids and other Apex Flow media properties.' } },
        { '@type': 'Question', name: 'How can I get help with a book or order?', acceptedAnswer: { '@type': 'Answer', text: 'Visit https://books.apexflowlabs.com/ or email support@apexflowlabs.com for catalog and reader support.' } },
      ],
    },
  ],
};

export default function HomePage() {
  return <LibraryShell storefront>
    <JsonLdSchema bundle={null} fallback={fallbackPageSchema('/','Apex Flow Publishing House')} />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(HOME_SCHEMA_EXTRA) }} />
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
