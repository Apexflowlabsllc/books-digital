import assert from 'node:assert/strict';
import test from 'node:test';

import catalog from '../library-data.json';
import ledger from '../edition-isbns.json';
import { isbnsForBookId } from '../isbn';
import { bookEditions } from '../bookEditions';
import { editionBook, findTitle, titles } from '../library';
import { bookSlugOverrides } from '../book-slug-overrides';

const FORMATS = ['ebook', 'paperback', 'hardcover'] as const;
const AUDIOBOOK_ISBN_BLOCK = /^9798902479(5[5-9]|[6-9]\d)$/;

function isbn13(printed: string) {
  return printed.replace(/-/g, '');
}

function validIsbn13(printed: string) {
  const isbn = isbn13(printed);
  if (!/^97[89][0-9]{10}$/.test(isbn)) return false;
  const weighted = [...isbn].reduce((sum, digit, index) => sum + Number(digit) * (index % 2 ? 3 : 1), 0);
  return weighted % 10 === 0;
}

test('each reconciled ISBN belongs to one edition and has a valid check digit', () => {
  assert.equal(Object.keys(ledger).length, 636);
  const seen = new Set<string>();
  for (const editions of Object.values(ledger)) {
    assert.deepEqual(Object.keys(editions).sort(), ['ebook', 'hardcover', 'paperback']);
    for (const printed of Object.values(editions)) {
      const isbn = isbn13(printed);
      assert.equal(validIsbn13(printed), true, isbn);
      assert.equal(AUDIOBOOK_ISBN_BLOCK.test(isbn), false, `Audiobook ISBN leaked into editions: ${isbn}`);
      assert.ok(!seen.has(isbn), `Duplicate ISBN ${isbn}`);
      seen.add(isbn);
    }
  }
  assert.equal(seen.size, 1908);
});

test('edition lookup uses the verified Bowker ebook, paperback, and hardcover IDs', () => {
  assert.deepEqual(isbnsForBookId('s01_b01'), {
    ebook: '979-8-90543-900-1', paperback: '979-8-90247-159-2', hardcover: '979-8-90247-795-2',
  });
  assert.deepEqual(isbnsForBookId('s05_b18'), {
    ebook: '979-8-90543-229-3', paperback: '979-8-90247-388-6', hardcover: '979-8-90542-069-6',
  });
  assert.deepEqual(isbnsForBookId('s05_b19'), {
    ebook: '979-8-90543-230-9', paperback: '979-8-90247-389-3', hardcover: '979-8-90542-070-2',
  });
  assert.deepEqual(isbnsForBookId('s05_b20'), {
    ebook: '979-8-90543-231-6', paperback: '979-8-90247-390-9', hardcover: '979-8-90542-071-9',
  });
  assert.deepEqual(isbnsForBookId('s13_b01'), {});
  assert.deepEqual(isbnsForBookId('__proto__'), {});
});

test('every catalog book exposes only ebook, paperback, and hardcover editions', () => {
  assert.equal(titles.length, 636);
  const slugs = new Set<string>();
  for (const book of titles) {
    assert.equal(slugs.has(book.slug), false, `Duplicate slug ${book.slug}`);
    slugs.add(book.slug);
    const editions = bookEditions(editionBook(book));
    assert.deepEqual(editions.map((edition) => edition.format), [...FORMATS], book.id);
    assert.equal(editions.every((edition) => edition.isbn), true, book.id);
    assert.equal('audiobook_isbn' in editionBook(book), false, book.id);
  }
  assert.equal(slugs.size, 636);
});

test('the three remapped public slugs keep unique catalog IDs and Bowker ISBNs', () => {
  const expected = {
    'pour-the-slab': { id: 's07_b22', title: 'Pour The Slab' },
    'guard-the-gate': { id: 's08_b06', title: 'Guard The Gate' },
    'absorb-the-blow': { id: 's11_b02', title: 'Absorb The Blow' },
  } as const;

  for (const [slug, match] of Object.entries(expected)) {
    const book = findTitle(slug);
    assert.ok(book, slug);
    assert.equal(book.id, match.id);
    assert.equal(book.title, match.title);
    assert.equal(bookSlugOverrides[slug as keyof typeof bookSlugOverrides].bookId, match.id);
    assert.deepEqual(isbnsForBookId(book.id), ledger[match.id as keyof typeof ledger]);
    assert.equal(catalog.books.filter((entry) => entry.slug === slug).length, 1);
  }
});

test('series 4 hardcovers use the Bowker 979-8-90542 block after the first title', () => {
  assert.equal(isbnsForBookId('s04_b01').hardcover, '979-8-90247-954-3');
  assert.equal(isbnsForBookId('s04_b02').hardcover, '979-8-90542-000-9');
  for (let n = 2; n <= 53; n += 1) {
    const hardcover = isbnsForBookId(`s04_b${String(n).padStart(2, '0')}`).hardcover ?? '';
    assert.match(hardcover, /^979-8-90542-/);
    assert.equal(AUDIOBOOK_ISBN_BLOCK.test(isbn13(hardcover)), false, hardcover);
  }
});
