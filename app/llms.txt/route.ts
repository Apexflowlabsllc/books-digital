
import { shelves } from '@/lib/library';
import { legacyQuestions } from '@/lib/legacyQuestions';
import { env } from '@/lib/env';

export const revalidate = 3600;

export function GET() {
  const site=env.siteUrl.replace(/\/$/,'');
  const links=shelves.map(({name,slug})=>'- ['+name+']('+site+'/series/'+slug+')');
  const questions=legacyQuestions.map(({slug,question})=>'- ['+question+']('+site+'/questions/'+slug+')');
  const lines=[
    '# Apex Flow Publishing House','','> Self-help books by Brian Spiker, organized into 12 series. Book pages list editions, ISBNs and verified purchase options.',
    '','## Catalog and author','',
    '- [Books]('+site+'/books)',
    '- [Brian Spiker]('+site+'/about-brian)',
    '- [Book sitemap]('+site+'/sitemap-books.xml)',
    '','## Reader questions','',
    '- [All reader questions]('+site+'/questions)',
    ...questions,
    '','## Series reading lists','',...links,'',
  ];
  return new Response(lines.join('\n'),{headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'public, max-age=3600'}});
}
