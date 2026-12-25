// Stops a build whose book pages would lose their store links (this happened on 2026-12-17).
import { readFileSync } from 'node:fs';
const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const { books } = JSON.parse(read('../lib/store-links.json'));
const catalog = JSON.parse(read('../lib/library-data.json')).books;
const editions = JSON.parse(read('../lib/edition-isbns.json'));
const missing = (host) => catalog.filter((b) => !(books[b.id] ?? []).some((s) => s.url.includes(host))).map((b) => b.slug);
const page = read('../app/books/[slug]/page.tsx');
const problems = [];
if (catalog.length < 636) problems.push('only ' + catalog.length + ' books in the catalog');
for (const host of ['play.google.com', 'payhip.com']) {
  const list = missing(host);
  if (list.length) problems.push(list.length + ' books have no ' + host + ' link, first: ' + list[0]);
}
if (!page.includes('ebookStores(') || !page.includes('ebook.stores.map')) problems.push('the book page no longer shows the store links');
if (page.includes('edition-audiobook') || page.includes('Listen to the audiobook')) problems.push('the book page still renders an audiobook edition');
// The 3D film waits for `go`; without it in the effect's list the canvas stays black (live Dec 10 to 25, 2026).
if (!read('../components/library/BookFilm.tsx').includes('}, [go, shelves, n]);')) problems.push('the home page 3D film never starts');
const seenIsbn = new Set();
for (const book of catalog) {
  const row = editions[book.id] ?? {};
  for (const format of ['ebook', 'paperback', 'hardcover']) {
    const isbn = String(row[format] ?? '').replace(/-/g, '');
    if (!/^97[89][0-9]{10}$/.test(isbn)) problems.push(book.id + ' is missing a verified ' + format + ' ISBN');
    else if (seenIsbn.has(isbn)) problems.push('duplicate ISBN ' + isbn);
    else seenIsbn.add(isbn);
  }
  if (row.audiobook) problems.push(book.id + ' still lists an audiobook ISBN');
}
if (seenIsbn.size !== 1908) problems.push('expected 1908 unique edition ISBNs, found ' + seenIsbn.size);
if (problems.length) { console.error('Store link check failed:\n- ' + problems.join('\n- ')); process.exit(1); }
console.log('Store link check passed for ' + catalog.length + ' books.');
