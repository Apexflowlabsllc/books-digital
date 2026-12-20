import editionIsbns from './edition-isbns.json';

export interface EditionIsbns {
  paperback?: string;
  hardcover?: string;
  ebook?: string;
  audiobook?: string;
}

const ledger: Readonly<Record<string, EditionIsbns>> = editionIsbns;

/** ISBNs transcribed from reconciled edition records, keyed by stable catalog ID. */
export function isbnsForBookId(bookId: string | undefined | null): EditionIsbns {
  return bookId && Object.prototype.hasOwnProperty.call(ledger, bookId) ? ledger[bookId] : {};
}
