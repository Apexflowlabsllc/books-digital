import { env } from '@/lib/env';
import { shelves } from '@/lib/library';
import { urlsetXml } from '@/lib/xml';

export const revalidate = 3600;

export function GET() {
  const siteUrl = env.siteUrl.replace(/\/$/, '');
  const entries = shelves.map(({ slug }) => ({ loc: `${siteUrl}/series/${slug}` }));

  return new Response(urlsetXml(entries), {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
