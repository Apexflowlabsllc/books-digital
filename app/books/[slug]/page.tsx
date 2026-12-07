import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { PageShell } from '@/components/PageShell';
import { Cover } from '@/components/Cover';
import { BookEditions } from '@/components/BookEditions';
import { AudioPlayer } from '@/components/AudioPlayer';
import { JsonLdSchema } from '@/components/JsonLdSchema';
import { ClusterHub } from '@/components/ClusterHub';
import { getCluster } from '@/lib/api';
import { audiobookUrl } from '@/lib/bookEditions';
import { getClusterBySlug } from '@/lib/clusters';
import { env } from '@/lib/env';
import { publishedBook, publishedBookSlugs } from '@/lib/publishedBooks';
import { buildMetadata, fallbackBookSchema, fallbackClusterSchema } from '@/lib/seo';

interface BookRouteProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: BookRouteProps) {
  const { slug } = await params;
  const cluster = getClusterBySlug(slug);
  if (cluster) {
    return buildMetadata({ title: cluster.name, description: cluster.description, path: '/books/' + slug });
  }
  const book = publishedBook(slug);
  if (!book) notFound();
  const lead = book.description.split(/\n\n+/)[0];
  const description = lead.length > 200 ? lead.slice(0, 197).trimEnd() + '…' : lead;
  return buildMetadata({
    title: book.title + ' — ' + book.series_name,
    description,
    path: '/books/' + slug,
    image: { url: new URL(book.cover_r2_key, env.siteUrl).href, width: 640, height: 1024 },
    type: 'book',
  });
}

export const revalidate = 3600;

export function generateStaticParams() {
  return publishedBookSlugs.map((slug) => ({ slug }));
}

export default async function BookDetailPage({ params }: BookRouteProps) {
  const { slug } = await params;
  const cluster = getClusterBySlug(slug);
  if (cluster) {
    const { books } = await getCluster(cluster.slug, cluster.fallbackSeriesSlugs);
    return (
      <PageShell>
        <JsonLdSchema bundle={null} fallback={fallbackClusterSchema(cluster, books)} />
        <ClusterHub cluster={cluster} books={books} />
      </PageShell>
    );
  }

  const book = publishedBook(slug);
  if (!book) notFound();
  const audio = audiobookUrl(book.book_id);

  return (
    <PageShell seriesColor={book.series_color}>
      <JsonLdSchema bundle={null} fallback={fallbackBookSchema(book)} />
      <nav aria-label="Breadcrumb" className="container-x pt-6 sm:pt-8">
        <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-ink-dim">
          <li><Link href="/books" className="underline underline-offset-4">Books</Link></li>
          <li aria-hidden="true">/</li>
          <li><Link href={'/series/' + book.series_slug} className="underline underline-offset-4">{book.series_name}</Link></li>
          <li aria-hidden="true">/</li>
          <li aria-current="page">Book {book.book_number}</li>
        </ol>
      </nav>

      <div className="container-x grid grid-cols-[minmax(0,1fr)_minmax(0,1.8fr)] items-start gap-4 pb-12 pt-6 sm:gap-8 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:py-12 lg:gap-x-14">
        <div className="md:row-span-2 md:max-w-xs">
          <Cover
            r2Key={book.cover_r2_key}
            alt={book.cover_alt}
            priority
            className="!aspect-[5/8] border border-line"
            sizes="(min-width: 1024px) 320px, (min-width: 768px) 37vw, 34vw"
          />
        </div>
        <header className="min-w-0 self-center md:self-auto">
          <p className="eyebrow mb-2 break-words text-accent sm:mb-4">{book.series_name} · Book {book.book_number}</p>
          <h1 className="font-display text-[clamp(1.65rem,5vw,4rem)] leading-[1.05] text-ink [overflow-wrap:anywhere]">{book.title}</h1>
          {book.subtitle && <p className="mt-3 text-sm text-ink-dim sm:text-lg">{book.subtitle}</p>}
          <p className="mt-3 text-sm text-ink-dim">By <Link href="/about-brian" className="underline underline-offset-4">Brian Spiker</Link></p>
        </header>

        <div className="col-span-full min-w-0 md:col-span-1">
          <BookEditions book={book} />
          <section className="mt-8 max-w-prose" aria-labelledby="about-book">
            <h2 id="about-book" className="font-display text-2xl text-ink">About this book</h2>
            <p className="mt-3 whitespace-pre-line break-words leading-relaxed text-ink-dim">{book.description}</p>
          </section>
          {audio && (
            <section className="mt-8 max-w-prose" aria-labelledby="listen-to-book">
              <h2 id="listen-to-book" className="mb-4 font-display text-2xl text-ink">Audiobook preview</h2>
              <AudioPlayer src={audio} title={book.title + ' audiobook preview'} variant="full" previewMaxSeconds={30} />
            </section>
          )}
        </div>
      </div>

      <nav aria-label="Reading order" className="container-x grid gap-3 pb-12 sm:grid-cols-3">
        {book.previous_book_slug ? (
          <Link href={'/books/' + book.previous_book_slug} className="cta-secondary justify-start">
            <ArrowLeft size={16} aria-hidden="true" /> Book {book.book_number - 1}
          </Link>
        ) : <span className="hidden sm:block" />}
        <Link href={'/series/' + book.series_slug} className="cta-secondary justify-center">View the series</Link>
        {book.next_book_slug && (
          <Link href={'/books/' + book.next_book_slug} className="cta-secondary justify-end">
            Book {book.book_number + 1} <ArrowRight size={16} aria-hidden="true" />
          </Link>
        )}
      </nav>
    </PageShell>
  );
}
