import { notFound, permanentRedirect } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { JsonLdSchema } from '@/components/JsonLdSchema';
import { AlsoLike } from '@/components/library/AlsoLike';
import { BookGrid } from '@/components/library/LibraryCards';
import { LibraryShell } from '@/components/library/LibraryShell';
import { shelfDetails, shelves, subjects, titles } from '@/lib/library';
import { buildMetadata, fallbackSeriesSchema } from '@/lib/seo';

interface Props { params: Promise<{ slug: string }> }
export function generateStaticParams() { return shelves.map(({ slug }) => ({ slug })); }

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const index = shelves.findIndex((shelf) => shelf.slug === slug);
  if (index < 0) return buildMetadata({ title: 'Series', path: '/series/' + slug });
  return buildMetadata({ title: shelves[index].name + ' series', description: subjects[index].description, path: '/series/' + slug });
}

export default async function SeriesDetailPage({ params }: Props) {
  const { slug } = await params;
  const index = shelves.findIndex((shelf) => shelf.slug === slug);
  if (index < 0) {
    const alternate = shelves.find((shelf) => shelf.slug === slug + '-blueprint');
    if (alternate) permanentRedirect('/series/' + alternate.slug);
    notFound();
  }
  const shelf = shelves[index];
  const books = titles.filter((book) => book.shelf === index);
  return (
    <LibraryShell>
      <JsonLdSchema bundle={null} fallback={fallbackSeriesSchema(shelfDetails(index))} />
      <section className="af-wrap af-index-hero">
        <a href="/series" className="af-text-link"><ArrowLeft size={19} aria-hidden="true" /> All series</a>
        <h1>{shelf.name} series</h1>
        <h2 className="af-hub-question">What is the {shelf.name} series?</h2>
        <p id="hub-answer" className="af-hub-answer">
          {shelf.name} is a {books.length}-book self-help series by Brian Spiker. {subjects[index].description} Start with {books[0]?.title}, then follow the reading-order table. Each book is a 90-day guide, and each book page lists the verified ISBN plus Apple Books and Google Play Books links.
        </p>
        <p>{subjects[index].description}</p>
        <p className="af-series-count"><i style={{ backgroundColor: shelf.accent }} aria-hidden="true" /> {books.length} books by Brian Spiker</p>
      </section>
      <section className="af-wrap af-hub-table-wrap" aria-labelledby="series-table">
        <h2 id="series-table">Reading guide</h2>
        <div className="af-hub-table-scroll">
          <table className="af-hub-table">
            <caption>{shelf.name} series in reading order</caption>
            <thead>
              <tr><th scope="col">No.</th><th scope="col">Title</th><th scope="col">Subtitle</th></tr>
            </thead>
            <tbody>
              {books.slice(0, 12).map((book) => (
                <tr key={book.slug}>
                  <th scope="row">{book.number}</th>
                  <td><a href={'/books/' + book.slug}>{book.title}</a></td>
                  <td>{book.subtitle}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section className="af-wrap af-results" aria-labelledby="reading-order">
        <h2 id="reading-order">Books in reading order</h2>
        <BookGrid books={books} />
      </section>
      <AlsoLike series={shelf.slug} />
    </LibraryShell>
  );
}

