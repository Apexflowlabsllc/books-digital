import { ArrowRight } from 'lucide-react';
import { storeTrackId } from '@/lib/ebookStores';
import { buyTodayPicks, starterBooks } from '@/lib/startHere';

// Single books a visitor can buy today. It takes the place of the
// bundle cards whenever the bundles are not open for sale.
export function StartHereBuy({ variant }: { variant: 'home' | 'page' }) {
  const books = starterBooks(variant === 'home' ? buyTodayPicks : undefined);

  if (variant === 'home') {
    return (
      <section className="deals deals-books" aria-labelledby="deals-t">
        <div className="deals-head">
          <p className="film-kicker">Buy today</p>
          <h2 id="deals-t">Pick one book.<br /><em>Start today.</em></h2>
        </div>
        <ul className="deals-grid">
          {books.map(({ book, prompt, store, price }, i) => (
            <li key={book.slug} style={{ ['--i' as string]: i }}>
              <a className="deals-cover" href={'/books/' + book.slug} tabIndex={-1} aria-hidden="true">
                <img src={'/jackets/' + book.id + '-480.webp'} alt="" width={480} height={768} loading="lazy" decoding="async" />
              </a>
              <h3>{book.title}</h3>
              {price && <p className="deals-price">{price}</p>}
              <p>{prompt}</p>
              {store ? (
                <>
                  <a className="film-cta" href={store.url} data-track={storeTrackId(store.name)}>
                    Get the ebook{price && ' · ' + price}
                  </a>
                  <a className="deals-more" href={'/books/' + book.slug} data-track="featured_book">
                    All stores and details <ArrowRight size={15} aria-hidden="true" />
                  </a>
                </>
              ) : (
                <a className="film-cta" href={'/books/' + book.slug} data-track="featured_book">See the book</a>
              )}
            </li>
          ))}
        </ul>
      </section>
    );
  }

  return (
    <section className="container-x py-12 sm:py-16" aria-labelledby="start-buy-title">
      <h2 id="start-buy-title" className="font-display text-4xl">Start with one book</h2>
      <p className="mt-3 max-w-2xl text-ink-dim">Every book is sold on its own. Pick the one that sounds like your day.</p>
      <ul className="mt-7 grid gap-5 sm:grid-cols-3">
        {books.map(({ book, prompt, store, price }) => (
          <li key={book.slug} className="flex flex-col border border-line bg-bg p-6">
            <p className="text-ink-dim">{prompt}</p>
            <h3 className="mt-3 font-display text-2xl text-ink">{book.title}</h3>
            <div className="mt-auto pt-6">
              {store ? (
                <>
                  <a className="cta-primary" href={store.url} data-track={storeTrackId(store.name)}>
                    Get the ebook{price && ' · ' + price}
                  </a>
                  <p className="mt-3 text-sm text-ink-dim">
                    Sold on {store.name}. <a className="underline" href={'/books/' + book.slug} data-track="featured_book">See the book and other stores</a>
                  </p>
                </>
              ) : (
                <a className="cta-primary" href={'/books/' + book.slug} data-track="featured_book">See the book</a>
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
