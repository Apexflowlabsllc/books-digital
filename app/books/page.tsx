import { ArrowLeft, ArrowRight, Search } from 'lucide-react';
import { JsonLdSchema } from '@/components/JsonLdSchema';
import { BookGrid } from '@/components/library/LibraryCards';
import { LibraryShell } from '@/components/library/LibraryShell';
import { catalogSelection } from '@/lib/catalogSelection';
import { bookSummary, hasFormat, shelves, subjects, titles } from '@/lib/library';
import { matchProblem } from '@/lib/problemMatch';
import { buildMetadata, collectionPageSchema, fallbackPageSchema } from '@/lib/seo';

const description = 'Browse 636 self-help books by Brian Spiker. Search by title or filter by the problem you want to work on and by book series.';
export const metadata = buildMetadata({ title: 'Browse all books', description, path: '/books' });
const pageSize = 20;
const searchable = new Map(titles.map((book) => [book.id, normalize([book.title, book.subtitle, book.keyword, shelves[book.shelf].name].join(' '))]));

function normalize(value: string) {
  return value.normalize('NFKD').toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
}

export default async function BooksPage({ searchParams }: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const values = new URLSearchParams();
  for (const [key, value] of Object.entries(await searchParams)) {
    if (typeof value === 'string') values.set(key, value);
    else if (value?.[0]) values.set(key, value[0]);
  }
  const { q, series, wave, format, voice } = catalogSelection(values, shelves.map((shelf) => shelf.slug));
  const subject = subjects.find((item) => item.key === values.get('problem'));
  const seriesIndex = shelves.findIndex((shelf) => shelf.slug === series);
  const restricted = titles.filter((book) =>
    (seriesIndex < 0 || book.shelf === seriesIndex)
    && (!subject || book.shelf === subject.shelf)
    && (wave === 'all' || String(shelves[book.shelf].wave) === wave)
    && hasFormat(book, format)
    && (voice === 'all' || (book.voice != null && (book.voice < 4 ? 'low' : book.voice < 7 ? 'medium' : 'high') === voice)),
  );
  const query = normalize(q);
  let matches = restricted;
  let concept: string | undefined;
  if (query) {
    const words = query.split(' ');
    const exact = restricted.filter((book) => words.every((word) => searchable.get(book.id)?.includes(word)));
    if (exact.length) {
      matches = exact.sort((a, b) => Number(normalize(b.title) === query) - Number(normalize(a.title) === query));
    } else {
      const fallback = matchProblem(q, restricted.map(bookSummary));
      const matchingSlugs = new Map(fallback.books.map((book, index) => [book.slug, index]));
      matches = restricted.filter((book) => matchingSlugs.has(book.slug)).sort((a, b) => matchingSlugs.get(a.slug)! - matchingSlugs.get(b.slug)!);
      concept = fallback.concept?.term;
    }
  }
  const pageCount = Math.max(1, Math.ceil(matches.length / pageSize));
  const page = Math.min(pageCount, Math.max(1, Number.parseInt(values.get('page') ?? '1', 10) || 1));
  const pageBooks = matches.slice((page - 1) * pageSize, page * pageSize);
  const filtered = Boolean(q || subject || series !== 'all' || wave !== 'all' || format !== 'all' || voice !== 'all');
  const links = (next: number) => {
    const target = new URLSearchParams(values);
    if (next > 1) target.set('page', String(next));
    else target.delete('page');
    return '/books' + (target.size ? '?' + target.toString() : '') + '#results';
  };

  return (
    <LibraryShell>
      <JsonLdSchema bundle={null} fallback={[
        ...fallbackPageSchema('/books', 'Browse all books'),
        ...collectionPageSchema({ path: '/books', name: 'Browse all books', description, items: pageBooks.map((book) => ({ url: '/books/' + book.slug, name: book.title })) }),
      ]} />
      <section className="af-wrap af-index-hero">
        <p className="af-kicker"><span aria-hidden="true">✦</span> The library</p>
        <h1>Find your next book.</h1>
        <p>{titles.length} self-help titles by Brian Spiker across {shelves.length} series.</p>
        <form action="/books#results" method="get" className="af-filter" role="search" aria-label="Search the book catalog">
          <label className="af-query">Search books
            <input type="search" name="q" defaultValue={q} placeholder="Try a title, habit, or challenge" maxLength={160} />
          </label>
          <label>Problem
            <select name="problem" defaultValue={subject?.key ?? ''}>
              <option value="">All problems</option>
              {subjects.map((topic) => <option key={topic.key} value={topic.key}>{topic.label}</option>)}
            </select>
          </label>
          <label>Series
            <select name="series" defaultValue={series === 'all' ? '' : series}>
              <option value="">All series</option>
              {shelves.map((shelf) => <option key={shelf.slug} value={shelf.slug}>{shelf.name}</option>)}
            </select>
          </label>
          {wave !== 'all' && <input type="hidden" name="wave" value={wave} />}
          {format !== 'all' && <input type="hidden" name="format" value={format} />}
          {voice !== 'all' && <input type="hidden" name="voice" value={voice} />}
          <button type="submit" className="af-primary"><Search size={20} aria-hidden="true" /> Search</button>
        </form>
      </section>
      <section id="results" aria-labelledby="results-heading" className="af-wrap af-results">
        <div className="af-results-header">
          <div>
            <h2 id="results-heading">{filtered ? 'Search results' : 'All books'}</h2>
            <p>{matches.length} {matches.length === 1 ? 'book' : 'books'}{q ? ' for “' + q + '”' : ''}{concept ? ' · Related to ' + concept : ''}</p>
          </div>
          {filtered && <a className="af-text-link" href="/books#results">Clear filters</a>}
        </div>
        {pageBooks.length ? <BookGrid books={pageBooks} /> : <p className="af-empty">Try a different title or choose one problem or series at a time.</p>}
        {pageCount > 1 && (
          <nav className="af-pagination" aria-label="Catalog pages">
            {page > 1 && <a href={links(page - 1)}><ArrowLeft size={19} aria-hidden="true" /> Previous</a>}
            <span>Page {page} of {pageCount}</span>
            {page < pageCount && <a href={links(page + 1)}>Next <ArrowRight size={19} aria-hidden="true" /></a>}
          </nav>
        )}
      </section>
    </LibraryShell>
  );
}

