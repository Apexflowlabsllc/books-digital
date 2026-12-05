import assert from 'node:assert/strict';
import test from 'node:test';

import { allocatedIsbns, isbn13, isbnsForBookId, positionOf } from '../isbn';

/* Every expected number below was read from a saved Bowker record. */

test('isbn13 builds the check digit', () => {
  assert.equal(isbn13('90247', 424), '979-8-90247-424-1');
  assert.equal(isbn13('90542', 0), '979-8-90542-000-9');
  assert.equal(isbn13('90543', 900), '979-8-90543-900-1');
});

test('positionOf reads a backend book id and rejects anything else', () => {
  assert.equal(positionOf('s01_b01'), 0);
  assert.equal(positionOf('s06_b01'), 265);
  assert.equal(positionOf('s12_b53'), 635);
  for (const bad of [undefined, null, '', 's00_b01', 's13_b01', 's01_b00', 's01_b54', 's1_b1', 'the-unstoppable-blueprint']) {
    assert.equal(positionOf(bad), null);
  }
});

test('paperbacks follow 979-8-90247-(159 + position)', () => {
  assert.equal(allocatedIsbns(positionOf('s02_b05')!).paperback, '979-8-90247-216-2');
  assert.equal(allocatedIsbns(positionOf('s04_b10')!).paperback, '979-8-90247-327-5');
  assert.equal(allocatedIsbns(positionOf('s05_b53')!).paperback, '979-8-90247-423-4');
  assert.equal(allocatedIsbns(positionOf('s06_b02')!).paperback, '979-8-90247-425-8');
  assert.equal(allocatedIsbns(positionOf('s07_b38')!).paperback, '979-8-90247-514-9');
});

test('hardcovers change block after the 160th book', () => {
  assert.equal(allocatedIsbns(positionOf('s02_b05')!).hardcover, '979-8-90247-852-2');
  assert.equal(allocatedIsbns(positionOf('s03_b10')!).hardcover, '979-8-90247-910-9');
  assert.equal(allocatedIsbns(positionOf('s04_b01')!).hardcover, '979-8-90247-954-3'); // the 160th, last in the first block
  assert.equal(allocatedIsbns(positionOf('s04_b02')!).hardcover, '979-8-90542-000-9'); // first in the second block
  assert.equal(allocatedIsbns(positionOf('s05_b53')!).hardcover, '979-8-90542-104-4');
  assert.equal(allocatedIsbns(positionOf('s06_b01')!).hardcover, '979-8-90542-105-1');
});

test('a Series 4 hardcover never gets a 979-8-90247-955 to -999 number (those are audiobooks at Bowker)', () => {
  for (let book = 2; book <= 53; book++) {
    const id = `s04_b${String(book).padStart(2, '0')}`;
    assert.match(allocatedIsbns(positionOf(id)!).hardcover, /^979-8-90542-/);
  }
});

test('ebooks follow 979-8-90543-(position), and the first book keeps its original number', () => {
  assert.equal(allocatedIsbns(positionOf('s01_b01')!).ebook, '979-8-90543-900-1');
  assert.equal(allocatedIsbns(positionOf('s06_b01')!).ebook, '979-8-90543-265-1');
});

test('no two editions anywhere in the catalog share an ISBN', () => {
  const seen = new Set<string>();
  for (let position = 0; position < 636; position++) {
    for (const isbn of Object.values(allocatedIsbns(position))) {
      assert.ok(!seen.has(isbn), `${isbn} appears twice`);
      seen.add(isbn);
    }
  }
  assert.equal(seen.size, 636 * 3);
});

test('isbnsForBookId prints nothing for an id it does not know', () => {
  assert.deepEqual(isbnsForBookId('not-a-book'), {});
  assert.deepEqual(isbnsForBookId(undefined), {});
});

test('whatever isbnsForBookId prints is the allocated number for that edition', () => {
  for (let position = 0; position < 636; position++) {
    const series = Math.floor(position / 53) + 1;
    const book = (position % 53) + 1;
    const id = `s${String(series).padStart(2, '0')}_b${String(book).padStart(2, '0')}`;
    const shown = isbnsForBookId(id);
    const all = allocatedIsbns(position);
    for (const edition of ['paperback', 'hardcover', 'ebook'] as const) {
      if (shown[edition] !== undefined) assert.equal(shown[edition], all[edition]);
    }
  }
});

test('every book gets all three, except the three with no ebook', () => {
  assert.deepEqual(isbnsForBookId('s06_b01'), {
    paperback: '979-8-90247-424-1',
    hardcover: '979-8-90542-105-1',
    ebook: '979-8-90543-265-1',
  });
  assert.deepEqual(Object.keys(isbnsForBookId('s12_b53')).sort(), ['ebook', 'hardcover', 'paperback']);
  for (const id of ['s05_b18', 's05_b19', 's05_b20']) {
    assert.deepEqual(Object.keys(isbnsForBookId(id)).sort(), ['hardcover', 'paperback']);
  }
  let shown = 0;
  for (let position = 0; position < 636; position++) {
    const id = `s${String(Math.floor(position / 53) + 1).padStart(2, '0')}_b${String((position % 53) + 1).padStart(2, '0')}`;
    shown += Object.keys(isbnsForBookId(id)).length;
  }
  assert.equal(shown, 636 + 636 + 633);
});
