import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { JsonLdSchema } from '@/components/JsonLdSchema';
import { BookGrid, Jacket } from '@/components/library/LibraryCards';
import { LibraryShell } from '@/components/library/LibraryShell';
import { bookEditions } from '@/lib/bookEditions';
import { CLUSTERS, getClusterBySlug } from '@/lib/clusters';
import { env } from '@/lib/env';
import { bookSummary, editionBook, findTitle, jacket, retailOffer, shelves, subjects, titles, usd } from '@/lib/library';
import { bookAnswersFaq, buildMetadata, fallbackBookSchema, fallbackClusterSchema } from '@/lib/seo';

interface Props { params: Promise<{ slug: string }> }

export const revalidate = 3600;
export function generateStaticParams() {
  return ['the-discipline-blueprint', 'quiet-authority-build', 'guard-the-gate', ...CLUSTERS.map(({ slug }) => slug)]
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
    title: book.title + ' | ' + shelves[book.shelf].name,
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
  const offer = retailOffer(book);
  const [lead, ...paragraphs] = book.description.split(/\n\n+/);
  const answers = [
    { q: 'What is ' + book.title + ' about?', a: lead },
    { q: 'Who wrote ' + book.title + '?', a: 'Brian Spiker wrote ' + book.title + '. Apex Flow Publishing House is the publisher.' },
    { q: 'Where does ' + book.title + ' fit in the series?', a: 'It is book ' + book.number + ' of ' + siblings.length + ' in the ' + shelf.name + ' series.' },
  ];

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
            {offer?.price != null ? (
              <div className="af-buy">
                <p><strong>{usd.format(offer.price)}</strong> <span>U.S. ebook</span></p>
                <a className="af-primary" href={offer.url} data-track="apple_books_buy">Buy on Apple Books <ArrowUpRight size={21} aria-hidden="true" /></a>
              </div>
            ) : (
              <div className="af-buy">
                <p>Retail availability for this title has yet to be verified.</p>
                <a className="af-primary" href={'/series/' + shelf.slug}>Browse the {shelf.name} series <ArrowRight size={20} aria-hidden="true" /></a>
              </div>
            )}
          </div>
          <div className="af-detail-art" style={{ '--shelf-color': shelf.accent } as React.CSSProperties}>
            <Jacket book={book} sizes="(max-width: 600px) 64vw, (max-width: 900px) 32vw, 330px" priority />
          </div>
        </div>
        <div className="af-detail-body">
          <section aria-labelledby="inside-book">
            <h2 id="inside-book">About this book</h2>
            {paragraphs.map((paragraph, index) => (
              <p key={index} className="af-paragraph">{paragraph}</p>
            ))}
            <h2>Common questions</h2>
            <dl className="af-faq">{answers.map(({ q, a }) => <div key={q}><dt>{q}</dt><dd>{a}</dd></div>)}</dl>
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
    </LibraryShell>
  );
}

