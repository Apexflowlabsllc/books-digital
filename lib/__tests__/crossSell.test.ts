import assert from 'node:assert/strict';
import test from 'node:test';

import { CHRISTMAS_OFFERS, christmasPrice } from '../christmas';
import {
  bundleOfferCards,
  contactIntentHref,
  inquiryMailto,
  libraryCheckoutLinks,
  ORDERS_INBOX,
  seriesCheckoutHref,
} from '../bundleOffers';
import { FAMILY_DESTINATIONS, familyDestinations, familyHref } from '../familyLinks';
import { pickCategoryBooks, pickRelatedBooks, type RelatedPick } from '../relatedBooks';
import type { BookSummary } from '../types';

function book(over: Partial<BookSummary> & Pick<BookSummary, 'slug' | 'series_slug' | 'book_number'>): BookSummary {
  return {
    title: over.title ?? over.slug,
    series_name: over.series_name ?? over.series_slug,
    wave: 1,
    cover_r2_key: '',
    formats: [{ format: 'ebook', price_cents: 699, available: true }],
    audio_status: 'queued',
    is_authentic: true,
    ...over,
  };
}

function slugs(picks: RelatedPick[]) {
  return picks.map((pick) => pick.book.slug);
}

test('family links keep the network campaign on the real hosts', () => {
  const destinations = familyDestinations('book');
  const hosts = destinations.flatMap((destination) => destination.links.map((link) => new URL(link.href).host));
  assert.deepEqual(hosts.sort(), [
    'academy.apexflowlabs.com',
    'apexflowaivideogenerator.com',
    'digital.apexflowlabs.com',
    'lukasdeans.com',
    'rainbo.apexflowlabs.com',
    'shield.apexflowlabs.com',
  ]);
  for (const destination of destinations) {
    for (const link of destination.links) {
      const url = new URL(link.href);
      assert.equal(url.searchParams.get('utm_medium'), 'apex_network');
      assert.equal(url.searchParams.get('utm_campaign'), 'family_crosssell');
      assert.equal(url.searchParams.get('utm_source'), 'books');
      assert.equal(url.searchParams.get('utm_content'), 'book');
    }
  }
  assert.equal(FAMILY_DESTINATIONS.some((destination) => destination.id === 'lukas-deans'), true);
  const lukas = familyHref('https://lukasdeans.com', 'home');
  assert.equal(new URL(lukas).searchParams.get('utm_medium'), 'apex_network');
});

test('related books lead with the next number and stay inside 3–4 titles', () => {
  const catalog = [
    book({ slug: 'd1', series_slug: 'discipline-blueprint', book_number: 1, is_authentic: false, formats: [] }),
    book({ slug: 'd2', series_slug: 'discipline-blueprint', book_number: 2 }),
    book({ slug: 'd3', series_slug: 'discipline-blueprint', book_number: 3 }),
    book({ slug: 'd4', series_slug: 'discipline-blueprint', book_number: 4, is_authentic: false, formats: [] }),
    book({ slug: 'u1', series_slug: 'unstoppable-blueprint', book_number: 1 }),
    book({ slug: 'm1', series_slug: 'mind-reset-blueprint', book_number: 1, primary_keyword: 'focus' }),
    book({ slug: 'm9', series_slug: 'mind-reset-blueprint', book_number: 9, primary_keyword: 'focus' }),
  ];
  const picks = pickRelatedBooks(catalog[1]!, catalog);
  assert.ok(picks.length >= 3 && picks.length <= 4);
  assert.equal(picks.some((pick) => pick.book.slug === 'd2'), false);
  assert.equal(picks[0]?.reason, 'next-in-series');
  assert.equal(picks[0]?.book.slug, 'd3');
  assert.equal(slugs(picks).includes('u1') || slugs(picks).includes('m1'), true);
});

test('category picks leave the shelf the page is already on', () => {
  const catalog = [
    book({ slug: 'd1', series_slug: 'discipline-blueprint', book_number: 1 }),
    book({ slug: 'd2', series_slug: 'discipline-blueprint', book_number: 2 }),
    book({ slug: 'u1', series_slug: 'unstoppable-blueprint', book_number: 1 }),
    book({ slug: 'u2', series_slug: 'unstoppable-blueprint', book_number: 2 }),
    book({ slug: 'm1', series_slug: 'mind-reset-blueprint', book_number: 1 }),
    book({ slug: 'm2', series_slug: 'mind-reset-blueprint', book_number: 2 }),
  ];
  const picks = pickCategoryBooks(catalog, ['discipline-blueprint']);
  assert.equal(picks.length, 4);
  assert.equal(picks.every((pick) => pick.book.series_slug !== 'discipline-blueprint'), true);
  assert.deepEqual(slugs(picks).sort(), ['m1', 'm2', 'u1', 'u2']);
});

test('series checkout uses the live offer price and the quote path has none', () => {
  const ebook = CHRISTMAS_OFFERS.find((offer) => offer.id === 'series-ebook');
  const audio = CHRISTMAS_OFFERS.find((offer) => offer.id === 'series-audio');
  assert.ok(ebook && audio);

  const live = bundleOfferCards(true, {
    seriesSlug: 'discipline-blueprint',
    seriesName: 'Discipline',
    bookTitle: 'Day One',
  });
  assert.equal(live.find((card) => card.id === 'series-ebook')?.price, christmasPrice(ebook.cents));
  assert.equal(live.find((card) => card.id === 'series-audio')?.price, christmasPrice(audio.cents));
  assert.equal(
    live.find((card) => card.id === 'series-ebook')?.href,
    '/bundles?series=discipline-blueprint#series-ebook',
  );
  assert.equal(live.find((card) => card.id === 'academy')?.price, null);
  assert.match(live.find((card) => card.id === 'academy')?.href ?? '', /intent=academy-bundle/);
  assert.equal(libraryCheckoutLinks(true).length, 2);

  const quoted = bundleOfferCards(false, { seriesName: 'Discipline', bookTitle: 'Day One' });
  assert.equal(quoted.find((card) => card.id === 'series-ebook')?.price, null);
  assert.equal(quoted.find((card) => card.id === 'academy')?.price, null);
  assert.equal(libraryCheckoutLinks(false).length, 0);
  assert.match(quoted.find((card) => card.id === 'series-ebook')?.href ?? '', /^\/contact\?intent=series-bundle/);

  const mailto = inquiryMailto('academy-bundle', { seriesName: 'Discipline\n<script>', bookTitle: 'Day One' });
  assert.match(mailto, new RegExp(`^mailto:${ORDERS_INBOX}`));
  assert.equal(mailto.includes('<script>'), false);
  assert.match(contactIntentHref('series-bundle', { seriesName: 'Discipline' }), /series=Discipline/);
  assert.equal(seriesCheckoutHref('series-audio', 'not a slug'), '/bundles#series-audio');
});
