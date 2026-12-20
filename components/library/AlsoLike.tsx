import { ArrowUpRight } from 'lucide-react';
import { bookSummary, findTitle, titles, type LibraryBook } from '@/lib/library';
import { pickCategoryBooks, pickRelatedBooks } from '@/lib/relatedBooks';
import { BookGrid } from './LibraryCards';

const catalog = titles.map(bookSummary);
const sister = (url: string, spot: string) => url + '?utm_source=books&utm_medium=apex_network&utm_campaign=family_crosssell&utm_content=' + spot;

/** Picks come from the catalog by series and topic, so the heading makes no purchase claim. */
export function AlsoLike({ book, series }: { book?: LibraryBook; series?: string }) {
  const picks = book ? pickRelatedBooks(bookSummary(book), catalog) : pickCategoryBooks(catalog, series ? [series] : []);
  const books = picks.map((pick) => findTitle(pick.book.slug)).filter((entry): entry is LibraryBook => Boolean(entry));
  if (!books.length) return null;
  const spot = book ? 'book' : 'category';
  return (
    <section className="af-wrap af-results" aria-labelledby="also-like">
      <h2 id="also-like">You might also like</h2>
      <BookGrid books={books} />
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 28px', marginTop: 24 }}>
        <a className="af-text-link" href="/bundles">See series bundles</a>
        <a className="af-text-link" href={sister('https://academy.apexflowlabs.com/', spot)}>Courses at Apex Flow Academy <ArrowUpRight size={17} aria-hidden="true" /></a>
        <a className="af-text-link" href={sister('https://lukasdeans.com/', spot)}>Recipes at Lukas Dean’s <ArrowUpRight size={17} aria-hidden="true" /></a>
      </div>
    </section>
  );
}
