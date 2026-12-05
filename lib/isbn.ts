/**
 * ISBNs FOR EVERY EDITION. ONE FILE, FOLLOWING THE BOWKER RECORD.
 *
 * Bowker, the U.S. ISBN agency, holds the legal record of which ISBN belongs
 * to which book and which format. This file is the only place the site works
 * an ISBN out. The hub API also returns ISBNs, but its hardcover rule is wrong
 * for every book after the 160th (it gives Series 4 hardcovers numbers that
 * Bowker holds as Series 1 audiobooks) and it has no ebook ISBN at all, so a
 * page or a JSON-LD block must never print the API's value.
 *
 * THE NUMBERING, as read from the publisher's Bowker account on 2026-12-04:
 *
 *   position   (series - 1) * 53 + (book - 1)        0 to 635
 *   paperback  979-8-90247-(159 + position)
 *   hardcover  979-8-90247-(795 + position)          positions 0 to 159
 *              979-8-90542-(position - 160)          positions 160 and up
 *   ebook      979-8-90543-(position)                position 0 keeps the number
 *                                                    it was first given, 900
 *
 * NOTHING IS SHOWN UNTIL BOWKER HAS IT. ON_FILE lists, per edition, the
 * positions whose record was read back from Bowker with the right title and
 * the right format. An ISBN outside those ranges is not printed anywhere. To
 * widen a range, read the records back first, then change this file. A record
 * that is on file with a wrong title or format stays outside the ranges until
 * it has been corrected at Bowker.
 */

export type Edition = 'paperback' | 'hardcover' | 'ebook';

export interface EditionIsbns {
  paperback?: string;
  hardcover?: string;
  ebook?: string;
}

const SERIES_COUNT = 12;
const BOOKS_PER_SERIES = 53;

/** Inclusive [first, last] positions. */
type Range = readonly [number, number];

/* Read back from Bowker on 2026-12-05, all 3,000 numbers in the account.
 * Registration of the remaining editions is in progress; widen these when it
 * has been read back. The gaps are deliberate:
 *   30  (s01_b31) paperback number is filed at Bowker as a hardback, and the
 *       hardback number is not registered yet
 *   72  (s02_b20) title is misspelled at Bowker, on both print editions
 *   339 (s07_b22) not registered yet */
const ON_FILE: Record<Edition, readonly Range[]> = {
  paperback: [[0, 29], [31, 71], [73, 338], [340, 355]],
  hardcover: [[0, 29], [31, 71], [73, 265]],
  ebook: [[0, 0], [265, 265]],
};

/** Hyphenated ISBN-13 from a 979-8 registrant block and a publication number. */
export function isbn13(block: string, publication: number): string {
  const pub = String(publication).padStart(3, '0');
  const digits = `9798${block}${pub}`;
  let sum = 0;
  for (let i = 0; i < 12; i++) sum += Number(digits[i]) * (i % 2 ? 3 : 1);
  return `979-8-${block}-${pub}-${(10 - (sum % 10)) % 10}`;
}

/** Position of a backend book id such as "s06_b01", or null when it is not one. */
export function positionOf(bookId: string | undefined | null): number | null {
  const m = /^s(\d{2})_b(\d{2})$/.exec(bookId ?? '');
  if (!m) return null;
  const series = Number(m[1]);
  const book = Number(m[2]);
  if (series < 1 || series > SERIES_COUNT || book < 1 || book > BOOKS_PER_SERIES) return null;
  return (series - 1) * BOOKS_PER_SERIES + (book - 1);
}

/** The number each edition holds at Bowker, whether or not it is on file yet. */
export function allocatedIsbns(position: number): Required<EditionIsbns> {
  return {
    paperback: isbn13('90247', 159 + position),
    hardcover: position <= 159 ? isbn13('90247', 795 + position) : isbn13('90542', position - 160),
    ebook: position === 0 ? isbn13('90543', 900) : isbn13('90543', position),
  };
}

function onFile(edition: Edition, position: number): boolean {
  return ON_FILE[edition].some(([first, last]) => position >= first && position <= last);
}

/** The ISBNs that may be printed for this book. Editions not on file are absent. */
export function isbnsForBookId(bookId: string | undefined | null): EditionIsbns {
  const position = positionOf(bookId);
  if (position === null) return {};
  const all = allocatedIsbns(position);
  const out: EditionIsbns = {};
  (['paperback', 'hardcover', 'ebook'] as const).forEach((edition) => {
    if (onFile(edition, position)) out[edition] = all[edition];
  });
  return out;
}
