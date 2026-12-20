import { env } from '@/lib/env';
import { titles } from '@/lib/library';
import { urlsetXml } from '@/lib/xml';

export const dynamic = 'force-static';

export function GET() {
  const entries = titles.map(({ slug }) => ({ loc: env.siteUrl + '/books/' + slug }));
  return new Response(urlsetXml(entries), {
    headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600' },
  });
}

