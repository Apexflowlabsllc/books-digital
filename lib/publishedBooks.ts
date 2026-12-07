import books from './final-books.json';
import { isbnsForBookId } from './isbn';
import appleBooks from './apple-books-us.json';
import type { BookSummary, Wave } from './types';

const records: Readonly<Record<string, {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  series_slug: string;
  series_name: string;
  series_color: string;
  wave: number;
  book_number: number;
}>> = books;

const apple: Readonly<Record<string, { url: string; price: number }>> = appleBooks;
const slugsById = new Map(Object.entries(records).map(([slug, book]) => [book.id, slug]));
export const publishedBookSlugs = Object.keys(records);

export function publishedBook(slug: string) {
  if (!Object.hasOwn(records, slug)) return undefined;
  const book = records[slug];
  const { id, ...metadata } = book;
  const editions = isbnsForBookId(id);
  const number = (n: number) => slugsById.get(`${id.slice(0, 5)}${String(n).padStart(2, '0')}`);
  return {
    ...metadata,
    slug,
    wave: book.wave as Wave,
    book_id: id,
    cover_r2_key: `/covers/${id}-640.webp`,
    cover_alt: `${book.title} cover`,
    ebook_isbn: editions.ebook,
    paperback_isbn: editions.paperback,
    hardcover_isbn: editions.hardcover,
    audiobook_isbn: editions.audiobook,
    previous_book_slug: number(book.book_number - 1),
    next_book_slug: number(book.book_number + 1),
  };
}

export function publishedBookSummary(book: BookSummary): BookSummary {
  const own = publishedBook(book.slug);
  if (!own) return book;
  return { ...book, title: own.title, subtitle: own.subtitle, cover_r2_key: own.cover_r2_key, cover_alt: own.cover_alt };
}

export function appleListingForIsbn(isbn: string | undefined) {
  return isbn ? apple[isbn.replace(/-/g, '')] : undefined;
}

export function verifiedBookAvailability(books: BookSummary[]) {
  const counts: Record<string, number> = {};
  for (const book of books) {
    if (appleListingForIsbn(publishedBook(book.slug)?.ebook_isbn)) {
      counts[book.series_slug] = (counts[book.series_slug] ?? 0) + 1;
    }
  }
  return counts;
}
