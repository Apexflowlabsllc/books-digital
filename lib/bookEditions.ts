import type { BookDetail } from './types';
import { appleListingForIsbn } from './publishedBooks';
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

const verifiedAudioIds = new Set(verifiedAudiobooks);

export type BookEditionData = Pick<BookDetail, 'ebook_isbn' | 'paperback_isbn' | 'hardcover_isbn' | 'audiobook_isbn' | 'book_id' | 'audiobook' | 'is_authentic'>;

function hasOwnAudio(book: BookEditionData): boolean {
  if (!book.book_id || !book.audiobook?.full_url || !book.is_authentic) return false;
  if (!verifiedAudioIds.has(book.book_id)) return false;
  const expected = new URL(`/api/v1/books/audio/${book.book_id}/audiobook.mp3`, env.backendUrl);
  return book.audiobook.full_url === expected.href;
}

export function bookEditions(book: BookEditionData) {
  return formats
    .map((edition) => ({ ...edition, isbn: book[edition.key] }))
    .filter(({ isbn, format }) => isbn || (format === 'audiobook' && hasOwnAudio(book)));
}

export function retailersForBook(book: Pick<BookDetail, 'ebook_isbn'>): Retailer[] {
  const listing = appleListingForIsbn(book.ebook_isbn);
  return listing ? [{ ...listing, format: 'ebook', name: 'Apple Books', currency: 'USD', country: 'US' }] : [];
}

export function audiobookUrl(bookId: string): string | undefined {
  return verifiedAudioIds.has(bookId) ? `${env.backendUrl}/api/v1/books/audio/${bookId}/audiobook.mp3` : undefined;
}
