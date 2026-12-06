// Pacific time is the store's campaign clock.
export const CHRISTMAS_DAY = Date.parse('2026-12-25T00:00:00-08:00');
export const CHRISTMAS_END = Date.parse('2026-12-27T00:00:00-08:00');
export const CHRISTMAS_START = Date.parse('2026-12-06T00:00:00-08:00');
export const CHRISTMAS_PATH = '/christmas';

export function christmasActive(now = Date.now()) {
  return now >= CHRISTMAS_START && now < CHRISTMAS_END;
}

export const CHRISTMAS_OFFERS = [
  {
    id: 'series-ebook', name: 'Single Series', edition: 'Ebooks', cents: 4900, scope: 'series', audio: false,
    description: 'Choose one series and give every released ebook on that shelf.',
    priceEnv: 'XMAS_STRIPE_PRICE_SERIES_EBOOK',
  },
  {
    id: 'series-audio', name: 'Single Series', edition: 'Ebooks + audio', cents: 7900, scope: 'series', audio: true,
    description: 'Choose one series and get its released ebooks plus the audiobooks that are ready.',
    priceEnv: 'XMAS_STRIPE_PRICE_SERIES_AUDIO',
  },
  {
    id: 'the-twelve', name: 'The Twelve', edition: 'Ebooks', cents: 19900, scope: 'library', audio: false,
    description: 'Give the released ebooks across the full 12-series catalog.',
    priceEnv: 'XMAS_STRIPE_PRICE_THE_TWELVE',
  },
  {
    id: 'full-arsenal', name: 'The Full Arsenal', edition: 'Ebooks + audio', cents: 29900, scope: 'library', audio: true,
    description: 'Give the released ebooks across the full 12-series catalog plus the audiobooks that are ready.',
    priceEnv: 'XMAS_STRIPE_PRICE_FULL_ARSENAL',
  },
  {
    id: 'stocking-stuffer', name: 'Stocking Stuffer', edition: '3 ebooks', cents: 1499, scope: 'pick', audio: false,
    description: 'Pick any three eligible ebooks to make a bundle of your own.',
    priceEnv: 'XMAS_STRIPE_PRICE_STOCKING_STUFFER',
  },
] as const;

export type ChristmasOffer = (typeof CHRISTMAS_OFFERS)[number];
export type ChristmasBook = {
  id: string;
  slug: string;
  title: string;
  number: number;
  series: string;
  ebookReady: boolean;
  audioReady: boolean;
};

export const CHRISTMAS_BONUSES = [
  { name: 'Printable Christmas gift card', filename: 'christmas-gift-card.pdf' },
  { name: '90-Day Discipline Tracker', filename: '90-day-discipline-tracker.pdf' },
] as const;

export const CHRISTMAS_FAQ = [
  {
    q: 'When do the digital files arrive?',
    a: 'Your library opens as soon as payment clears, and we email you the download link. Ebooks are available as EPUB and PDF. Ready audiobooks are MP3s.',
  },
  {
    q: 'How do I give a bundle as a gift?',
    a: 'Use your own email at checkout. Print the gift card from your Christmas library and give it to the recipient. When you are ready to give them the books, forward the download email.',
  },
  {
    q: 'Which audiobooks are included?',
    a: 'The audio bundles show which audiobooks are ready for each selection. Titles marked “audio coming Jan 2027” will appear in the same library as their recordings are released.',
  },
  {
    q: 'Who do I contact about a refund?',
    a: 'Email support@apexflowlabs.com with your order details for refund questions or help with your downloads.',
  },
] as const;

export function christmasPrice(cents: number) {
  return '$' + (cents % 100 ? (cents / 100).toFixed(2) : cents / 100);
}

export function selectChristmasBooks(
  offer: ChristmasOffer,
  books: ChristmasBook[],
  series: string,
  picks: string[],
): ChristmasBook[] {
  if (offer.scope === 'library') return books;
  if (offer.scope === 'series') return books.filter((book) => book.series === series);
  if (picks.length !== 3 || new Set(picks).size !== 3) return [];
  const selected = books.filter((book) => picks.includes(book.id));
  return selected.length === 3 ? selected : [];
}
