/**
 * Each book's own back-cover copy.
 *
 * The backend returns one back cover per series, so all 53 books in a series
 * showed the same headline, body and bullets. bookBacks.json holds the copy
 * written for each title (the same text printed on its paperback and hardcover
 * back cover). When a book has an entry here it replaces the series copy;
 * otherwise the backend copy is used unchanged.
 */
import backs from './bookBacks.json';

export interface BookBack {
  headline: string;
  subhead: string;
  body: string;
  bullets: Array<{ title: string; body: string }>;
  callout?: string[];
}

const BACKS = backs as Record<string, BookBack>;

export function ownBackFor(bookId: string | undefined): BookBack | undefined {
  return bookId ? BACKS[bookId] : undefined;
}
