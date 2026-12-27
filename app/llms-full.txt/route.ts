import { env } from '@/lib/env';
import { titles, shelves } from '@/lib/library';
import { KIDS_BOOKS, KIDS_SITE } from '@/lib/kidsCatalog';
import { TOPIC_HUBS } from '@/lib/topicHubs';

export const revalidate = 3600;

export function GET() {
  const url = env.siteUrl.replace(/\/$/, '');
  const sorted = [...titles].sort((a, b) => a.shelf - b.shelf || a.number - b.number);
  const bookLines = sorted.map((book) => {
    const shelf = shelves[book.shelf];
    return `- [${book.title}](${url}/books/${book.slug})${book.subtitle ? `: ${book.subtitle}` : ''} (${shelf.name}, book ${book.number})`;
  });
  const hubLines = TOPIC_HUBS.map((hub) => `- [${hub.name}](${url}/books/${hub.slug}): ${hub.answer}`);
  const kidsLines = KIDS_BOOKS.map((book) => `- [${book.title}](${book.url}): Age ${book.age}. ${book.description}`);

  const body = [
    '# Apex Flow Publishing House: every book',
    '',
    `> ${sorted.length} self-help books by Brian Spiker. Each link is the book's page with its description, editions, ISBNs and where to buy. Luke and Theros titles are listed separately from the official Apex Flow Kids catalog.`,
    '',
    '## 2027 topic hubs',
    '',
    ...hubLines,
    '',
    '## Self-help catalog',
    '',
    ...bookLines,
    '',
    '## Luke and Theros — Apex Flow Kids',
    '',
    `Official catalog: ${KIDS_SITE}`,
    '',
    ...kidsLines,
    '',
  ].join('\n');

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' },
  });
}
