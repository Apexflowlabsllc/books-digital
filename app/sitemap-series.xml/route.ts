import { env } from '@/lib/env';
import { getSeriesList } from '@/lib/api';
import { urlsetXml } from '@/lib/xml';

export const revalidate = 3600;

export async function GET() {
  const siteUrl = env.siteUrl.replace(/\/$/, '');
  const data = await getSeriesList();
  if (!data?.series.length) {
    return new Response('Series catalog temporarily unavailable.', {
      status: 503, headers: { 'Cache-Control': 'no-store', 'Retry-After': '300' },
    });
  }
  const entries = data.series.map(({ slug }) => ({ loc: `${siteUrl}/series/${slug}` }));

  return new Response(urlsetXml(entries), {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
