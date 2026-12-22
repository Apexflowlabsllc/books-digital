import Link from 'next/link';
import { BookOpen, Gift, Headphones } from 'lucide-react';
import { JsonLdSchema } from '@/components/JsonLdSchema';
import { ChristmasOffers } from '@/components/ChristmasOffers';
import { StartHereBuy } from '@/components/library/StartHereBuy';
import { CHRISTMAS_FAQ, CHRISTMAS_OFFERS, christmasActive } from '@/lib/christmas';
import { getChristmasCatalog, openChristmasOffers } from '@/lib/christmas-catalog';
import { env } from '@/lib/env';

export async function ChristmasCollection({ path }: { path: '/christmas' | '/bundles' }) {
  if (!christmasActive()) {
    return (
      <section className="container-x py-16">
        <h2 className="font-display text-4xl">Christmas bundle dates</h2>
        <p className="mt-4 text-ink-dim">The Christmas promotion runs December 6–26, 2026. If you placed an order, open your library through the link in your order email.</p>
        <Link href="/books" className="cta-primary mt-6">Browse books</Link>
      </section>
    );
  }

  // No bundle can be paid for: say so, and show books that can be bought today.
  const open = (await openChristmasOffers()).map((offer) => offer.id as string);
  if (!open.length) {
    return (
      <>
        <section className="container-x pt-12">
          <p className="max-w-2xl text-ink-dim">The Christmas bundles are not on sale right now. Every book is sold on its own. Three good places to start are below.</p>
        </section>
        <StartHereBuy variant="page" />
      </>
    );
  }

  const catalog = await getChristmasCatalog();
  const url = env.siteUrl + path;
  const offers = CHRISTMAS_OFFERS.map((offer) => {
    const purchasable = open.includes(offer.id);
    return {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: offer.name + ' · ' + offer.edition,
      description: offer.description,
      brand: { '@type': 'Brand', name: 'Apex Flow Publishing House' },
      image: env.siteUrl + '/discipline-front-600.webp',
      sku: 'christmas-2026-' + offer.id,
      offers: {
        '@type': 'Offer',
        url: url + '#' + offer.id,
        price: (offer.cents / 100).toFixed(2),
        priceCurrency: 'USD',
        priceValidUntil: '2026-12-26',
        availability: 'https://schema.org/' + (purchasable ? 'InStock' : 'OutOfStock'),
      },
    };
  });
  const faq = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: CHRISTMAS_FAQ.map(({ q, a }) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: a },
    })),
  };

  return (
    <>
      <JsonLdSchema bundle={null} fallback={[...offers, faq]} />
      <section id="christmas-bundles" className="container-x scroll-mt-28 py-12 sm:py-20">
        <h2 className="font-display text-4xl sm:text-5xl">Choose their Christmas bundle</h2>
        <p className="mt-3 max-w-2xl text-ink-dim">Collections cover the ebooks released at checkout. Open a bundle’s book list to see which titles and audiobooks are included.</p>
        <div className="mt-7">
          <ChristmasOffers {...catalog} open={open} />
        </div>
      </section>
      <section className="xmas-bonus">
        <div className="container-x py-12 sm:py-16">
          <h2 className="font-display text-4xl">With every Christmas bundle</h2>
          <div className="mt-8 grid gap-7 sm:grid-cols-3">
            <div>
              <Headphones size={22} aria-hidden />
              <h3 className="mt-4 font-display text-2xl">Free podcast episodes</h3>
              <p className="xmas-muted mt-2">Listen to the episode for each included book that has one.</p>
            </div>
            <div>
              <Gift size={22} aria-hidden />
              <h3 className="mt-4 font-display text-2xl">Printable gift card</h3>
              <p className="xmas-muted mt-2">Put something under the tree, even when the books arrive by email.</p>
            </div>
            <div>
              <BookOpen size={22} aria-hidden />
              <h3 className="mt-4 font-display text-2xl">90-Day Discipline Tracker</h3>
              <p className="xmas-muted mt-2">Use the books’ daily truth, action and reflection format to keep track of the work.</p>
            </div>
          </div>
        </div>
      </section>
      <section className="container-x py-12 sm:py-20">
        <h2 className="font-display text-4xl">Christmas bundle FAQ</h2>
        <div className="mt-7 grid max-w-3xl gap-3">
          {CHRISTMAS_FAQ.map(({ q, a }) => (
            <details key={q} className="xmas-faq">
              <summary>{q}</summary>
              <p className="xmas-muted px-5 pb-5">{a}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
