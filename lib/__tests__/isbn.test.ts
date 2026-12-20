import assert from 'node:assert/strict';
import test from 'node:test';

import ledger from '../edition-isbns.json';
import { isbnsForBookId } from '../isbn';

test('each reconciled ISBN belongs to one edition and has a valid check digit', () => {
  assert.equal(Object.keys(ledger).length, 636);
  const seen = new Set<string>();
  for (const editions of Object.values(ledger)) {
    for (const printed of Object.values(editions)) {
      const isbn = printed.replace(/-/g, '');
      assert.match(isbn, /^97[89][0-9]{10}$/);
      const weighted = [...isbn].reduce((sum, digit, index) => sum + Number(digit) * (index % 2 ? 3 : 1), 0);
      assert.equal(weighted % 10, 0, isbn);
      assert.ok(!seen.has(isbn), `Duplicate ISBN ${isbn}`);
      seen.add(isbn);
    }
  }
});

test('edition lookup uses source evidence for new ebooks and omits uncorroborated print IDs', () => {
  assert.deepEqual(isbnsForBookId('s01_b01'), {
    ebook: '979-8-90543-900-1', paperback: '979-8-90247-159-2', hardcover: '979-8-90247-795-2',
  });
  assert.deepEqual(isbnsForBookId('s05_b18'), { ebook: '979-8-90543-229-3' });
  assert.deepEqual(isbnsForBookId('s13_b01'), {});
  assert.deepEqual(isbnsForBookId('__proto__'), {});
});
