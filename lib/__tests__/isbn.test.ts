import assert from 'node:assert/strict';
import test from 'node:test';

import ledger from '../edition-isbns.json';
import { isbnsForBookId } from '../isbn';

test('each reconciled ISBN belongs to one edition and has a valid check digit', () => {
  assert.equal(Object.keys(ledger).length, 636);
  const seen = new Set<string>();
  for (const editions of Object.values(ledger)) {
    for (const printed of [editions.ebook, editions.paperback, editions.hardcover]) {
      const isbn = printed.replace(/-/g, '');
      assert.match(isbn, /^97[89][0-9]{10}$/);
      const weighted = [...isbn].reduce((sum, digit, index) => sum + Number(digit) * (index % 2 ? 3 : 1), 0);
      assert.equal(weighted % 10, 0, isbn);
      assert.ok(!seen.has(isbn), `Duplicate ISBN ${isbn}`);
      seen.add(isbn);
    }
  }
  assert.equal(seen.size, 1908);
});

test('edition lookup includes restored print IDs and rejects unknown book IDs', () => {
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
