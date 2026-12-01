import type { BookSummary, SeriesSummary } from './types';
import { imageProxy } from './utils';

export function seriesShelves(series: SeriesSummary[], books: BookSummary[]) {
  return series.map((entry) => {
    const titles = books.filter((book) => book.series_slug === entry.slug);
    return {
      slug: entry.slug,
      name: entry.name,
      color_hex: entry.color_hex,
      short_desc: entry.short_desc,
      books_available: entry.books_available,
      planned: titles.length ? Math.max(entry.book_count, titles.length) : null,
      books: titles.slice(0, 8).map((book) => ({
        slug: book.slug,
        title: book.title,
        cover: imageProxy(book.cover_r2_key),
      })),
    };
  });
}
