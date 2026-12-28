import type { Metadata } from 'next';
import { env } from './env';
import type { BookDetail, SeriesDetail } from './types';
import { imageProxy } from './utils';
import { bookEditions, retailersForBook } from './bookEditions';
import { canonicalPath } from './canonicalUrl';
import { editionBook, jacket, shelves, type LibraryBook } from './library';
import { KIDS_BOOKS, KIDS_CATALOG, KIDS_SITE } from './kidsCatalog';
import type { TopicHub } from './topicHubs';
import { booksForHub } from './topicHubs';

const SITE_NAME = 'Apex Flow Publishing House';
const DEFAULT_DESCRIPTION =
  'A war-manual library across 12 series, releasing book by book — new titles added as they’re finished. Written by Brian Spiker — founder of Spiker Carpet and Tile Care, operating since 2013 (13 years).';

// Canonical Spiker reference — used in every Person sameAs + isBasedOn pull.
const SPIKER_URL = 'https://spikercarpetandtilecare.com';
const APEX_LABS_URL = 'https://www.apexflowlabs.com';
const PARENT_ORG_ID = 'https://www.apexflowlabs.com/#organization';
const PARENT_ORG_NAME = 'Apexflow Labs LLC';
export const SCHEMA_DATE_MODIFIED = '2026-12-27';

/* Search engines flag titles over 70 characters. The layout adds the brand to
 * every title, so drop it when it does not fit and trim at a natural break. */
const TITLE_MAX = 69;
const TITLE_BRAND = ' | Apex Flow Publishing House';

export function fitTitle(title: string): string | { absolute: string } {
  const t = title.trim();
  if (t.length + TITLE_BRAND.length <= TITLE_MAX) return t;
  if (t.length <= TITLE_MAX) return { absolute: t };
  const head = t.slice(0, TITLE_MAX + 1);
  const cut = Math.max(...[': ', ' | ', ' — ', '. ', '? '].map((s) => head.lastIndexOf(s)));
  if (cut >= 20) return { absolute: t.slice(0, t[cut] === '?' ? cut + 1 : cut) };
  return { absolute: head.slice(0, head.lastIndexOf(' ')) };
}

export function buildMetadata(input: {
  title: string;
  description?: string;
  path: string;
  image?: { url: string; width?: number; height?: number };
  type?: 'website' | 'article' | 'book';
}): Metadata {
  const url = `${env.siteUrl.replace(/\/$/, '')}${canonicalPath(input.path)}`;
  const description = input.description ?? DEFAULT_DESCRIPTION;
  const image = input.image ?? {
    url: new URL('/og-default.jpg', env.siteUrl).href,
    width: 1200,
    height: 630,
  };

  return {
    title: fitTitle(input.title),
    description,
    metadataBase: new URL(env.siteUrl || 'https://books.apexflowlabs.com'),
    alternates: { canonical: url },
    openGraph: {
      title: input.title,
      description,
      url,
      siteName: SITE_NAME,
      type: input.type === 'book' ? 'book' : input.type ?? 'website',
      images: [image],
    },
    twitter: {
      card: 'summary_large_image',
      title: input.title,
      description,
      images: [image.url],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, 'max-image-preview': 'large' },
    },
  };
}

// Fallback JSON-LD generators — used when backend /api/v1/seo/* is unavailable
// so pages still ship structured data per Master §6.4. Backend response, when
// present, replaces these entirely.

// Entity unification: every Person reference points at the same @id, and the
// sameAs array glues Brian-the-author to Brian-the-13-year-business-operator
// across every domain so crawlers + LLMs treat them as one entity.
export const BRIAN_PERSON = {
  '@type': 'Person',
  '@id': `${APEX_LABS_URL}/about-brian#person`,
  name: 'Brian Spiker',
  url: `${env.siteUrl}/about-brian`,
  jobTitle: 'Founder & Author',
  description:
    'Founder of Spiker Carpet and Tile Care (operating since 2013, 13 years). Author of Apex Flow Publishing House (an expanding library across 12 series). Founder of Apex Flow Labs.',
  worksFor: [
    {
      '@type': 'Organization',
      name: 'Spiker Carpet and Tile Care',
      url: SPIKER_URL,
      foundingDate: '2013',
    },
    { '@type': 'Organization', name: PARENT_ORG_NAME, url: APEX_LABS_URL },
    { '@type': 'Organization', name: SITE_NAME, url: env.siteUrl },
  ],
  sameAs: [
    'https://www.linkedin.com/in/spikercarpetandtilecare',
    'https://books.apple.com/us/artist/brian-spiker/1862955742',
  ],
};

const APEX_ORG = {
  '@type': 'Organization',
  '@id': `${env.siteUrl}#org`,
  name: SITE_NAME,
  url: env.siteUrl,
  logo: `${env.siteUrl}/logo.png`,
  founder: BRIAN_PERSON,
  parentOrganization: {
    '@type': 'Organization',
    '@id': PARENT_ORG_ID,
    name: PARENT_ORG_NAME,
    url: APEX_LABS_URL,
  },
  sameAs: [
    'https://www.youtube.com/@ApexFlowPublishingHouse',
    'https://www.facebook.com/1204899492712789',
  ],
};

// LocalBusiness schema for Spiker — services list is the canonical authorized
// set. Never invent services beyond these.
export const SPIKER_BUSINESS = {
  '@type': 'LocalBusiness',
  '@id': `${SPIKER_URL}#business`,
  name: 'Spiker Carpet and Tile Care',
  url: SPIKER_URL,
  foundingDate: '2013',
  description:
    'Carpet cleaning and protection, upholstery cleaning and protection, tile and grout cleaning and sealing, pet odor removal with enzyme treatment for urine and microbiological oil treatment for wet-dog smells.',
  founder: { '@id': `${APEX_LABS_URL}/about-brian#person` },
  serviceType: [
    'Carpet cleaning',
    'Carpet protection',
    'Upholstery cleaning',
    'Upholstery protection',
    'Tile and grout cleaning',
    'Tile and grout sealing',
    'Pet odor removal',
    'Urine enzyme treatment',
    'Microbiological oil treatment',
  ],
};

// isBasedOn provenance — every book/series/article/page derives authority from
// Brian's 13 years of running Spiker Carpet and Tile Care.
const SPIKER_BASED_ON = {
  '@type': 'CreativeWork',
  '@id': `${SPIKER_URL}#operations`,
  name: '13 years running Spiker Carpet and Tile Care',
  url: SPIKER_URL,
};


export function fallbackBookSchema(book: Parameters<typeof bookEditions>[0] & Pick<BookDetail,
  'slug' | 'series_slug' | 'series_name' | 'cover_r2_key' | 'title' | 'description' | 'book_number'> & Partial<Pick<BookDetail, 'reviews'>>): unknown[] {
  const url = `${env.siteUrl}/books/${book.slug}`;
  const workId = `${url}#work`;
  const seriesUrl = `${env.siteUrl}/series/${book.series_slug}`;
  const image = imageProxy(book.cover_r2_key);
  const reviews = (book.reviews ?? []).slice(0, 3).map((r) => ({
    '@type': 'Review',
    reviewBody: r.body,
    author: { '@type': 'Person', name: r.author },
    ...(r.rating
      ? { reviewRating: { '@type': 'Rating', ratingValue: r.rating, bestRating: 5 } }
      : {}),
  }));

  const retailers = retailersForBook(book);
  const readStores = retailers.filter((store) => store.name === 'Apple Books' || store.name === 'Google Play');
  const workExample = bookEditions(book).map(({ format, isbn, schemaFormat }) => {
    const offers = retailers.filter((store) => store.format === format).map((store) => ({
      '@type': 'Offer',
      url: store.url,
      seller: { '@type': 'Organization', name: store.name },
      ...(store.price !== undefined && { price: store.price, priceCurrency: store.currency }),
      ...(store.country && { eligibleRegion: store.country }),
    }));
    return {
      '@type': 'Book',
      '@id': `${url}#edition-${format}`,
      name: book.title,
      url: `${url}#edition-${format}`,
      bookFormat: `https://schema.org/${schemaFormat}`,
      ...(isbn && { isbn: isbn.replace(/-/g, '') }),
      inLanguage: 'en',
      exampleOfWork: { '@id': workId },
      ...(offers.length > 0 && { offers }),
    };
  });

  return [
    {
      '@context': 'https://schema.org',
      '@type': 'Book',
      '@id': workId,
      name: book.title,
      url,
      image,
      author: BRIAN_PERSON,
      publisher: APEX_ORG,
      inLanguage: 'en',
      description: book.description,
      position: book.book_number,
      isPartOf: { '@type': 'BookSeries', '@id': `${seriesUrl}#series`, url: seriesUrl, name: book.series_name },
      ...(book.ebook_isbn && { isbn: book.ebook_isbn.replace(/-/g, '') }),
      ...(workExample.length > 0 && { workExample }),
      ...(readStores.length > 0 && {
        potentialAction: readStores.map((store) => ({
          '@type': 'ReadAction',
          target: {
            '@type': 'EntryPoint',
            urlTemplate: store.url,
            actionPlatform: [
              'https://schema.org/DesktopWebPlatform',
              'https://schema.org/IOSPlatform',
              'https://schema.org/AndroidPlatform',
            ],
          },
          expectsAcceptanceOf: {
            '@type': 'Offer',
            category: 'purchase',
            url: store.url,
            seller: { '@type': 'Organization', name: store.name },
            ...(store.price !== undefined && { price: store.price, priceCurrency: store.currency ?? 'USD' }),
          },
        })),
      }),
      ...(reviews.length ? { review: reviews } : {}),
    },
    { '@context': 'https://schema.org', ...BRIAN_PERSON },
    { '@context': 'https://schema.org', ...APEX_ORG },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Books',
          item: `${env.siteUrl}/books`,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: book.series_name,
          item: `${env.siteUrl}/series/${book.series_slug}`,
        },
        { '@type': 'ListItem', position: 3, name: book.title, item: url },
      ],
    },
  ];
}

export function fallbackSeriesSchema(series: SeriesDetail): unknown[] {
  const url = `${env.siteUrl}/series/${series.slug}`;
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'BookSeries',
      '@id': `${url}#series`,
      name: series.name,
      url,
      author: BRIAN_PERSON,
      publisher: APEX_ORG,
      dateModified: SCHEMA_DATE_MODIFIED,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: `${series.name} — Apex Flow Publishing House`,
      url,
      dateModified: SCHEMA_DATE_MODIFIED,
      about: { '@id': `${url}#series` },
      mainEntity: {
        '@type': 'ItemList',
        numberOfItems: series.books?.length ?? series.book_count,
        itemListElement: (series.books ?? []).map((b, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          url: `${env.siteUrl}/books/${b.slug}`,
          name: b.title,
        })),
      },
    },
    { '@context': 'https://schema.org', ...BRIAN_PERSON },
    { '@context': 'https://schema.org', ...APEX_ORG },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Series', item: `${env.siteUrl}/series` },
        { '@type': 'ListItem', position: 2, name: series.name, item: url },
      ],
    },
  ];
}

export function fallbackPageSchema(path: string, title: string): unknown[] {
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: title,
      url: `${env.siteUrl}${path}`,
      isPartOf: APEX_ORG,
    },
    { '@context': 'https://schema.org', ...BRIAN_PERSON },
    { '@context': 'https://schema.org', ...APEX_ORG },
  ];
}

/* CollectionPage schema for topic cluster hubs (/books/<topic>).
 * mainEntity is the list of Books in this cluster — gives Google a
 * structured "this page is about <topic>, here are the books" signal
 * for the SEO landing surface.
 */
interface ClusterLike {
  slug: string;
  name: string;
  keyword: string;
  description: string;
}
interface ClusterBookLike {
  slug: string;
  title: string;
}
export function fallbackClusterSchema(
  cluster: ClusterLike,
  books: ClusterBookLike[],
): unknown[] {
  const url = `${env.siteUrl}/books/${cluster.slug}`;
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: `Apex Publishing — ${cluster.name}`,
      url,
      description: cluster.description,
      dateModified: SCHEMA_DATE_MODIFIED,
      isPartOf: APEX_ORG,
      speakable: { '@type': 'SpeakableSpecification', cssSelector: ['#hub-answer'] },
      mainEntity: {
        '@type': 'ItemList',
        numberOfItems: books.length,
        itemListElement: books.map((b, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          url: `${env.siteUrl}/books/${b.slug}`,
          name: b.title,
        })),
      },
    },
    { '@context': 'https://schema.org', ...BRIAN_PERSON },
    { '@context': 'https://schema.org', ...APEX_ORG },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Books', item: `${env.siteUrl}/books` },
        { '@type': 'ListItem', position: 2, name: cluster.name, item: url },
      ],
    },
  ];
}

function catalogBookNode(book: LibraryBook) {
  const detail = editionBook(book);
  const url = `${env.siteUrl}/books/${book.slug}`;
  const retailers = retailersForBook(detail).filter((store) => store.name === 'Apple Books' || store.name === 'Google Play');
  return {
    '@type': 'Book',
    '@id': `${url}#work`,
    name: book.title,
    url,
    image: new URL(jacket(book, 800), env.siteUrl).href,
    author: { '@id': BRIAN_PERSON['@id'] },
    publisher: { '@id': APEX_ORG['@id'] },
    inLanguage: 'en',
    description: book.description.split('\n\n')[0],
    isPartOf: {
      '@type': 'BookSeries',
      '@id': `${env.siteUrl}/series/${shelves[book.shelf].slug}#series`,
      name: shelves[book.shelf].name,
    },
    ...(detail.ebook_isbn && { isbn: detail.ebook_isbn.replace(/-/g, '') }),
    ...(retailers.length > 0 && {
      potentialAction: retailers.map((store) => ({
        '@type': 'ReadAction',
        target: store.url,
      })),
    }),
  };
}

export function topicHubSchema(hub: TopicHub): unknown[] {
  const url = `${env.siteUrl}/books/${hub.slug}`;
  const faq = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': `${url}#faq`,
    mainEntity: hub.faqs.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  };

  if (hub.kind === 'kids') {
    return [
      {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        '@id': `${url}#collection`,
        url,
        name: hub.name,
        description: hub.answer,
        dateModified: SCHEMA_DATE_MODIFIED,
        isPartOf: APEX_ORG,
        speakable: { '@type': 'SpeakableSpecification', cssSelector: ['#hub-answer'] },
        about: {
          '@type': 'BookSeries',
          '@id': `${KIDS_SITE}/#theros-series`,
          name: KIDS_CATALOG.series,
          author: BRIAN_PERSON,
        },
        mainEntity: {
          '@type': 'ItemList',
          name: hub.name,
          numberOfItems: KIDS_BOOKS.length,
          itemListElement: KIDS_BOOKS.map((book, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            url: book.url,
            name: book.title,
            item: {
              '@type': 'Book',
              name: book.title,
              url: book.url,
              description: book.description,
              author: BRIAN_PERSON,
              publisher: {
                '@type': 'Organization',
                name: KIDS_CATALOG.publisher,
                parentOrganization: { '@id': PARENT_ORG_ID, name: PARENT_ORG_NAME },
              },
            },
          })),
        },
      },
      {
        '@context': 'https://schema.org',
        '@type': 'BookSeries',
        '@id': `${KIDS_SITE}/#theros-series`,
        name: KIDS_CATALOG.series,
        url: KIDS_SITE,
        author: BRIAN_PERSON,
      },
      {
        '@context': 'https://schema.org',
        '@type': 'Organization',
        '@id': `${KIDS_SITE}/#organization`,
        name: KIDS_CATALOG.imprint,
        url: KIDS_SITE,
        parentOrganization: { '@id': PARENT_ORG_ID, name: PARENT_ORG_NAME, url: APEX_LABS_URL },
      },
      faq,
      { '@context': 'https://schema.org', ...BRIAN_PERSON },
      { '@context': 'https://schema.org', ...APEX_ORG },
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Guides', item: `${env.siteUrl}/guides` },
          { '@type': 'ListItem', position: 2, name: hub.name, item: url },
        ],
      },
    ];
  }

  const books = booksForHub(hub);
  const seriesNodes = hub.seriesSlugs.map((slug) => {
    const shelf = shelves.find((entry) => entry.slug === slug);
    return {
      '@context': 'https://schema.org',
      '@type': 'BookSeries',
      '@id': `${env.siteUrl}/series/${slug}#series`,
      name: shelf?.name ?? slug,
      url: `${env.siteUrl}/series/${slug}`,
      author: BRIAN_PERSON,
      publisher: APEX_ORG,
    };
  });

  return [
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      '@id': `${url}#collection`,
      url,
      name: hub.name,
      description: hub.answer,
      dateModified: SCHEMA_DATE_MODIFIED,
      isPartOf: APEX_ORG,
      speakable: { '@type': 'SpeakableSpecification', cssSelector: ['#hub-answer'] },
      mainEntity: {
        '@type': 'ItemList',
        name: hub.name,
        numberOfItems: books.length,
        itemListOrder: 'https://schema.org/ItemListOrderAscending',
        itemListElement: books.map((book, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          url: `${env.siteUrl}/books/${book.slug}`,
          name: book.title,
          item: catalogBookNode(book),
        })),
      },
    },
    ...seriesNodes,
    faq,
    { '@context': 'https://schema.org', ...BRIAN_PERSON },
    { '@context': 'https://schema.org', ...APEX_ORG },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Guides', item: `${env.siteUrl}/guides` },
        { '@type': 'ListItem', position: 2, name: hub.name, item: url },
      ],
    },
  ];
}

export function guidesIndexSchema(hubs: { slug: string; name: string }[]): unknown[] {
  const url = `${env.siteUrl}/guides`;
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      '@id': `${url}#collection`,
      url,
      name: '2027 book topic hubs',
      dateModified: SCHEMA_DATE_MODIFIED,
      mainEntity: {
        '@type': 'ItemList',
        numberOfItems: hubs.length,
        itemListElement: hubs.map((hub, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          url: `${env.siteUrl}/books/${hub.slug}`,
          name: hub.name,
        })),
      },
    },
    { '@context': 'https://schema.org', ...BRIAN_PERSON },
    { '@context': 'https://schema.org', ...APEX_ORG },
  ];
}

/**
 * COLLECTION PAGES: the biggest structured-data gap on the site.
 *
 * Audited live: /books and /series carried only Organization, Person and
 * WebPage. 636 books listed across twelve series and not one ItemList,
 * CollectionPage or BreadcrumbList between them — so an engine crawling the
 * catalog saw a page of links with no statement of what the list IS, what is
 * in it, or where it sits in the site.
 *
 * Book detail pages were already strong (Book, Offer, BreadcrumbList, FAQPage).
 * This brings the collection pages up to the same standard.
 *
 * Deliberately NOT emitted: AggregateRating and Review. The catalog API
 * returns no rating or review data for any book, and inventing them is both
 * dishonest and a manual-action risk. Those go in the moment real reviews
 * exist.
 */
export function collectionPageSchema(input: {
  path: string;
  name: string;
  description: string;
  /** Items in list order. `url` should be site-relative. */
  items: { url: string; name: string }[];
  /** Optional breadcrumb trail above this page. */
  parent?: { path: string; name: string };
}): unknown[] {
  const site = env.siteUrl;
  const abs = (p: string) => `${site}${p.startsWith('/') ? p : `/${p}`}`;

  const crumbs: { name: string; path: string }[] = [{ name: 'Home', path: '/' }];
  if (input.parent) crumbs.push({ name: input.parent.name, path: input.parent.path });
  crumbs.push({ name: input.name, path: input.path });

  return [
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      '@id': `${abs(input.path)}#collection`,
      url: abs(input.path),
      name: input.name,
      description: input.description,
      isPartOf: { '@id': `${site}/#website` },
      about: { '@id': `${site}/#organization` },
      mainEntity: {
        '@type': 'ItemList',
        name: input.name,
        numberOfItems: input.items.length,
        itemListOrder: 'https://schema.org/ItemListOrderAscending',
        itemListElement: input.items.map((it, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          url: abs(it.url),
          name: it.name,
        })),
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: crumbs.map((c, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: c.name,
        item: abs(c.path),
      })),
    },
  ];
}

/**
 * EVERY BOOK IS A 90-DAY COURSE — so say so in a way a machine can read.
 *
 * The store's whole claim is that these are not books with a plan bolted on
 * but sequenced 90-day programmes. Nothing in the markup said that, which
 * meant the catalog could never surface for "90 day discipline course" or
 * "structured programme to stop procrastinating" — queries where the intent
 * matches this product far better than "self help book" does.
 *
 * Course + hasCourseInstance with a real repeatCount and duration states it
 * plainly. Requires no data the catalog does not already have.
 */
export function bookCourseSchema(book: {
  slug: string;
  title: string;
  description?: string;
  series_name?: string;
}): unknown {
  const site = env.siteUrl;
  return {
    '@context': 'https://schema.org',
    '@type': 'Course',
    '@id': `${site}/books/${book.slug}#course`,
    name: `${book.title} — 90-day programme`,
    description:
      book.description ??
      `A structured 90-day programme. Ninety numbered days, each with one truth, one action and a reflection.`,
    url: `${site}/books/${book.slug}`,
    provider: { '@id': `${site}/#organization` },
    inLanguage: 'en',
    isAccessibleForFree: false,
    educationalLevel: 'Beginner to advanced',
    teaches: book.series_name ?? undefined,
    hasCourseInstance: {
      '@type': 'CourseInstance',
      courseMode: 'https://schema.org/SelfPaced',
      courseWorkload: 'PT20M',
      repeatCount: 90,
      repeatFrequency: 'Daily',
    },
  };
}


/**
 * The book page's visible "Straight answers" block, as FAQPage.
 *
 * Deliberately built from the SAME function the component renders, so schema
 * and page can never disagree. Structured data that says something the page
 * does not is the failure mode this avoids.
 */
export function bookAnswersFaq(
  answers: { q: string; a: string }[],
  bookUrl: string,
): unknown | null {
  if (!answers.length) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': `${bookUrl}#straight-answers`,
    mainEntity: answers.map((x) => ({
      '@type': 'Question',
      name: x.q,
      acceptedAnswer: { '@type': 'Answer', text: x.a },
    })),
  };
}

