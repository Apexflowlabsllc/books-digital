import { notFound } from 'next/navigation';
import { JsonLdSchema } from '@/components/JsonLdSchema';
import { LibraryShell } from '@/components/library/LibraryShell';
import { LANE_PAGES, findLanePage } from '@/lib/lanes';
import { termSlug } from '@/lib/encyclopedia';
import { shelves, titles } from '@/lib/library';
import { buildMetadata } from '@/lib/seo';
import { env } from '@/lib/env';

type Props = { params: Promise<{ slug: string }> };
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function generateStaticParams() { return LANE_PAGES.map((p) => ({ slug: p.slug })); }

export async function generateMetadata({ params }: Props) {
  const p = findLanePage((await params).slug); if (!p) return {};
  return buildMetadata({ title: `${cap(p.query)}: straight answer and a 90-day fix`, description: p.lane.answer.slice(0, 158), path: '/help/' + p.slug, type: 'article' });
}

export default async function HelpPage({ params }: Props) {
  const { slug } = await params;
  const p = findLanePage(slug); if (!p) notFound();
  const site = env.siteUrl.replace(/\/$/, '');
  const url = site + '/help/' + slug;
  const l = p.lane, series = shelves[l.shelf];
  const byId = new Map(titles.map((b) => [b.id, b]));
  let books = p.ids.map((id) => byId.get(id)).filter(Boolean) as typeof titles;
  if (books.length < 6) books = [...books, ...titles.filter((b) => b.shelf === l.shelf && !books.includes(b)).sort((a, b) => a.number - b.number)].slice(0, 6);
  const siblings = LANE_PAGES.filter((x) => x.lane === l && x !== p).slice(0, 14);
  const schema = [
    { '@context': 'https://schema.org', '@type': 'FAQPage', '@id': url + '#faq', mainEntity: [
      { '@type': 'Question', name: cap(p.query) + '?', acceptedAnswer: { '@type': 'Answer', text: `${l.answer} What to do: ${l.action}` } },
      { '@type': 'Question', name: `What is the clinical name for "${p.query}"?`, acceptedAnswer: { '@type': 'Answer', text: `The textbook term is ${l.clinical}. ${l.answer}` } },
      { '@type': 'Question', name: `Is there a book that helps with ${p.query}?`, acceptedAnswer: { '@type': 'Answer', text: `Yes. Brian Spiker's ${series.name} series is built for it. Every book is a 90-day course: an honest read, then one small action a day for 90 days. Start with ${books[0]?.title}.` } },
    ] },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Straight answers', item: site + '/help' },
      { '@type': 'ListItem', position: 2, name: cap(p.query), item: url } ] },
  ];
  return (
    <LibraryShell>
      <article className="enc-term">
        <JsonLdSchema bundle={null} fallback={schema} />
        <nav className="enc-crumb"><a href="/help">Straight answers</a> / <span>{l.clinical}</span></nav>
        <h1>{cap(p.query)}?</h1>
        <p className="enc-also">Textbook name: <strong>{l.clinical}</strong>. Street name: what you just typed.</p>
        <p className="enc-def">{l.answer}</p>
        <section className="enc-box"><h2>Do this today</h2><p>{l.action}</p></section>
        <section><h2>Other ways people say it</h2><ul className="enc-rel">{siblings.map((s) => <li key={s.slug}><a href={'/help/' + s.slug}>{s.query}</a></li>)}</ul></section>
        <section className="enc-books">
          <h2>The books built for this</h2>
          <p>Every one of these is a 90-day course, not a book you read once and forget. One honest read, then one small action a day from Day 1 to Day 90. <a href="/how-it-works">How the system works</a>.</p>
          <ul>{books.map((b) => <li key={b.id}><a href={'/books/' + b.slug}><img src={'/jackets/' + b.id + '-480.webp'} alt={b.title} width={480} height={768} loading="lazy" /></a></li>)}</ul>
          <a className="film-cta" href={'/series/' + series.slug}>See all 53 {series.name} books</a>
        </section>
        <p className="enc-note">Plain-language help, not a diagnosis or a substitute for a doctor or licensed therapist. If you are in danger or thinking of hurting yourself, call or text 988 (US) or your local emergency number.</p>
      </article>
    </LibraryShell>
  );
}
