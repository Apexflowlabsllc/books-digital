import Link from 'next/link';
import { PageShell } from '@/components/PageShell';
import { Hero } from '@/components/Hero';
import { JsonLdSchema } from '@/components/JsonLdSchema';
import { getPageSeo } from '@/lib/api';
import { buildMetadata, fallbackPageSchema } from '@/lib/seo';

export const metadata = buildMetadata({
  title: 'Bundles — series + the 12-series everything bundle',
  description:
    'Explore single-series and full-library ebook and audiobook bundles.',
  path: '/bundles',
});

export const revalidate = 3600;

// The shared checkout endpoint does not sell publishing bundles.
const BUNDLES = [
  {
    name: 'Single-Series Bundle',
    note: 'One series · ebook',
    body: 'Pick any one of the 12 series. A single series in ebook. For the guy who knows exactly which fight he\'s in.',
  },
  {
    name: 'Series — Audio',
    note: 'One series · audiobook',
    body: 'One series in audio, narrated savage. For people who do their reading at 65 MPH between job sites.',
  },
  {
    name: 'The Twelve — Ebook Library',
    note: 'All 12 series · ebook',
    body: 'The complete programme in ebook. Every series. Every chapter. For the reader who wants the whole catalog in one purchase.',
  },
  {
    name: 'The Full Arsenal',
    note: 'All 12 series · ebook + audiobook',
    body: 'Ebooks and audiobooks across the full programme. The whole 90-day program across all 12 fronts.',
  },
];

export default async function BundlesPage() {
  const seo = await getPageSeo('/bundles');

  return (
    <PageShell>
      <JsonLdSchema bundle={seo} fallback={fallbackPageSchema('/bundles', 'Bundles')} />

      <Hero
        eyebrow="Bundles"
        title={
          <>
            Because buying 53 books one at a time{' '}
            <span className="metallic-text">is exhausting.</span>
          </>
        }
        body="Pick a single series, or explore the full library in ebook and audiobook."
      />

      <section className="container-x py-16">
        <div className="grid gap-6 md:grid-cols-2">
          {BUNDLES.map((b) => (
            <div key={b.name} className="flex flex-col border border-line bg-bg-subtle p-8">
              <p className="eyebrow">{b.note}</p>
              <h2 className="mt-3 font-display text-3xl text-ink">{b.name}</h2>
              <p className="mt-4 flex-1 text-sm text-ink-dim">{b.body}</p>
              <p className="mt-6 text-sm text-ink-dim">Online checkout is currently unavailable.</p>
              <Link href="/contact" className="cta-secondary mt-3 self-start">
                Ask about this bundle<span className="sr-only"> — {b.name}</span>
              </Link>
            </div>
          ))}
        </div>
      </section>

      <section className="border-t border-line bg-bg-subtle">
        <div className="container-x py-16">
          <div className="grid gap-4">
            <Link
              href="/founder-edition"
              className="flex flex-col gap-2 border border-accent/40 bg-bg p-8 hover:border-accent transition-colors"
            >
              <p className="eyebrow text-accent">$9,999 tier</p>
              <p className="font-display text-2xl text-ink">Founder Edition →</p>
              <p className="text-sm text-ink-dim">
                Signed 636-book hardcover set + one-hour call
                with Brian. Application only. 100 spots ever.
              </p>
            </Link>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
