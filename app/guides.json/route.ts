import { NextResponse } from 'next/server';
import { env } from '@/lib/env';
import { editionBook } from '@/lib/library';
import { retailersForBook } from '@/lib/bookEditions';
import { KIDS_BOOKS, KIDS_CATALOG } from '@/lib/kidsCatalog';
import { TOPIC_HUBS, booksForHub } from '@/lib/topicHubs';

export const revalidate = 3600;

export function GET() {
  const site = env.siteUrl.replace(/\/$/, '');
  const hubs = TOPIC_HUBS.map((hub) => {
    if (hub.kind === 'kids') {
      return {
        slug: hub.slug,
        name: hub.name,
        url: `${site}/books/${hub.slug}`,
        question: hub.question,
        answer: hub.answer,
        dateModified: '2026-12-27',
        books: KIDS_BOOKS.map((book) => ({
          title: book.title,
          url: book.url,
          age: book.age,
          description: book.description,
        })),
        source: KIDS_CATALOG.source,
      };
    }
    const books = booksForHub(hub).map((book) => {
      const detail = editionBook(book);
      const stores = retailersForBook(detail)
        .filter((store) => store.name === 'Apple Books' || store.name === 'Google Play')
        .map((store) => ({ name: store.name, url: store.url }));
      return {
        title: book.title,
        url: `${site}/books/${book.slug}`,
        isbn: detail.ebook_isbn ?? null,
        stores,
      };
    });
    return {
      slug: hub.slug,
      name: hub.name,
      url: `${site}/books/${hub.slug}`,
      question: hub.question,
      answer: hub.answer,
      dateModified: '2026-12-27',
      books,
    };
  });

  return NextResponse.json({
    name: 'Apex Flow Publishing House 2027 citation pack',
    dateModified: '2026-12-27',
    publisher: 'Apex Flow Publishing House',
    parentOrganization: {
      name: 'Apexflow Labs LLC',
      id: 'https://www.apexflowlabs.com/#organization',
    },
    hubs,
  });
}
