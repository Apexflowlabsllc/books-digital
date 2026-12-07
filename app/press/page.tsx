import Link from 'next/link';
import { PageShell } from '@/components/PageShell';
import { Hero } from '@/components/Hero';
import { JsonLdSchema } from '@/components/JsonLdSchema';
import { getPageSeo } from '@/lib/api';
import { buildMetadata, fallbackPageSchema } from '@/lib/seo';

export const metadata = buildMetadata({
  title: 'Press — Apex Flow Publishing House',
  description:
    'Facts about Apex Flow Publishing House, a short biography of Brian Spiker and contact information for interviews and review copies.',
  path: '/press',
});

export const revalidate = 3600;

const FACTS = [
  ['Founder', 'Brian Spiker'],
  ['Original business', 'Spiker Carpet and Tile Care (since 2013 · spikercarpetandtilecare.com)'],
  ['What Spiker does', 'Carpet cleaning + protection · upholstery cleaning + protection · tile and grout cleaning + sealing · pet odor removal (enzymes for urine, treatment for wet-dog oils)'],
  ['Library size', '636-title programme · 12 series · 53 titles per series · releasing book by book'],
  ['Cadence', 'One short chapter per day · 90 chapters per book'],
  ['Retail listings', 'See each book page for verified sellers and prices.'],
  ['Founder Edition', '$9,999 — 100 founding spots ever · application only'],
  ['Audiobook narration', 'AI-narrated · supervised by Brian'],
];

export default async function PressPage() {
  const seo = await getPageSeo('/press');

  return (
    <PageShell>
      <JsonLdSchema bundle={seo} fallback={fallbackPageSchema('/press', 'Press kit')} />

      <Hero
        eyebrow="Press kit"
        title={
          <>
            <span className="metallic-text">Press kit.</span> Just the facts.
          </>
        }
        body="Request an interview with Brian Spiker or review copies from Apex Flow Publishing House."
      />

      <section className="container-x py-16">
        <div className="grid gap-12 md:grid-cols-[2fr_3fr]">
          <div>
            <p className="eyebrow mb-3">One-liner</p>
            <h2 className="font-display text-3xl text-ink md:text-4xl">
              <span className="metallic-text">R-rated self-help</span> from a guy who&apos;s cleaned
              carpets since 2013.
            </h2>
            <p className="mt-4 text-ink-dim">
              That&apos;s the whole story in one sentence. The rest is supporting evidence.
            </p>
          </div>

          <div>
            <p className="eyebrow mb-3">Fact sheet</p>
            <dl className="border border-line bg-bg-subtle">
              {FACTS.map(([k, v], i) => (
                <div
                  key={i}
                  className="grid gap-1 border-b border-line p-4 last:border-b-0 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] sm:gap-4"
                >
                  <dt className="text-xs uppercase tracking-widest text-ink-mute">{k}</dt>
                  <dd className="min-w-0 break-words text-sm text-ink">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section className="border-t border-line bg-bg-subtle">
        <div className="container-x py-16">
          <p className="eyebrow mb-3 text-accent">Boilerplate (use this in articles)</p>
          <div className="border border-line bg-bg p-6 text-sm text-ink leading-relaxed md:p-8">
            <p>
              Brian Spiker started Spiker Carpet and Tile Care in 2013. The business does carpet
              cleaning, upholstery cleaning, tile and grout cleaning and sealing, and pet odor
              removal — including enzyme treatment for urine and microbiological oil treatment
              for wet-dog smells. He writes the self-help books published by Apex Flow Publishing
              House, a catalog of 636 titles across 12 series, and founded Apex Flow Labs.
            </p>
          </div>
        </div>
      </section>

      <section className="container-x py-16">
        <div className="grid gap-4 md:grid-cols-3">
          <Link
            href="/about-brian"
            className="border border-line bg-bg-subtle p-6 hover:border-accent transition-colors"
          >
            <p className="eyebrow">About Brian</p>
            <p className="mt-2 font-display text-xl text-ink">Background + bio →</p>
          </Link>
          <Link
            href="/brian-spiker-real-world-proof"
            className="border border-line bg-bg-subtle p-6 hover:border-accent transition-colors"
          >
            <p className="eyebrow">The proof page</p>
            <p className="mt-2 font-display text-xl text-ink">Receipts + Spiker reviews →</p>
          </Link>
          <a
            href="mailto:press@apexflowlabs.com"
            className="border border-line bg-bg-subtle p-6 hover:border-accent transition-colors"
          >
            <p className="eyebrow">Press contact</p>
            <p className="mt-2 font-display text-xl text-ink">press@apexflowlabs.com →</p>
          </a>
        </div>
      </section>
    </PageShell>
  );
}
