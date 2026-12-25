import Image from 'next/image';
import Link from 'next/link';
import { PageShell } from '@/components/PageShell';
import { ChristmasCollection } from '@/components/ChristmasCollection';
import { ChristmasCountdown } from '@/components/ChristmasPromo';
import { JsonLdSchema } from '@/components/JsonLdSchema';
import { CHRISTMAS_PATH } from '@/lib/christmas';
import { openChristmasOffers } from '@/lib/christmas-catalog';
import { buildMetadata, fallbackPageSchema } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function generateMetadata() {
  const open = await openChristmasOffers();
  return buildMetadata({
    title: 'Christmas 2026 Book Bundles',
    description: open.length
      ? 'Gift Brian Spiker’s ebooks and audiobooks this Christmas. Pick three ebooks for $14.99 or shop series and library bundles with two printables.'
      : 'Christmas 2026 book bundles from Apex Flow Publishing House.',
    path: CHRISTMAS_PATH,
    image: { url: '/discipline-front-600.webp', width: 600, height: 900 },
  });
}

export default async function ChristmasPage() {
  // The sale hero and its prices show only while a bundle can be paid for.
  const open = await openChristmasOffers();
  const onSale = open.length > 0;
  return (
    <PageShell>
      <JsonLdSchema bundle={null} fallback={fallbackPageSchema(CHRISTMAS_PATH, 'Christmas 2026 Book Bundles')} />
      {onSale && (
        <section className="xmas-hero">
          <div className="container-x xmas-hero-grid">
            <div>
              <p className="xmas-eyebrow">Christmas 2026 · Apex Flow Publishing House</p>
              <h1>Gift a book.<br />Give them a <em>head start.</em></h1>
              <p className="xmas-muted mt-5 max-w-lg text-base sm:text-lg">Give someone a place to start with Brian Spiker’s 90-day action books. Pick three ebooks, give a full series, or shop the complete collection of released ebooks.</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link className="xmas-button" href="#christmas-bundles">Shop the bundles</Link>
                {open.some((offer) => offer.id === 'stocking-stuffer') && (
                  <Link className="xmas-button xmas-button-secondary" href="#stocking-stuffer">Pick 3 ebooks · $14.99</Link>
                )}
              </div>
              <div className="mt-8"><ChristmasCountdown /></div>
            </div>
            <div className="xmas-cover-wrap">
              <Image className="xmas-cover" src="/discipline-front-600.webp" width={600} height={900} sizes="(max-width: 640px) 45vw, 300px" alt="The Discipline Blueprint by Brian Spiker" preload />
            </div>
          </div>
        </section>
      )}
      {!onSale && <h1 className="container-x pt-16 font-display text-5xl">Christmas 2026</h1>}
      <ChristmasCollection path="/christmas" />
    </PageShell>
  );
}
