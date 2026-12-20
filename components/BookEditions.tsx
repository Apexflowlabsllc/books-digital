import { bookEditions, retailersForBook } from '@/lib/bookEditions';
import type { BookDetail } from '@/lib/types';

export function BookEditions({ book }: { book: BookDetail }) {
  const editions = bookEditions(book);
  const retailers = retailersForBook(book);
  if (!editions.length) return null;

  return (
    <section aria-label="Book editions" className="border border-line bg-bg-subtle p-5 text-sm">
      <h2 className="eyebrow mb-3">Editions</h2>
      <dl className="grid gap-y-3">
        {editions.map(({ format, label, isbn }) => (
          <div key={format} id={`edition-${format}`} className="scroll-mt-24">
            <dt className="text-ink">{label}</dt>
            <dd className="tabular-nums text-ink-dim">{isbn ? `ISBN ${isbn}` : 'ISBN unavailable'}</dd>
            {retailers.filter((retailer) => retailer.format === format).map((retailer) => (
              <dd key={retailer.url}>
                <a className="inline-flex min-h-11 items-center text-accent underline" href={retailer.url}>
                  Buy on {retailer.name}{retailer.country === 'US' ? ' (U.S.)' : ''}
                </a>
              </dd>
            ))}
          </div>
        ))}
      </dl>
    </section>
  );
}
