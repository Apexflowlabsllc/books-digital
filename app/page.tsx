import { ArrowRight, Compass, Repeat2, Shield } from 'lucide-react';
import { JsonLdSchema } from '@/components/JsonLdSchema';
import { BookWall } from '@/components/library/BookWall';
import { BookGrid } from '@/components/library/LibraryCards';
import { LibraryShell } from '@/components/library/LibraryShell';
import { findTitle, lowestVerifiedPrice, shelves, subjects, titles, usd } from '@/lib/library';
import { env } from '@/lib/env';
import { buildMetadata, fallbackPageSchema } from '@/lib/seo';

const description = 'Apex Flow Publishing House is an independent self-help library by Brian Spiker. Explore 636 titles across 12 series, from building habits to finding direction.';
export const metadata = buildMetadata({
  title: 'Apex Flow Publishing House | Self-help books by Brian Spiker',
  description, path: '/', image: { url: new URL('/wall/wall-wide.webp', env.siteUrl).href, width: 1610, height: 760 },
});

const featured = ['standards-beat-goals', 'show-up-anyway', 'the-discipline-blueprint', 'no-one-cares'].flatMap((slug) => {
  const book = findTitle(slug);
  return book ? [book] : [];
});
const startingPoints = [
  { subject: subjects[0], icon: Repeat2 },
  { subject: subjects[7], icon: Shield },
  { subject: subjects[9], icon: Compass },
];

export default function HomePage() {
  return (
    <LibraryShell>
      <JsonLdSchema bundle={null} fallback={fallbackPageSchema('/', 'Apex Flow Publishing House')} />
      <section className="af-wrap af-hero">
        <div>
          <p className="af-kicker"><span aria-hidden="true">✦</span> The Brian Spiker library</p>
          <h1>A library for<br /> <em>turning points.</em></h1>
        </div>
        <div className="af-hero-copy">
          <p>Self-help books for building better habits, making a comeback, and deciding what comes next.</p>
          <a className="af-primary" href="/books" data-track="browse_books">Browse all books <ArrowRight size={21} aria-hidden="true" /></a>
          <p className="af-price-line">Ebooks from {usd.format(lowestVerifiedPrice)} on Apple Books (U.S.)</p>
        </div>
      </section>

      <BookWall shelves={shelves} count={titles.length} />

      <section className="af-wrap af-home-section" aria-labelledby="starting-points">
        <div className="af-section-heading">
          <div><p className="af-kicker">Find your starting point</p><h2 id="starting-points">What are you working on?</h2></div>
          <a className="af-text-link" href="/problems">Browse all problems <ArrowRight size={19} aria-hidden="true" /></a>
        </div>
        <div className="af-topic-grid">
          {startingPoints.map(({ subject, icon: Icon }) => (
            <a key={subject.key} href={'/books?problem=' + subject.key} className="af-topic-card">
              <span className="af-topic-icon"><Icon size={25} strokeWidth={1.9} aria-hidden="true" /></span>
              <h3>{subject.label}</h3><p>{subject.description}</p>
              <ArrowRight className="af-topic-arrow" size={22} aria-hidden="true" />
            </a>
          ))}
        </div>
      </section>
      <section className="af-home-featured" aria-labelledby="featured-books">
        <div className="af-wrap af-home-section">
          <div className="af-section-heading">
            <div><p className="af-kicker">From the Discipline series</p><h2 id="featured-books">Start with discipline</h2></div>
            <a href="/series/discipline-blueprint" className="af-text-link">See the full series <ArrowRight size={19} aria-hidden="true" /></a>
          </div>
          <BookGrid books={featured} />
        </div>
      </section>
    </LibraryShell>
  );
}

