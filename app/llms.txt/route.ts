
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
  return new Response((lines.join('\n')) + AFL_CHANNELS + `\n## Answers\n\n- [Questions people ask, answered](${env.siteUrl.replace(/\/$/, '')}/faq)\n\n## Every book\n\n- [Every book page](${env.siteUrl.replace(/\/$/, '')}/llms-full.txt)\n`,{headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'public, max-age=3600'}});
}

const AFL_CHANNELS = "\n## Official channels\n\n- YouTube: https://www.youtube.com/@ApexFlowPublishingHouse\n- Facebook: https://www.facebook.com/1204899492712789\n";
