import { CHRISTMAS_OFFERS, christmasPrice } from './christmas';

// Series collections checkout through the live Christmas offers while
// that campaign is open (real cents in lib/christmas.ts). Outside that
// window the same offers become a quote to orders@ — the inbox the
// contact page already uses for collections. The Academy pairing has
// no combined price anywhere in this repo, so it is always a quote.

export const ORDERS_INBOX = 'orders@apexflowlabs.com';

export type BundleOfferId = 'series-ebook' | 'series-audio' | 'academy';

export interface BundleOfferCard {
  id: BundleOfferId;
  title: string;
  body: string;
  /** Null unless this is a live checkout price already defined in the repo. */
  price: string | null;
  href: string;
  cta: string;
}

export interface BundleContext {
  seriesSlug?: string;
  seriesName?: string;
  bookTitle?: string;
}

function clean(value: string | undefined): string {
  return (value ?? '').replace(/[\r\n<>]/g, ' ').replace(/\s+/g, ' ').slice(0, 120).trim();
}

function seriesSlugParam(slug: string | undefined): string {
  const value = clean(slug);
  return /^[a-z0-9-]+$/.test(value) ? value : '';
}

export function contactIntentHref(
  intent: 'series-bundle' | 'academy-bundle',
  context: BundleContext = {},
): string {
  const params = new URLSearchParams();
  params.set('intent', intent);
  const series = clean(context.seriesName);
  const book = clean(context.bookTitle);
  if (series) params.set('series', series);
  if (book) params.set('book', book);
  return `/contact?${params.toString()}`;
}

export function seriesCheckoutHref(offerId: 'series-ebook' | 'series-audio', seriesSlug?: string): string {
  const slug = seriesSlugParam(seriesSlug);
  const params = new URLSearchParams();
  if (slug) params.set('series', slug);
  const query = params.toString();
  return `/bundles${query ? `?${query}` : ''}#${offerId}`;
}

export function inquiryMailto(
  intent: 'series-bundle' | 'academy-bundle',
  context: BundleContext = {},
): string {
  const series = clean(context.seriesName);
  const book = clean(context.bookTitle);
  const subject =
    intent === 'academy-bundle'
      ? 'Books + Apex Flow Academy learning bundle'
      : `Series bundle quote${series ? `: ${series}` : ''}`;
  const lines = [
    'Please quote this collection.',
    series ? `Series or topic: ${series}` : '',
    book ? `Book I was reading: ${book}` : '',
  ].filter(Boolean);
  return `mailto:${ORDERS_INBOX}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\n'))}`;
}

export function libraryCheckoutLinks(active: boolean): { id: string; label: string; href: string; price: string }[] {
  if (!active) return [];
  return (['the-twelve', 'full-arsenal'] as const).flatMap((id) => {
    const offer = CHRISTMAS_OFFERS.find((entry) => entry.id === id);
    if (!offer) return [];
    return [{
      id,
      label: `${offer.name} · ${offer.edition}`,
      href: `/bundles#${id}`,
      price: christmasPrice(offer.cents),
    }];
  });
}

export function bundleOfferCards(active: boolean, context: BundleContext = {}): BundleOfferCard[] {
  const seriesLabel = clean(context.seriesName) || 'this series';
  const ebook = CHRISTMAS_OFFERS.find((offer) => offer.id === 'series-ebook');
  const audio = CHRISTMAS_OFFERS.find((offer) => offer.id === 'series-audio');
  const cards: BundleOfferCard[] = [];

  if (active && ebook && audio) {
    cards.push(
      {
        id: 'series-ebook',
        title: `Complete series · ${seriesLabel}`,
        body: ebook.description,
        price: christmasPrice(ebook.cents),
        href: seriesCheckoutHref('series-ebook', context.seriesSlug),
        cta: 'Continue to series checkout',
      },
      {
        id: 'series-audio',
        title: `Complete series with audio · ${seriesLabel}`,
        body: audio.description,
        price: christmasPrice(audio.cents),
        href: seriesCheckoutHref('series-audio', context.seriesSlug),
        cta: 'Continue to series checkout',
      },
    );
  } else {
    cards.push({
      id: 'series-ebook',
      title: 'Complete topic / series bundle',
      body: `Ask the orders inbox for a quote on the released books in ${seriesLabel}. A collection price is shown here only while that checkout is live.`,
      price: null,
      href: contactIntentHref('series-bundle', context),
      cta: 'Request a series quote',
    });
  }

  cards.push({
    id: 'academy',
    title: 'Books + Apex Flow Academy learning bundle',
    body: 'Pair these books with Academy’s structured courses and action guides. There is no combined price on this site. The request goes to the same orders inbox as other collections.',
    price: null,
    href: contactIntentHref('academy-bundle', context),
    cta: 'Request a learning-bundle quote',
  });

  return cards;
}
