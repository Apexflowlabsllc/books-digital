import type { BookDetail } from '@/lib/types';

/**
 * THE ISBN OF EACH EDITION, AS BOWKER HOLDS IT.
 *
 * A librarian, a bookshop and a reader ordering by number all need the ISBN,
 * and each edition has its own. The numbers come from lib/isbn.ts, which
 * follows the Bowker record and prints nothing Bowker does not have, so an
 * edition with no number on file is simply left out. With none at all the
 * block does not render.
 *
 * This is reference data, so it sits low on the page beside the other facts
 * about the book and stays out of the way of the buy box.
 */
const LABEL: Array<{ key: 'ebook_isbn' | 'paperback_isbn' | 'hardcover_isbn'; label: string }> = [
  { key: 'ebook_isbn', label: 'Ebook (EPUB)' },
  { key: 'paperback_isbn', label: 'Paperback' },
  { key: 'hardcover_isbn', label: 'Hardcover' },
];

export function BookEditions({ book }: { book: BookDetail }) {
  const rows = LABEL.filter((r) => book[r.key]);
  if (!rows.length) return null;
  return (
    <div className="border border-line bg-bg-subtle p-5 text-sm">
      <p className="eyebrow mb-2">ISBN</p>
      <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2">
        {rows.map((r) => (
          <div key={r.key} className="contents">
            <dt className="text-ink-dim">{r.label}</dt>
            <dd className="tabular-nums text-ink">{book[r.key]}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
