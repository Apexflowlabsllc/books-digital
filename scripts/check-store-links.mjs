// Stops a build whose book pages would lose their store links (this happened on 2026-12-17).
import { readFileSync } from 'node:fs';
const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const { books } = JSON.parse(read('../lib/store-links.json'));
const catalog = JSON.parse(read('../lib/library-data.json')).books;
const missing = (host) => catalog.filter((b) => !(books[b.id] ?? []).some((s) => s.url.includes(host))).map((b) => b.slug);
const page = read('../app/books/[slug]/page.tsx');
const problems = [];
if (catalog.length < 636) problems.push('only ' + catalog.length + ' books in the catalog');
for (const host of ['play.google.com', 'payhip.com']) {
  const list = missing(host);
  if (list.length) problems.push(list.length + ' books have no ' + host + ' link, first: ' + list[0]);
}
if (!page.includes('ebookStores(') || !page.includes('ebook.stores.map')) problems.push('the book page no longer shows the store links');
if (problems.length) { console.error('Store link check failed:\n- ' + problems.join('\n- ')); process.exit(1); }
console.log('Store link check passed for ' + catalog.length + ' books.');
