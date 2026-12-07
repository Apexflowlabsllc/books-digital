import type { BookDetail } from './types';
import appleBooks from './apple-books-us.json';
import verifiedAudiobooks from './verified-audiobooks.json';
import { env } from './env';

const formats = [
  { format: 'ebook', label: 'Ebook (EPUB)', schemaFormat: 'EBook', key: 'ebook_isbn' },
  { format: 'paperback', label: 'Paperback', schemaFormat: 'Paperback', key: 'paperback_isbn' },
  { format: 'hardcover', label: 'Hardcover', schemaFormat: 'Hardcover', key: 'hardcover_isbn' },
  { format: 'audiobook', label: 'Audiobook', schemaFormat: 'AudiobookFormat', key: 'audiobook_isbn' },
] as const;

type Retailer = {
  format: (typeof formats)[number]['format'];
  name: string;
  url: string;
  price?: number;
  currency?: string;
  country?: string;
};

const apple: Readonly<Record<string, { url: string; price: number }>> = appleBooks;
const verifiedAudioIds = new Set(verifiedAudiobooks);

type EditionBook = Pick<BookDetail, 'book_id' | 'is_authentic' | 'ebook_isbn' | 'paperback_isbn' | 'hardcover_isbn' | 'audiobook_isbn'> & {
  audiobook?: Pick<NonNullable<BookDetail['audiobook']>, 'full_url'>;
};

function hasOwnAudio(book: EditionBook): boolean {
  if (!book.book_id || !book.audiobook?.full_url || !book.is_authentic) return false;
  if (!verifiedAudioIds.has(book.book_id)) return false;
  const expected = new URL(`/api/v1/books/audio/${book.book_id}/audiobook.mp3`, env.backendUrl);
  return book.audiobook.full_url === expected.href;
}

export function bookEditions(book: EditionBook) {
  return formats
    .map((edition) => ({ ...edition, isbn: book[edition.key] }))
    .filter(({ isbn, format }) => isbn || (format === 'audiobook' && hasOwnAudio(book)));
}

export function retailersForBook(book: Pick<BookDetail, 'ebook_isbn'>): Retailer[] {
  const isbn = book.ebook_isbn?.replace(/-/g, '');
  const listing = isbn && apple[isbn];
  return listing ? [{ ...listing, format: 'ebook', name: 'Apple Books', currency: 'USD', country: 'US' }] : [];
}

