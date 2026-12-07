import { getSeriesList } from '@/lib/api';
import { env } from '@/lib/env';

export const revalidate = 3600;

export async function GET() {
  const site = env.siteUrl;
  const series = (await getSeriesList())?.series ?? [];
  const links = series.map(({ name, slug }) => `- [${name}](${site}/series/${slug})`);
  const lines = [
    '# Apex Flow Publishing House',
    '',
    '> Self-help books by Brian Spiker, organized into 12 series. Browse editions, ISBNs and purchase options on individual book pages.',
    '',
    '## Catalog and author',
    '',
    `- [Books](${site}/books): Browse all titles and their individual pages.`,
    `- [Series](${site}/series): Browse the series in reading order.`,
    `- [Brian Spiker](${site}/about-brian): Author biography and bibliography links.`,
    `- [Book sitemap](${site}/sitemap-books.xml): Canonical URLs of individual titles.`,
    ...(links.length ? ['', '## Series reading lists', '', ...links] : []),
    '',
  ];
  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' },
  });
}
