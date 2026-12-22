import { notFound } from 'next/navigation';
import stores from '@/lib/store-links.json';
import firstPages from '@/lib/first-pages.json';
import { BookMedia } from '@/components/library/BookMedia';
import { ebookStores, storeTrackId } from '@/lib/ebookStores';
import { christmasCheckoutSet } from '@/lib/christmas-catalog';
import listings from '@/lib/seo-listings.json';
import { LANE_PAGES } from '@/lib/lanes';
import { termSlug } from '@/lib/encyclopedia';
type Listing = { metaTitle: string; own: string; keywords: string[]; faq: { q: string; a: string }[] };
const listingFor = (id: string) => (listings as Record<string, Listing>)[id];
import { AlsoLike } from '@/components/library/AlsoLike';
import { PrintBuy } from '@/components/library/PrintBuy';
import { ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, ChevronDown } from 'lucide-react';
import { JsonLdSchema } from '@/components/JsonLdSchema';
import { BookGrid, Jacket } from '@/components/library/LibraryCards';
import { LibraryShell } from '@/components/library/LibraryShell';
import { bookEditions } from '@/lib/bookEditions';
import { CLUSTERS, getClusterBySlug } from '@/lib/clusters';
import { env } from '@/lib/env';
import { bookSummary, editionBook, findTitle, jacket, shelves, subjects, titles } from '@/lib/library';
import { bookAnswersFaq, buildMetadata, fallbackBookSchema, fallbackClusterSchema } from '@/lib/seo';

interface Props { params: Promise<{ slug: string }> }

export const revalidate = 3600;
export function generateStaticParams() {
  return ['the-discipline-blueprint', 'quiet-authority-build', 'guard-the-gate', 'show-up-anyway', 'the-5am-tax', 'quit-negotiating-with-yourself', 'stop-the-replay', ...CLUSTERS.map(({ slug }) => slug)]
    .map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const cluster = getClusterBySlug(slug);
  if (cluster) return buildMetadata({ title: cluster.name, description: cluster.description, path: '/books/' + slug });
  const book = findTitle(slug);
  if (!book) return buildMetadata({ title: 'Book', path: '/books/' + slug });
  const lead = book.description.split('\n\n')[0];
  return buildMetadata({
    title: (listingFor(book.id)?.metaTitle || book.title + ' | ' + shelves[book.shelf].name).replace(/ \| Brian Spiker$/, ''),
    description: lead.length > 200 ? lead.slice(0, 197) + '…' : lead,
    path: '/books/' + slug,
    image: { url: new URL(jacket(book, 800), env.siteUrl).href, width: 800, height: 1280 },
    type: 'book',
  });
}

export default async function DetailPage({ params }: Props) {
  const { slug } = await params;
  const cluster = getClusterBySlug(slug);
  if (cluster) {
    const books = titles.filter((book) => cluster.fallbackSeriesSlugs.includes(shelves[book.shelf].slug) && book.number <= 4);
    return (
      <LibraryShell>
        <JsonLdSchema bundle={null} fallback={fallbackClusterSchema(cluster, books.map(bookSummary))} />
        <section className="af-wrap af-index-hero">
          <a className="af-text-link" href="/books"><ArrowLeft size={19} aria-hidden="true" /> All books</a>
          <h1>{cluster.name}</h1><p>{cluster.description}</p>
        </section>
        <section className="af-wrap af-results" aria-labelledby="cluster-books">
          <h2 id="cluster-books">Books to explore</h2><BookGrid books={books} />
        </section>
      </LibraryShell>
    );
  }

  const book = findTitle(slug);
  if (!book) notFound();
  const shelf = shelves[book.shelf];
  const siblings = titles.filter((entry) => entry.shelf === book.shelf);
  const previous = siblings[book.number - 2];
  const next = siblings[book.number];
  const editionData = editionBook(book);
  const editions = bookEditions(editionData);
  const ebook = ebookStores(book);
  const primaryStore: { name: string; url: string } | undefined = ebook.stores[0];
  const sample = firstPages[book.id as keyof typeof firstPages];
  const printLinks = ((stores.print as Record<string, { name: string; url: string }[]>)[book.id]) ?? [];
  const [lead, ...paragraphs] = book.description.split(/\n\n+/);
  const answers = [
    { q: 'What is ' + book.title + ' about?', a: lead },
    { q: 'Who wrote ' + book.title + '?', a: 'Brian Spiker wrote ' + book.title + '. Apex Flow Publishing House is the publisher.' },
    { q: 'Where does ' + book.title + ' fit in the series?', a: 'It is book ' + book.number + ' of ' + siblings.length + ' in the ' + shelf.name + ' series.' },
  ];
  const listing = listingFor(book.id);
  for (const f of listing?.faq ?? []) {
    if (f.q.startsWith('Who is ') || answers.some((x) => x.q === f.q)) continue;
    answers.push(f);
  }
  const helpLinks = (listing?.keywords ?? []).map((k) => LANE_PAGES.find((p) => p.slug === termSlug(k))).filter((p): p is NonNullable<typeof p> => Boolean(p));
  const ownHelp = LANE_PAGES.find((p) => p.slug === termSlug(listing?.own ?? ''));
  if (ownHelp && !helpLinks.includes(ownHelp)) helpLinks.unshift(ownHelp);

  return (
    <LibraryShell>
      <JsonLdSchema bundle={null} fallback={[...fallbackBookSchema(editionData), bookAnswersFaq(answers, env.siteUrl + '/books/' + slug)].filter(Boolean)} />
      <article className="af-wrap af-detail">
        <nav className="af-crumbs" aria-label="Breadcrumb">
          <a href="/books">Books</a><span aria-hidden="true">/</span><a href={'/series/' + shelf.slug}>{shelf.name}</a>
          <span aria-hidden="true">/</span><span aria-current="page">Book {book.number}</span>
        </nav>
        <div className="af-detail-hero">
          <div className="af-detail-intro">
            <p className="af-kicker">{shelf.name} series · Book {book.number} of {siblings.length}</p>
            <h1>{book.title}</h1>
            {book.subtitle && <p className="af-subtitle">{book.subtitle}</p>}
            <p className="af-byline">By <a href="/about-brian">Brian Spiker</a></p>
            <p className="af-detail-lead">{lead}</p>
            {sample && (
              <details className="af-sample" id="sample">
                <summary data-track="book_sample_open">
                  <BookOpen size={20} aria-hidden="true" /> Read a sample
                  <ChevronDown className="af-sample-arrow" size={18} aria-hidden="true" />
                </summary>
                <div className="af-sample-page" id="sample-reading">
                  <p className="af-kicker">Chapter 1 · Excerpt</p>
                  <h2>{sample[0]}</h2>
                  <blockquote>{sample[1]}</blockquote>
                  <a className="af-text-link" href="#ebook-stores" data-track="sample_to_stores">
                    Choose a store for the full book <ArrowRight size={17} aria-hidden="true" />
                  </a>
                </div>
              </details>
            )}
            <div className="af-buy af-stores" id="ebook-stores">
              <p className="af-stores-label">Ebook{ebook.price && ' · US list price ' + ebook.price}</p>
              {primaryStore && (
                <a className="af-primary" href={primaryStore.url} data-track={storeTrackId(primaryStore.name)}>
                  Get the ebook{ebook.price && ' · ' + ebook.price} <ArrowUpRight size={18} aria-hidden="true" />
                </a>
              )}
              <p className="af-stores-also">
                {ebook.stores.map((r, index) => index === 0
                  ? <span key={r.url}>Sold on {r.name}.{ebook.stores.length > 1 && ' Also on '}</span>
                  : <span key={r.url}>{index > 1 && ', '}<a href={r.url} data-track={storeTrackId(r.name)}>{r.name}</a></span>)}
                {ebook.stores.length > 1 && '.'}
              </p>
              <p className="af-stores-label">Paperback &amp; hardcover · printed and shipped to your door</p>
              <div className="af-stores-row">
                <PrintBuy bookId={book.id} backend={env.backendUrl} prices={((stores.printPrices as unknown as Record<string, [number, number]>)[book.id] ?? [20.09, 34.99])} />
                {printLinks.map((r) => <a key={r.url} className="af-store" href={r.url} data-track="amazon_print_buy">{r.name} <ArrowUpRight size={16} aria-hidden="true" /></a>)}
              </div>
              <p className="af-stores-label">More in this series</p>
              <div className="af-stores-row">
                <a className="af-store is-hot" href={stores.seriesGumroad[shelf.slug as keyof typeof stores.seriesGumroad]}>Choose a {shelf.name} ebook on Gumroad <ArrowUpRight size={16} aria-hidden="true" /></a>
                {christmasCheckoutSet() && <a className="af-store" href="/christmas">See bundles</a>}
              </div>
            </div>
          </div>
          <div className="af-detail-art" style={{ '--shelf-color': shelf.accent } as React.CSSProperties}>
            <Jacket book={book} sizes="(max-width: 600px) 64vw, (max-width: 900px) 32vw, 330px" priority />
          </div>
        </div>
        <BookMedia id={book.id} title={book.title} />
        <div className="af-detail-body">
          <section aria-labelledby="inside-book">
            <h2 id="inside-book">About this book</h2>
            {paragraphs.map((paragraph, index) => {
              const lines = paragraph.split(/\n/).map((l) => l.trim()).filter(Boolean);
              const items = lines.filter((l) => /^[-•]\s*/.test(l));
              if (items.length >= 2) {
                const head = lines.filter((l) => !/^[-•]\s*/.test(l));
                return <div key={index}>{head.map((h, i) => <p key={i} className="af-paragraph">{h}</p>)}<ul className="af-paragraph">{items.map((l, i) => <li key={i}>{l.replace(/^[-•]\s*/, '')}</li>)}</ul></div>;
              }
              return <p key={index} className="af-paragraph">{lines.join(' ')}</p>;
            })}
            <h2>Common questions</h2>
            <dl className="af-faq">{answers.map(({ q, a }) => <div key={q}><dt>{q}</dt><dd>{a}</dd></div>)}</dl>
            {helpLinks.length > 0 && <><h2>Related guides</h2><ul className="enc-rel">{helpLinks.slice(0, 8).map((p) => <li key={p.slug}><a href={'/help/' + p.slug}>{p.query}</a></li>)}</ul></>}
            <p className="af-paragraph">Like every Brian Spiker book, this is a 90-day course: one honest read, then one small action a day from Day 1 to Day 90. <a href="/how-it-works">How the system works</a>.</p>
          </section>
          <aside aria-labelledby="book-editions" className="af-editions">
            <h2 id="book-editions">Editions</h2>
            <dl>{editions.map(({ format, label, isbn }) => (
              <div key={format} id={'edition-' + format}>
                <dt>{label}</dt>
                {isbn && <dd>ISBN {isbn}</dd>}
                {format === 'audiobook' && editionData.audiobook && (
                  <dd><a className="af-text-link" href={editionData.audiobook.full_url}>Listen to the audiobook <ArrowUpRight size={18} aria-hidden="true" /></a></dd>
                )}
              </div>
            ))}</dl>
            <a className="af-text-link" href={'/books?problem=' + subjects[book.shelf].key}>{subjects[book.shelf].label} <ArrowRight size={19} aria-hidden="true" /></a>
          </aside>
        </div>
        <nav className="af-book-neighbors" aria-label="Books in this series">
          {previous && <a className="af-text-link" href={'/books/' + previous.slug}><ArrowLeft size={19} aria-hidden="true" /> {previous.title}</a>}
          {next && <a className="af-text-link" href={'/books/' + next.slug}>{next.title} <ArrowRight size={19} aria-hidden="true" /></a>}
        </nav>
      </article>
      <AlsoLike book={book} />
    </LibraryShell>
  );
}

