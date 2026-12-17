'use client';

import { useRef, useState } from 'react';
import { CHRISTMAS_OFFERS, christmasPrice, selectChristmasBooks, type ChristmasBook, type ChristmasOffer } from '@/lib/christmas';

type Props = {
  books: ChristmasBook[];
  series: { slug: string; name: string }[];
  complete: boolean;
  configured: readonly string[];
  initialSeries?: string;
};

export function ChristmasOffers(props: Props) {
  return (
    <div className="xmas-offer-grid">
      {CHRISTMAS_OFFERS.map((offer) => <OfferCard key={offer.id} offer={offer} {...props} />)}
    </div>
  );
}

function OfferCard({ offer, books, series, complete, configured, initialSeries = '' }: Props & { offer: ChristmasOffer }) {
  const seriesReady = offer.scope === 'series' && series.some((entry) => entry.slug === initialSeries);
  const [selectedSeries, setSelectedSeries] = useState(seriesReady ? initialSeries : '');
  const [picks, setPicks] = useState<string[]>([]);
  const [search, setSearch] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const attempt = useRef<{ selection: string; id: string } | null>(null);
  const selection = selectChristmasBooks(offer, books, selectedSeries, picks);
  const readyAudio = offer.audio ? selection.filter((book) => book.audioReady).length : 0;
  const siteReady = configured.includes(offer.id) && (offer.scope === 'pick' || complete);
  const selectionReady = selection.length > 0 && selection.every((book) => book.ebookReady);
  const query = search.trim().toLowerCase();
  const selectedBooks = books.filter((book) => picks.includes(book.id));
  const seriesNames = new Map(series.map((entry) => [entry.slug, entry.name]));
  const matchingBooks = offer.scope === 'pick' && query
    ? books.filter((book) => book.ebookReady && !picks.includes(book.id) &&
      `${book.title} ${seriesNames.get(book.series) ?? ''}`.toLowerCase().includes(query)).slice(0, 10)
    : [];

  async function buy() {
    if (pending || !siteReady || !selectionReady) return;
    setError('');
    setPending(true);
    const key = JSON.stringify({ series: selectedSeries, picks });
    try {
      if (attempt.current?.selection !== key) attempt.current = { selection: key, id: crypto.randomUUID() };
      const response = await fetch('/api/christmas/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ offer: offer.id, series: selectedSeries, books: picks, requestId: attempt.current.id }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(typeof data.error === 'string' ? data.error : 'Checkout is temporarily unavailable. Please try again.');
        setPending(false);
        return;
      }
      const checkout = new URL(data.url);
      if (checkout.origin !== 'https://checkout.stripe.com') throw new Error('Invalid checkout URL');
      window.location.assign(checkout.href);
    } catch {
      setError('Checkout is temporarily unavailable. Please try again.');
      setPending(false);
    }
  }

  return (
    <article id={offer.id} className="xmas-offer">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="xmas-eyebrow">{offer.edition}</p>
          <h3 className="mt-2 font-display text-3xl">{offer.name}</h3>
        </div>
        <p className="font-display text-3xl">{christmasPrice(offer.cents)}</p>
      </div>
      <p className="xmas-muted mt-3">{offer.description}</p>
      {offer.scope === 'series' && (
        <label className="mt-5 block">
          <span className="text-sm font-medium">Choose a series</span>
          <select className="xmas-input" value={selectedSeries} disabled={pending} onChange={(event) => {
            setSelectedSeries(event.target.value);
            setError('');
          }}>
            <option value="">Select a series</option>
            {series.map(({ slug, name }) => {
              const available = books.some((book) => book.series === slug);
              return <option key={slug} value={slug} disabled={!available}>{name}{available ? '' : ' · Ebooks coming soon'}</option>;
            })}
          </select>
        </label>
      )}
      {offer.scope === 'pick' && (
        <div className="mt-5">
          <label className="block">
            <span className="text-sm font-medium">Find ebooks by title or series</span>
            <input className="xmas-input" type="search" value={search} maxLength={140} disabled={pending || picks.length === 3}
              onChange={(event) => setSearch(event.target.value)} />
          </label>
          <p className="xmas-muted mt-2 text-sm" aria-live="polite">{picks.length} of 3 ebooks selected</p>
          {selectedBooks.length > 0 && (
            <ul className="mt-2 grid gap-2">
              {selectedBooks.map((book) => (
                <li key={book.id} className="flex flex-wrap items-center justify-between gap-2 text-sm">
                  {book.title}
                  <button type="button" className="min-h-10 underline" disabled={pending} aria-label={`Remove ${book.title}`}
                    onClick={() => { setPicks(picks.filter((id) => id !== book.id)); setError(''); }}>Remove</button>
                </li>
              ))}
            </ul>
          )}
          {matchingBooks.length > 0 && picks.length < 3 && (
            <ul className="mt-2 grid gap-1">
              {matchingBooks.map((book) => (
                <li key={book.id}>
                  <button type="button" className="xmas-pick" disabled={pending} onClick={() => {
                    setPicks([...picks, book.id]);
                    setSearch('');
                    setError('');
                  }}>Add {book.title} <span className="xmas-muted">· {seriesNames.get(book.series)}</span></button>
                </li>
              ))}
            </ul>
          )}
          {query && matchingBooks.length === 0 && <p className="xmas-muted mt-2 text-sm">No eligible ebooks match that search.</p>}
        </div>
      )}
      {selection.length > 0 && offer.scope !== 'pick' && (
        <details className="mt-5 text-sm">
          <summary className="min-h-10 cursor-pointer">
            {selection.length} released ebooks{offer.audio ? ` · ${readyAudio} audiobooks ready` : ''}
          </summary>
          <ul className="xmas-book-list">
            {selection.map((book) => (
              <li key={book.id}>
                {book.title}
                {offer.audio && <span className="xmas-muted block">{book.audioReady ? 'Audiobook ready' : 'audio coming Jan 2027'}</span>}
              </li>
            ))}
          </ul>
        </details>
      )}
      {offer.audio && <p className="xmas-muted mt-3 text-sm">For titles still in production, audio coming Jan 2027.</p>}
      <div className="mt-auto pt-6">
        <button type="button" className="xmas-button w-full" disabled={!siteReady || !selectionReady || pending} onClick={buy}>
          {pending ? 'Opening Stripe Checkout…' : `Buy ${offer.name} · ${christmasPrice(offer.cents)}`}
        </button>
        {(!siteReady || (selection.length > 0 && !selectionReady)) && (
          <p className="xmas-muted mt-2 text-sm">Online checkout is temporarily unavailable for this bundle.</p>
        )}
        {error && <p role="alert" className="mt-2 text-sm">{error}</p>}
      </div>
    </article>
  );
}
