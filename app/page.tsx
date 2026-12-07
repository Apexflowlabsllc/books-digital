import Link from 'next/link';
import { PageShell } from '@/components/PageShell';
import { JsonLdSchema } from '@/components/JsonLdSchema';
import { SeriesLaunchWall } from '@/components/SeriesLaunchWall';
import { Cover } from '@/components/Cover';
import { buildMetadata, fallbackPageSchema } from '@/lib/seo';
import { TERM_COUNT, PHRASE_COUNT } from '@/lib/encyclopedia';
import { FORMAT_LABEL, FORMAT_NOTE, FORMAT_ORDER } from '@/lib/pricing';
import excerpt from '@/lib/home-excerpt.json';
import { appleListingForIsbn, publishedBook, publishedBookSlugs } from '@/lib/publishedBooks';

const books = publishedBookSlugs.map((slug) => publishedBook(slug)!);
const series = Map.groupBy(books, (book) => book.series_slug);
const shelves = Array.from(series, ([slug, titles]) => ({
  slug,
  name: titles[0].series_name,
  color_hex: titles[0].series_color,
  planned: titles.length,
  books: titles.slice(0, 8).map((book) => ({ slug: book.slug, title: book.title, cover: book.cover_r2_key })),
}));
const retailBooks = books.filter((book) => appleListingForIsbn(book.ebook_isbn)).length;

export const metadata = buildMetadata({
  title: 'Self-help books by Brian Spiker',
  description: `${books.length} self-help books across ${series.size} series by Brian Spiker. Browse the catalog, read an excerpt and find verified editions.`,
  path: '/',
});

export default function HomePage() {
  return (
    <PageShell>
      <JsonLdSchema bundle={null} fallback={fallbackPageSchema('/', 'Apex Flow Publishing House')} />

      {/* ── THE OPENING ─────────────────────────────────────────────── */}
      <section className="container-x pb-10 pt-9 sm:pb-14 sm:pt-16 lg:pt-20">
        <div className="grid items-center gap-8 sm:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:gap-14">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.36em] text-accent">
            {series.size} series · {books.length} titles
          </p>

          <h1 className="mt-5 max-w-[15ch] font-display text-[clamp(40px,6vw,88px)] font-light leading-[1.02] tracking-[-0.04em] text-ink">
            Self-help books <span className="foil-text italic">you can put to work.</span>
          </h1>

          <p className="mt-5 max-w-[52ch] text-base leading-relaxed text-ink-dim sm:text-lg">
            Each book by Brian Spiker pairs a short daily reading with an action and a reflection for 90 days.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href="/books"
              className="rounded-sm bg-accent px-7 py-4 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-bg"
            >
              Browse all books
            </Link>
            <a
              href="#read-sample"
              className="rounded-sm border border-line px-7 py-4 font-mono text-[11px] uppercase tracking-[0.14em] text-ink"
            >
              Read an excerpt
            </a>
          </div>

          <p className="mt-5 font-mono text-[10.5px] text-ink-dim">
            {retailBooks} ebooks have verified U.S. Apple Books listings. Find prices and edition ISBNs on individual book pages.
          </p>
        </div>

        <Link
          href="/books/the-discipline-blueprint"
          className="mx-auto hidden w-full max-w-[260px] sm:block lg:max-w-[300px]"
          aria-label="Explore The Discipline Blueprint"
        >
          <Cover r2Key="/covers/s01_b01-640.webp" alt="The Discipline Blueprint cover"
            className="border border-line shadow-2xl" sizes="(min-width: 1024px) 300px, 260px" />
        </Link>
        </div>
      </section>
      {shelves.length > 0 && (
        <section className="relative z-10 px-6 pb-6">
          <div className="mx-auto w-full max-w-7xl">
            <div className="flex flex-wrap items-baseline justify-between gap-4 border-t border-line pt-10">
              <h2 className="font-display text-3xl font-light text-ink sm:text-4xl">Browse the series</h2>
            </div>
            <SeriesLaunchWall shelves={shelves} />
          </div>
        </section>
      )}

      {/* ── WHAT MAKES THEM DIFFERENT ───────────────────────────────── */}
      <section className="relative z-10 px-6 py-16">
        <div className="mx-auto w-full max-w-7xl border-t border-line pt-14">
          <h2 className="font-display text-3xl font-light text-ink sm:text-4xl">
            Every book is a 90-day course.
          </h2>
          <p className="mt-4 max-w-[60ch] leading-relaxed text-ink-dim">
            The daily readings include an action to take and a question to reflect on. Series pages list books in reading order.
          </p>

          <dl className="mt-10 grid gap-px overflow-hidden rounded-sm border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
            {FORMAT_ORDER.map((format) => (
              <div key={format} className="fmt-tile bg-bg p-6">
                <dt className="font-mono text-[9.5px] uppercase tracking-[0.2em] text-accent">
                  {FORMAT_LABEL[format]}
                </dt>
                <dd className="mt-3">
                  <span className="mt-2 block text-[13px] leading-relaxed text-ink-dim">{FORMAT_NOTE[format]}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section id="read-sample" className="relative z-10 scroll-mt-24 px-6 pb-16">
        <div className="mx-auto w-full max-w-7xl border-t border-line pt-14">
          <div className="mb-8 flex flex-wrap items-baseline justify-between gap-4">
            <h2 className="font-display text-3xl font-light text-ink sm:text-4xl">
              Read an excerpt.
            </h2>
          </div>

          <div className="leaf max-w-prose rounded-sm bg-[#EDE6D6] text-[#1A1712]">
            <p className="folio">{excerpt.title}</p>
            <h3 className="font-display font-light">{excerpt.heading}</h3>
            {excerpt.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            <Link href="/books/the-discipline-blueprint" className="mt-5 inline-flex min-h-11 items-center underline underline-offset-4">
              See editions of {excerpt.title}
            </Link>
          </div>
        </div>
      </section>

      {/* ── THE ENCYCLOPEDIA ────────────────────────────────────────── */}
      <section className="relative z-10 px-6 pb-24">
        <div className="mx-auto w-full max-w-7xl border-t border-line pt-14">
          <p className="font-mono text-[10px] uppercase tracking-[0.36em] text-accent">
            {TERM_COUNT} terms · {PHRASE_COUNT} ways people say them
          </p>
          <h2 className="mt-4 font-display text-3xl font-light text-ink sm:text-4xl">
            We explain the thing we sell.
          </h2>
          <p className="mt-4 max-w-[62ch] leading-relaxed text-ink-dim">
            Nobody searches for &ldquo;rumination&rdquo;. They search for &ldquo;I can&rsquo;t stop
            replaying that argument&rdquo;. Both are in the encyclopedia, and both find the same
            answer — with what to actually do about it.
          </p>
          <a
            href="/encyclopedia"
            className="mt-8 inline-block rounded-sm border border-line px-7 py-4 font-mono text-[11px] uppercase tracking-[0.14em] text-ink"
          >
            Read the encyclopedia
          </a>
        </div>
      </section>
    </PageShell>
  );
}
