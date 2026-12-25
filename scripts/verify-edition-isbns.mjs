#!/usr/bin/env node
// Verifies the storefront edition ledger against the Bowker master CSV when present.
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

const repo = new URL('..', import.meta.url);
const read = (path) => readFileSync(new URL(path, repo), 'utf8');
const editions = JSON.parse(read('lib/edition-isbns.json'));
const catalog = JSON.parse(read('lib/library-data.json')).books;
const ledgerPath = process.env.MASTER_ISBN_LEDGER
  ?? '/cursor/stores/store-45c1f0fb-7c21-4a40-9723-da024336d638/MASTER_PORTFOLIO_ISBN_LEDGER.csv';

const problems = [];
const FORMATS = ['ebook', 'paperback', 'hardcover'];
const seen = new Set();

function isbn13(printed) {
  return String(printed ?? '').replace(/-/g, '');
}

function validIsbn13(printed) {
  const isbn = isbn13(printed);
  if (!/^97[89][0-9]{10}$/.test(isbn)) return false;
  const weighted = [...isbn].reduce((sum, digit, index) => sum + Number(digit) * (index % 2 ? 3 : 1), 0);
  return weighted % 10 === 0;
}

function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    if (quoted) {
      if (char === '"' && text[i + 1] === '"') {
        field += '"';
        i += 1;
      } else if (char === '"') {
        quoted = false;
      } else {
        field += char;
      }
      continue;
    }
    if (char === '"') quoted = true;
    else if (char === ',') {
      row.push(field);
      field = '';
    } else if (char === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else if (char !== '\r') {
      field += char;
    }
  }
  if (field.length || row.length) {
    row.push(field);
    rows.push(row);
  }
  const [header, ...body] = rows.filter((entry) => entry.some((value) => value !== ''));
  return body.map((cols) => Object.fromEntries(header.map((name, i) => [name, cols[i] ?? ''])));
}

if (catalog.length !== 636) problems.push(`catalog has ${catalog.length} books, expected 636`);
if (Object.keys(editions).length !== 636) problems.push(`edition ledger has ${Object.keys(editions).length} books, expected 636`);

const slugs = new Set();
for (const book of catalog) {
  if (slugs.has(book.slug)) problems.push(`duplicate catalog slug ${book.slug}`);
  slugs.add(book.slug);
  const row = editions[book.id];
  if (!row) {
    problems.push(`missing edition ISBNs for ${book.id}`);
    continue;
  }
  for (const format of FORMATS) {
    const printed = row[format];
    if (!printed) problems.push(`${book.id} missing ${format} ISBN`);
    else if (!validIsbn13(printed)) problems.push(`${book.id} ${format} has invalid ISBN ${printed}`);
    else if (seen.has(isbn13(printed))) problems.push(`duplicate ISBN ${printed}`);
    else seen.add(isbn13(printed));
  }
  if (row.audiobook) problems.push(`${book.id} still lists an audiobook ISBN`);
}

if (seen.size !== 1908) problems.push(`expected 1908 unique ISBN-13s, found ${seen.size}`);

const remapped = {
  'pour-the-slab': 's07_b22',
  'guard-the-gate': 's08_b06',
  'absorb-the-blow': 's11_b02',
};
for (const [slug, id] of Object.entries(remapped)) {
  const book = catalog.find((entry) => entry.slug === slug);
  if (!book || book.id !== id) problems.push(`${slug} is not uniquely matched to ${id}`);
}

if (existsSync(ledgerPath)) {
  const expected = new Map();
  for (const row of parseCsv(readFileSync(ledgerPath, 'utf8'))) {
    if (row.portfolio !== 'self-help') continue;
    if (!FORMATS.includes(row.format)) continue;
    if (!expected.has(row.book_id)) expected.set(row.book_id, {});
    expected.get(row.book_id)[row.format] = row.isbn_formatted;
  }
  if (expected.size !== 636) problems.push(`master ledger has ${expected.size} self-help books, expected 636`);
  let matched = 0;
  for (const book of catalog) {
    const want = expected.get(book.id);
    const got = editions[book.id];
    if (!want || !got) {
      problems.push(`ledger mismatch: ${book.id} missing from master or edition file`);
      continue;
    }
    const ok = FORMATS.every((format) => got[format] === want[format]);
    if (ok) matched += 1;
    else problems.push(`ledger mismatch for ${book.id}: got ${JSON.stringify(got)} want ${JSON.stringify(want)}`);
  }
  console.log(`Master ledger match: ${matched}/636`);
} else {
  console.log(`Master ledger not found at ${resolve(ledgerPath)}; skipped CSV comparison.`);
}

if (problems.length) {
  console.error('Edition ISBN verification failed:\n- ' + problems.join('\n- '));
  process.exit(1);
}
console.log(`Edition ISBN verification passed for ${catalog.length} books and ${seen.size} unique ISBN-13s.`);
