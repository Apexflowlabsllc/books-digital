import Link from 'next/link';
import { PageShell } from '@/components/PageShell';
import { getCatalog } from '@/lib/api';
import { CHRISTMAS_BONUSES } from '@/lib/christmas';
import { christmasFiles } from '@/lib/christmas-storage';
import { paidChristmasOrder } from '@/lib/christmas-stripe';
import { seriesNumberFromBook } from '@/lib/series-status';
import { holidayBookTitles, holidayBundles } from '@/lib/holiday-bundles';

export const dynamic = 'force-dynamic';
export const metadata = {
  title: 'Your ebook library',
  robots: { index: false, follow: false },
  referrer: 'no-referrer' as const,
};

export default async function ChristmasLibrary({ searchParams }: { searchParams: Promise<{ session_id?: string }> }) {
  const sp = await searchParams;
  const id = typeof sp.session_id === 'string' ? sp.session_id : '';
  const order = await paidChristmasOrder(id).catch(() => null);

  if (!order) {
    return (
      <PageShell>
        <section className="container-x py-16">
          <h1 className="font-display text-4xl">Your ebook library</h1>
          <p className="mt-4 text-ink-dim">We couldn’t confirm this order. Open the link from your delivery email or try again in a moment.</p>
          <Link href="/contact" className="cta-secondary mt-5">Get order help</Link>
        </section>
      </PageShell>
    );
  }

  const fixed = holidayBundles.find(({ id }) => id === order.offer.id);
  const [catalog, files] = await Promise.all([fixed ? null : getCatalog(), christmasFiles().catch(() => null)]);
  const titles = new Map(catalog?.books.map((book) => [
    `s${String(seriesNumberFromBook(book)).padStart(2, '0')}_b${String(book.book_number).padStart(2, '0')}`,
    book.title,
  ]));
  const download = (file: string) => '/api/christmas/download?' + new URLSearchParams({ session_id: id, file });
  const bonuses = fixed ? (fixed.giftCard ? [{ name: 'Printable gift card', filename: fixed.id + '-gift-card.pdf' }] : []) : CHRISTMAS_BONUSES;

  return (
    <PageShell>
      <section className="container-x py-14">
        <p className="xmas-eyebrow">{order.offer.name} · {order.offer.edition}</p>
        <h1 className="mt-2 font-display text-5xl">Your ebook library</h1>
        <p className="mt-5 max-w-2xl text-ink-dim">Keep your order email to return to this library. For gifts, forward the private link when you’re ready to share the books.</p>
        <ul className="mt-6 flex flex-wrap gap-3">
          {bonuses.map(({ name, filename }) => (
            <li key={filename}><a href={download(filename)} className="cta-secondary">{name} · PDF</a></li>
          ))}
        </ul>
        {!files && <p className="mt-7 text-ink-dim">Book downloads are temporarily unavailable. Refresh the page or contact support if the issue persists.</p>}
        {files && (
          <ul className="mt-8 grid gap-3 md:grid-cols-2">
            {order.books.map((book) => (
              <li key={book} className="border border-line bg-bg-subtle p-5">
                <h2 className="font-display text-2xl">{titles.get(book) ?? holidayBookTitles[book] ?? `Series ${book.slice(1, 3)} · Book ${book.slice(5)}`}</h2>
                <div className="mt-4 flex flex-wrap gap-x-4 gap-y-3 text-sm">
                  {([['.epub', 'EPUB'], ['.pdf', 'PDF'], ...(order.offer.audio ? [['.mp3', 'Audiobook']] : []), ['.podcast.mp3', 'Free podcast']] as const)
                    .filter(([ext]) => (!fixed || ext === '.epub') && files.has(book + ext))
                    .map(([ext, label]) => <a key={ext} className="text-accent underline" href={download(book + ext)}>{label}</a>)}
                  {order.offer.audio && !files.has(book + '.mp3') && <p className="text-ink-dim">audio coming Jan 2027</p>}
                  {(!files.has(book + '.epub') || (!fixed && !files.has(book + '.pdf'))) && <Link className="text-accent underline" href="/contact">Get help with this ebook</Link>}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </PageShell>
  );
}
