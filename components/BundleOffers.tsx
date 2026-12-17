'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { christmasActive } from '@/lib/christmas';
import { bundleOfferCards, libraryCheckoutLinks, type BundleContext } from '@/lib/bundleOffers';
import { familyDestination, type FamilyPlacement } from '@/lib/familyLinks';

// Prices render only after mount, and only while the Christmas checkout
// is actually open. The server HTML is the quote path, so a cached page
// cannot keep showing a collection price after that checkout closes.
export function BundleOffers({
  context,
  placement = 'book',
  mode = 'full',
}: {
  context?: BundleContext;
  placement?: FamilyPlacement;
  /** On the bundles checkout itself, series prices are already on the page. */
  mode?: 'full' | 'academy';
}) {
  const [priced, setPriced] = useState(false);
  useEffect(() => {
    setPriced(christmasActive());
  }, []);

  const cards = bundleOfferCards(priced, context).filter((card) => mode === 'full' || card.id === 'academy');
  const library = mode === 'full' ? libraryCheckoutLinks(priced) : [];
  const academy = familyDestination('academy', placement);

  return (
    <section aria-labelledby="bundle-offers" className="container-x py-14">
      <div className="border-t border-line pt-10">
        <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-accent">Upgrade the shelf</p>
        <h2 id="bundle-offers" className="mt-3 font-display text-3xl font-light text-ink md:text-4xl">
          {mode === 'academy' ? 'Books + Apex Flow Academy' : 'Complete topic / series bundles'}
        </h2>
        <p className="mt-3 max-w-[66ch] text-sm leading-relaxed text-ink-dim">
          {mode === 'academy'
            ? 'The series checkout is above. Pairing those books with Academy is a quote — this site does not list a combined price.'
            : 'Move from one book to the series it belongs to, or ask for the books together with Academy. A price appears only when that collection is on the live checkout. Otherwise this is a quote.'}
        </p>

        <ul className="mt-8 grid gap-4 lg:grid-cols-3">
          {cards.map((card) => (
            <li key={card.id} className="flex flex-col border border-line bg-bg-subtle p-6">
              <h3 className="font-display text-2xl text-ink">{card.title}</h3>
              {card.price ? (
                <p className="mt-3 font-display text-3xl text-ink">{card.price}</p>
              ) : (
                <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.18em] text-ink-mute">Quote</p>
              )}
              <p className="mt-3 flex-1 text-sm leading-relaxed text-ink-dim">{card.body}</p>
              <Link href={card.href} className="cta-secondary mt-6">
                <span>{card.cta}</span>
              </Link>
            </li>
          ))}
        </ul>

        {library.length > 0 ? (
          <p className="mt-6 text-sm text-ink-dim">
            Released library, same checkout:{' '}
            {library.map((offer, index) => (
              <span key={offer.id}>
                {index > 0 ? ' · ' : null}
                <Link href={offer.href} className="text-accent underline">
                  {offer.label} · {offer.price}
                </Link>
              </span>
            ))}
          </p>
        ) : null}

        <p className="mt-4 text-sm text-ink-dim">
          Academy on its own, without a bundle price:{' '}
          <a href={academy.links[0]?.href} target="_blank" rel="noopener noreferrer" className="text-accent underline">
            Apex Flow Academy
          </a>
          .
        </p>
      </div>
    </section>
  );
}
