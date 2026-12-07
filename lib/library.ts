import catalog from './library-data.json';
import { bookEditions, retailersForBook } from './bookEditions';
import { env } from './env';
import { isbnsForBookId } from './isbn';
import type { BookSummary, SeriesDetail } from './types';
import verifiedAudio from './verified-audiobooks.json';

export type LibraryBook = (typeof catalog.books)[number];
export type LibraryShelf = (typeof catalog.shelves)[number];
export const titles = catalog.books;
export const shelves = catalog.shelves;
const bySlug = new Map(titles.map((book) => [book.slug, book]));
const audioIds = new Set(verifiedAudio);

export const subjects = [
  { key: 'habits', label: 'Build better habits', shelf: 0, description: 'For the routines you want to keep and the work you keep putting off.' },
  { key: 'setbacks', label: 'Start over after a setback', shelf: 1, description: 'For the days after a loss, a mistake, or a plan that fell through.' },
  { key: 'overthinking', label: 'Get out of your head', shelf: 2, description: 'For overthinking, replaying conversations and getting caught in old thought patterns.' },
  { key: 'focus', label: 'Focus on what matters', shelf: 3, description: 'For competing priorities, difficult decisions and seeing a goal through.' },
  { key: 'standards', label: 'Improve your craft', shelf: 4, description: 'For setting higher standards and practicing the skills you want to get better at.' },
  { key: 'momentum', label: 'Keep going when you feel stuck', shelf: 5, description: 'For plateaus, stalled progress and finding your next step.' },
  { key: 'stress', label: 'Handle stress and overwhelm', shelf: 6, description: 'For noticing your stress responses and making room to steady yourself.' },
  { key: 'boundaries', label: 'Set better boundaries', shelf: 7, description: 'For difficult conversations and the limits you need to hold.' },
  { key: 'confidence', label: 'Build confidence', shelf: 8, description: 'For speaking up, trusting your judgment and standing behind your decisions.' },
  { key: 'purpose', label: 'Find direction', shelf: 9, description: 'For deciding what matters and choosing what to do with it.' },
  { key: 'pressure', label: 'Face fear and pressure', shelf: 10, description: 'For doing hard things and carrying responsibility without running yourself down.' },
  { key: 'legacy', label: 'Think further ahead', shelf: 11, description: 'For the values, work and relationships you want to leave behind.' },
] as const;

export function findTitle(slug: string) {
  return bySlug.get(slug);
}

export function jacket(book: LibraryBook, width: 240 | 480 | 800 = 480) {
  return '/jackets/' + book.id + '-' + width + '.webp';
}

export function retailOffer(book: LibraryBook) {
  return retailersForBook({ ebook_isbn: isbnsForBookId(book.id).ebook })[0];
}

export function bookSummary(book: LibraryBook): BookSummary {
  const shelf = shelves[book.shelf];
  const offer = retailOffer(book);
  return {
    slug: book.slug, title: book.title, subtitle: book.subtitle,
    series_slug: shelf.slug, series_name: shelf.name, series_color: shelf.accent,
    wave: shelf.wave as BookSummary['wave'], book_number: book.number,
    cover_r2_key: new URL(jacket(book, 800), env.siteUrl).href,
    audio_status: audioIds.has(book.id) ? 'live' : 'queued',
    formats: offer ? [{ format: 'ebook', available: true, price_cents: Math.round((offer.price ?? 0) * 100) }] : [],
    voice_intensity: book.voice ?? undefined, primary_keyword: book.keyword,
  };
}

export function editionBook(book: LibraryBook) {
  const isbn = isbnsForBookId(book.id);
  const audio = audioIds.has(book.id) ? { full_url: new URL('/api/v1/books/audio/' + book.id + '/audiobook.mp3', env.backendUrl).href } : undefined;
  return {
    ...bookSummary(book), book_id: book.id, description: book.description,
    is_authentic: true, ebook_isbn: isbn.ebook, paperback_isbn: isbn.paperback,
    hardcover_isbn: isbn.hardcover, audiobook_isbn: isbn.audiobook, audiobook: audio,
  };
}

export function shelfDetails(index: number): SeriesDetail {
  const shelf = shelves[index];
  const books = titles.filter((book) => book.shelf === index);
  const subject = subjects[index];
  return {
    slug: shelf.slug, name: shelf.name, color_hex: shelf.accent, wave: shelf.wave as BookSummary['wave'],
    book_count: books.length, books_available: books.filter((book) => book.listed).length,
    intensity: 0, short_desc: subject.description, long_desc: subject.description, sample_title: books[0].title,
    books: books.map(bookSummary),
  };
}

export function hasFormat(book: LibraryBook, format: string) {
  return format === 'all' || bookEditions(editionBook(book)).some((edition) => edition.format === format);
}

const prices = titles.filter((book) => book.listed).map((book) => retailOffer(book)?.price).filter((price): price is number => typeof price === 'number');
export const lowestVerifiedPrice = Math.min(...prices);
export const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
