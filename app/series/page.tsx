import { ArrowRight } from 'lucide-react';
import { JsonLdSchema } from '@/components/JsonLdSchema';
import { LibraryShell } from '@/components/library/LibraryShell';
import { buildMetadata, collectionPageSchema, fallbackPageSchema } from '@/lib/seo';
import { shelves, subjects, titles } from '@/lib/library';

const description = 'Explore the 12 Apex Flow Publishing House self-help series by Brian Spiker, from Discipline and Comeback to Purpose and Legend.';
export const metadata = buildMetadata({ title: 'All book series', description, path: '/series' });

export default function SeriesPage() {
  return (
    <LibraryShell>
      <JsonLdSchema bundle={null} fallback={[
        ...fallbackPageSchema('/series', 'All book series'),
        ...collectionPageSchema({ path: '/series', name: 'All book series', description, items: shelves.map((shelf) => ({ url: '/series/' + shelf.slug, name: shelf.name })) }),
      ]} />
      <section className="af-wrap af-index-hero">
        <p className="af-kicker"><span aria-hidden="true">✦</span> The library</p>
        <h1>Explore the series.</h1>
        <p>{shelves.length} shelves of self-help books by Brian Spiker, each in reading order.</p>
        <ul className="af-series-index">
          {shelves.map((shelf, index) => (
            <li key={shelf.slug}>
              <a className="af-topic-card" href={'/series/' + shelf.slug}>
                <p className="af-series-count"><i style={{ backgroundColor: shelf.accent }} aria-hidden="true" /> {titles.filter((book) => book.shelf === index).length} books</p>
                <h2>{shelf.name}</h2><p>{subjects[index].description}</p><ArrowRight className="af-topic-arrow" size={22} aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      </section>
    </LibraryShell>
  );
}

