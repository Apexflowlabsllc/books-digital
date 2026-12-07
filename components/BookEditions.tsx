import { bookEditions, retailersForBook, type BookEditionData } from '@/lib/bookEditions';

export function BookEditions({ book }: { book: BookEditionData }) {
  const editions = bookEditions(book);
  const retailer = retailersForBook(book).at(0);
  return (
    <section aria-labelledby="book-editions" className="border border-line bg-bg-subtle p-4 sm:p-5">
      <h2 id="book-editions" className="font-display text-xl text-ink">Editions and availability</h2>
      {retailer && retailer.price !== undefined ? (
        <div className="mt-3">
          <a
            href={retailer.url}
            className="cta-primary inline-flex min-h-11 flex-wrap gap-x-2"
            data-track="buy_apple_books"
          >
            Buy ebook on Apple Books <span>${new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(retailer.price)} USD</span>
          </a>
          <p className="mt-2 text-xs text-ink-dim">U.S. Apple Books listing</p>
        </div>
      ) : (
        <p className="mt-2 text-sm text-ink-dim">No verified retail listing is available for this title.</p>
      )}
      {editions.length > 0 && (
        <dl className="mt-4 flex flex-wrap gap-x-5 gap-y-3 border-t border-line pt-4 text-sm">
          {editions.map(({ format, label, isbn }) => (
            <div key={format} id={'edition-' + format} className="scroll-mt-24">
              <dt className="text-ink">{label}</dt>
              {isbn && <dd className="tabular-nums text-ink-dim">ISBN {isbn}</dd>}
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}
