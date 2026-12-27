import assert from 'node:assert/strict';
import test from 'node:test';

import { canonicalPath, hasTrackingParams, stripTrackingParams } from '../canonicalUrl';
import { KIDS_BOOKS } from '../kidsCatalog';
import { titles } from '../library';
import { fallbackBookSchema, topicHubSchema } from '../seo';
import { editionBook, findTitle } from '../library';
import { TOPIC_HUBS, booksForHub } from '../topicHubs';
import { wordCount } from '../wordCount';

test('every topic hub answer is 40 to 60 words', () => {
  for (const hub of TOPIC_HUBS) {
    const n = wordCount(hub.answer);
    assert.ok(n >= 40 && n <= 60, `${hub.slug} answer is ${n} words`);
  }
});

test('series hubs keep catalog reading order', () => {
  const hub = TOPIC_HUBS.find((entry) => entry.slug === 'discipline');
  assert.ok(hub);
  const books = booksForHub(hub!);
  assert.deepEqual(books.map((book) => book.number), books.map((_, index) => index + 1));
});

test('topic hubs use only verified catalog books', () => {
  const slugs = new Set(titles.map((book) => book.slug));
  for (const hub of TOPIC_HUBS) {
    if (hub.kind === 'kids') continue;
    const books = booksForHub(hub);
    assert.ok(books.length > 0, `${hub.slug} has no books`);
    for (const book of books) assert.ok(slugs.has(book.slug), book.slug);
    for (const slug of hub.featuredSlugs) {
      assert.ok(slugs.has(slug), `${hub.slug} featured missing ${slug}`);
    }
  }
});

test('kids hub lists the official 63 Age 3 and Age 4 titles', () => {
  assert.equal(KIDS_BOOKS.length, 63);
  assert.equal(KIDS_BOOKS.filter((book) => book.age === 3).length, 28);
  assert.equal(KIDS_BOOKS.filter((book) => book.age === 4).length, 35);
  for (const book of KIDS_BOOKS) {
    assert.match(book.url, /^https:\/\/kids\.apexflowlabs\.com\/stories\//);
  }
});

test('canonical helpers strip utm parameters', () => {
  assert.equal(canonicalPath('/books/discipline?utm_source=x&utm_medium=y'), '/books/discipline');
  assert.equal(canonicalPath('/books?q=habit&utm_campaign=z'), '/books?q=habit');
  assert.equal(
    stripTrackingParams('https://books.apexflowlabs.com/guides?utm_source=family&ref=1'),
    'https://books.apexflowlabs.com/guides?ref=1',
  );
  assert.equal(hasTrackingParams(new URLSearchParams('utm_source=x')), true);
  assert.equal(hasTrackingParams(new URLSearchParams('q=habit')), false);
});

test('hub schema emits Book, BookSeries, ItemList, Person, Organization, and FAQPage', () => {
  const hub = TOPIC_HUBS.find((entry) => entry.slug === 'discipline');
  assert.ok(hub);
  const schema = topicHubSchema(hub!);
  const types = schema.map((node) => (node as { '@type': string })['@type']);
  for (const type of ['CollectionPage', 'BookSeries', 'FAQPage', 'Person', 'Organization']) {
    assert.ok(types.includes(type), type);
  }
  const page = schema.find((node) => (node as { '@type': string })['@type'] === 'CollectionPage') as {
    mainEntity: { '@type': string; itemListElement: { item: { '@type': string } }[] };
  };
  assert.equal(page.mainEntity['@type'], 'ItemList');
  assert.equal(page.mainEntity.itemListElement[0].item['@type'], 'Book');
  const org = schema.find((node) => (node as { '@type': string })['@type'] === 'Organization') as {
    parentOrganization: { '@id': string; name: string };
  };
  assert.equal(org.parentOrganization['@id'], 'https://www.apexflowlabs.com/#organization');
  assert.equal(org.parentOrganization.name, 'Apexflow Labs LLC');
});

test('book schema includes ReadAction links for Apple Books and Google Play when present', () => {
  const book = findTitle('the-discipline-blueprint');
  assert.ok(book);
  const schema = fallbackBookSchema(editionBook(book!));
  const work = schema.find((node) => (node as { '@type'?: string })['@type'] === 'Book') as {
    potentialAction?: { '@type': string; target: { urlTemplate: string } }[];
    isbn?: string;
  };
  assert.ok(work.isbn);
  assert.ok(work.potentialAction?.some((action) => action['@type'] === 'ReadAction'));
  assert.ok(work.potentialAction?.some((action) => /apple|play\.google/.test(action.target.urlTemplate)));
});
