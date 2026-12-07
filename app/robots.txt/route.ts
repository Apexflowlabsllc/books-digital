import { env } from '@/lib/env';

export const revalidate = 86400;

// Master SOP §6.6 — explicit allow for major AI crawlers + Bing + sitemap pointer.
// AI search is treated as a first-class index, not an afterthought.
export function GET() {
  const siteUrl = env.siteUrl.replace(/\/$/, '');
  const body = `User-agent: GPTBot
User-agent: OAI-SearchBot
User-agent: ClaudeBot
User-agent: Claude-SearchBot
User-agent: PerplexityBot
User-agent: Google-Extended
User-agent: Bingbot
User-agent: *
Allow: /
Disallow: /thanks
Disallow: /api/
Disallow: /account
Disallow: /auth/
Disallow: /reset-password

Sitemap: ${siteUrl}/sitemap.xml
`;

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=86400',
    },
  });
}
