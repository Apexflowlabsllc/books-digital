import { cache } from 'react';
import { getCatalog, getSeriesList } from './api';
import { CHRISTMAS_OFFERS, type ChristmasBook, type ChristmasOffer } from './christmas';
import { christmasFiles } from './christmas-storage';
import { seriesNumberFromBook } from './series-status';

export function christmasPriceId(offer: ChristmasOffer) {
  const id = process.env[offer.priceEnv];
  return id && /^price_[A-Za-z0-9]+$/.test(id) ? id : undefined;
}

export function checkoutConfigured(offer: ChristmasOffer) {
  return Boolean(christmasPriceId(offer) && deliveryConfigured());
}

export function deliveryConfigured() {
  return Boolean(
    process.env.XMAS_STRIPE_SECRET_KEY && process.env.XMAS_STRIPE_WEBHOOK_SECRET &&
    process.env.XMAS_RESEND_API_KEY && process.env.XMAS_ORDER_FROM_EMAIL &&
    process.env.XMAS_STORAGE_SUPABASE_URL && process.env.XMAS_STORAGE_SUPABASE_SECRET_KEY);
}

export const getChristmasCatalog = cache(async () => {
  const [catalog, seriesData, files] = await Promise.all([
    getCatalog(),
    getSeriesList(),
    christmasFiles().catch(() => null),
  ]);

  const series = (seriesData?.series ?? []).map(({ slug, name }) => ({ slug, name }));
  const books: ChristmasBook[] = (catalog?.books ?? []).flatMap((book) => {
    const seriesNumber = seriesNumberFromBook(book);
    if (!seriesNumber || !Number.isInteger(book.book_number) || book.book_number < 1 || book.book_number > 53 ||
        book.is_authentic === false || !book.formats?.some((format) => format.format === 'ebook' && format.available)) return [];
    const id = `s${String(seriesNumber).padStart(2, '0')}_b${String(book.book_number).padStart(2, '0')}`;
    return [{
      id,
      slug: book.slug,
      title: book.title,
      number: book.book_number,
      series: book.series_slug,
      ebookReady: Boolean(files?.has(id + '.epub') && files.has(id + '.pdf')),
      audioReady: book.audio_status === 'live' && Boolean(files?.has(id + '.mp3')),
    }];
  });

  return {
    books,
    series,
    complete: Boolean(catalog && catalog.books.length >= catalog.total && series.length === 12),
    configured: CHRISTMAS_OFFERS.filter(checkoutConfigured).map((offer) => offer.id),
  };
});
