import { CHRISTMAS_OFFERS, christmasActive, selectChristmasBooks } from '@/lib/christmas';
import { christmasPriceId, deliveryConfigured, getChristmasCatalog } from '@/lib/christmas-catalog';
import { checkoutLineItem, checkoutManifest, stripe } from '@/lib/christmas-stripe';
import { christmasFiles } from '@/lib/christmas-storage';
import { holidayBundleAvailable, holidayBundles } from '@/lib/holiday-bundles';
import { env } from '@/lib/env';

function error(message: string, status: number) {
  return Response.json({ error: message }, { status });
}

export async function POST(request: Request) {
  const origin = request.headers.get('origin');
  if (origin !== new URL(request.url).origin && origin !== new URL(env.siteUrl).origin) {
    return error('Open checkout from the bookstore.', 403);
  }
  const input = await request.json().catch(() => null);
  const bundle = holidayBundles.find((entry) => entry.id === input?.offer);
  const offer = CHRISTMAS_OFFERS.find((entry) => entry.id === input?.offer);
  const series = typeof input?.series === 'string' ? input.series : '';
  const ids: unknown[] = Array.isArray(input?.books) ? input.books : [];
  const requestId = typeof input?.requestId === 'string' && /^[a-f0-9-]{36}$/.test(input.requestId)
    ? input.requestId : null;
  if ((!bundle && !offer) || !requestId || ids.length > 3 || (bundle && (series || ids.length)) ||
      ids.some((id) => typeof id !== 'string' || id.length !== 7)) {
    return error('Choose a valid Christmas bundle.', 400);
  }
  if (bundle ? !holidayBundleAvailable(bundle) : !christmasActive()) {
    return error('This bundle is outside its sales window.', 410);
  }
  if (!deliveryConfigured()) return error('Checkout is temporarily unavailable.', 503);

  try {
    let bookIds: string[];
    let lineItem: Record<string, string> | null;
    let offerId: string;
    if (bundle) {
      const files = await christmasFiles();
      if (bundle.bookIds.some((id) => !files?.has(id + '.epub'))) {
        return error('Downloads for this selection are temporarily unavailable.', 503);
      }
      offerId = bundle.id;
      bookIds = bundle.bookIds;
      lineItem = await checkoutLineItem({ bundle });
    } else if (offer) {
      const priceId = christmasPriceId(offer);
      if (!priceId) return error('Checkout is temporarily unavailable.', 503);
      const catalog = await getChristmasCatalog();
      const books = selectChristmasBooks(offer, catalog.books, series, ids as string[]);
      if (!books.length) return error('Choose an available series or three different ebooks.', 400);
      if ((offer.scope !== 'pick' && !catalog.complete) || books.some((book) => !book.ebookReady)) {
        return error('Downloads for this selection are temporarily unavailable.', 503);
      }
      offerId = offer.id;
      bookIds = books.map((book) => book.id);
      lineItem = await checkoutLineItem({ priceId, cents: offer.cents });
    } else {
      return error('Choose a valid Christmas bundle.', 400);
    }

    if (!lineItem) {
      return error('Checkout is temporarily unavailable.', 503);
    }

    if (bundle ? !holidayBundleAvailable(bundle) : !christmasActive()) {
      return error('This bundle is outside its sales window.', 410);
    }

    const form = new URLSearchParams({
      mode: 'payment',
      'payment_method_types[0]': 'card',
      ...lineItem,
      'line_items[0][quantity]': '1',
      success_url: env.siteUrl + '/christmas/library?session_id={CHECKOUT_SESSION_ID}',
      cancel_url: env.siteUrl + '/bundles#' + offerId,
    });
    checkoutManifest(form, offerId, bookIds);
    const session = await stripe<{ url: string | null }>('/checkout/sessions', {
      form,
      idempotencyKey: 'publishing-christmas/' + requestId,
    });
    const url = session?.url && new URL(session.url);
    if (!url || url.origin !== 'https://checkout.stripe.com') throw new Error('Unexpected Stripe checkout URL');
    return Response.json({ url: url.href });
  } catch {
    return error('Checkout is temporarily unavailable. Please try again.', 503);
  }
}
