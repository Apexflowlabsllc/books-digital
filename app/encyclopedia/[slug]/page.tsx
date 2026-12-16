import { notFound } from 'next/navigation';
import { JsonLdSchema } from '@/components/JsonLdSchema';
import { LibraryShell } from '@/components/library/LibraryShell';
import { ENCYCLOPEDIA, termSlug, type EncyclopediaEntry } from '@/lib/encyclopedia';
import { shelves, titles } from '@/lib/library';
import { buildMetadata } from '@/lib/seo';
import { env } from '@/lib/env';

type Props = { params: Promise<{ slug: string }> };
const find = (slug: string) => ENCYCLOPEDIA.find((e) => termSlug(e.term) === slug);

// Series for entries written before `shelf` existed: matched on the words in the entry itself.
const RULES: [RegExp, number][] = [
  [/narciss|gaslight|abuse|relationship|attach|boundar|family|parent|partner|codepend|smear|triangul|scapegoat|golden child|enmesh|breadcrumb|silent treatment|darvo|jade|flying monkey|bond/i, 7],
  [/anxiety|stress|nervous|panic|hypervig|burnout|exhaust|calm|dissociat/i, 6],
  [/ruminat|overthink|thought|critic|reframe|catastroph|mind/i, 2],
  [/grief|loss|setback|betray|shame|guilt|regret|restart|relapse|comeback/i, 1],
  [/confiden|worth|esteem|imposter|voice|approval|expl?ain/i, 8],
  [/purpose|meaning|direction|legacy/i, 9],
  [/fear|pressure|courage|freeze/i, 10],
  [/habit|disciplin|procrastin|willpower|routine|consisten|streak|momentum|motivation/i, 0],
  [/craft|practice|standard|expert|skill|specialist/i, 4],
];
const shelfOf = (e: EncyclopediaEntry) => e.shelf ?? (RULES.find(([r]) => r.test(e.term + ' ' + e.definition))?.[1] ?? 3);

export function generateStaticParams() { return ENCYCLOPEDIA.map((e) => ({ slug: termSlug(e.term) })); }

export async function generateMetadata({ params }: Props) {
  const e = find((await params).slug); if (!e) return {};
  return buildMetadata({ title: `What is ${e.term}? Meaning, signs and what to do`, description: e.definition.slice(0, 158), path: '/encyclopedia/' + termSlug(e.term), type: 'article' });
}

export default async function TermPage({ params }: Props) {
  const { slug } = await params;
  const e = find(slug); if (!e) notFound();
  const site = env.siteUrl.replace(/\/$/, '');
  const sh = shelfOf(e), series = shelves[sh];
  const books = titles.filter((b) => b.shelf === sh).sort((a, b) => a.number - b.number).slice(0, 6);
  const related = ENCYCLOPEDIA.filter((x) => x !== e && shelfOf(x) === sh).slice(0, 10);
  const url = site + '/encyclopedia/' + slug;
  const schema = [
    { '@context': 'https://schema.org', '@type': 'DefinedTerm', '@id': url + '#term', name: e.term, alternateName: [e.also, ...e.saidAs].filter(Boolean), description: e.definition, url,
      inDefinedTermSet: { '@type': 'DefinedTermSet', name: 'The Apex Flow Self-Help Encyclopedia', url: site + '/encyclopedia' } },
    { '@context': 'https://schema.org', '@type': 'FAQPage', '@id': url + '#faq', mainEntity: [
      { '@type': 'Question', name: `What is ${e.term}?`, acceptedAnswer: { '@type': 'Answer', text: e.definition } },
      { '@type': 'Question', name: `What should I do about ${e.term.toLowerCase()}?`, acceptedAnswer: { '@type': 'Answer', text: e.action } },
      ...e.saidAs.slice(0, 4).map((q) => ({ '@type': 'Question', name: q.charAt(0).toUpperCase() + q.slice(1) + '?', acceptedAnswer: { '@type': 'Answer', text: `${e.definition} What to do: ${e.action}` } })),
    ] },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Encyclopedia', item: site + '/encyclopedia' },
      { '@type': 'ListItem', position: 2, name: e.term, item: url } ] },
  ];
  return (
    <LibraryShell>
      <article className="enc-term">
        <JsonLdSchema bundle={null} fallback={schema} />
        <nav className="enc-crumb"><a href="/encyclopedia">Self-help encyclopedia</a> / <span>{e.term}</span></nav>
        <h1>What is {e.term}?</h1>
        {e.also && <p className="enc-also">Also called {e.also}</p>}
        <p className="enc-def">{e.definition}</p>
        {e.hook && <blockquote className="enc-hook">“{e.hook}” <cite>Brian Spiker</cite></blockquote>}
        <section className="enc-box"><h2>What to actually do</h2><p>{e.action}</p></section>
        {slug === 'rumination' && (
          <section>
            <h2>When the same mistake keeps replaying</h2>
            <p>If you keep going back over what you said or what you wish you had done, <a href="/books/stop-the-replay">Stop The Replay</a> by Brian Spiker takes that pattern one day at a time. Read the book overview and compare editions.</p>
          </section>
        )}
        <section><h2>How people actually say it</h2><ul className="enc-said">{e.saidAs.map((q) => <li key={q}>“{q}”</li>)}</ul></section>
        <section className="enc-books">
          <h2>The 90-day fix: the {series.name} series</h2>
          <p>Every book in the {series.name} series is a 90-day course: one honest read, then one small action a day from Day 1 to Day 90. <a href="/how-it-works">Here is how the system works</a>.</p>
          <ul>{books.map((b) => <li key={b.id}><a href={'/books/' + b.slug}><img src={'/jackets/' + b.id + '-480.webp'} alt={b.title} width={480} height={768} loading="lazy" /></a></li>)}</ul>
          <a className="film-cta" href={'/series/' + series.slug}>See all 53 {series.name} books</a>
        </section>
        {related.length > 0 && <section><h2>Related</h2><ul className="enc-rel">{related.map((r) => <li key={r.term}><a href={'/encyclopedia/' + termSlug(r.term)}>{r.term}</a></li>)}</ul></section>}
        <p className="enc-note">This encyclopedia explains ideas in plain language. It is not a diagnosis or a substitute for a doctor or licensed therapist. If you are in danger, contact local emergency services.</p>
      </article>
    </LibraryShell>
  );
}
