import { env } from '@/lib/env';
import { getCatalog } from '@/lib/api';

export const revalidate = 3600;

// Every book page in one plain-text list for AI search crawlers.
export async function GET() {
  const url = env.siteUrl.replace(/\/$/, '');
  const books = (await getCatalog())?.books ?? [];
  if (!books.length) return new Response('Catalog unavailable', { status: 503 });

  const sorted = [...books].sort(
    (a, b) => a.series_name.localeCompare(b.series_name) || a.book_number - b.book_number,
  );
  const lines = sorted.map(
    (b) =>
      `- [${b.title}](${url}/books/${b.slug})${b.subtitle ? `: ${b.subtitle}` : ''} (${b.series_name}, book ${b.book_number})`,
  );

  const body = [
    '# Apex Flow Publishing House: every book',
    '',
    `> ${sorted.length} self-help books by Brian Spiker. Each link is the book's page with its description, editions, ISBNs and where to buy.`,
    '',
    ...lines,
    '',
  ].join('\n');

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' },
  });
}
