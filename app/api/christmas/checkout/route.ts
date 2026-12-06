import { CHRISTMAS_OFFERS, christmasActive, selectChristmasBooks } from '@/lib/christmas';
import { christmasPriceId, getChristmasCatalog } from '@/lib/christmas-catalog';
import { checkoutManifest, stripe } from '@/lib/christmas-stripe';
import { env } from '@/lib/env';

function error(message: string, status: number) {
  return Response.json({ error: message }, { status });
}

export async function POST(request: Request) {
  const origin = request.headers.get('origin');
  if (origin !== new URL(request.url).origin && origin !== new URL(env.siteUrl).origin) {
    return error('Open checkout from the bookstore.', 403);
  }
  if (!christmasActive()) {
    return error('Christmas checkout has closed.', 410);
  }

  const input = await request.json().catch(() => null);
  const offer = CHRISTMAS_OFFERS.find((entry) => entry.id === input?.offer);
  const series = typeof input?.series === 'string' ? input.series : '';
  const ids: unknown[] = Array.isArray(input?.books) ? input.books : [];
  const requestId = typeof input?.requestId === 'string' && /^[a-f0-9-]{36}$/.test(input.requestId)
    ? input.requestId : null;
  if (!offer || !requestId || ids.length > 3 || ids.some((id) => typeof id !== 'string' || id.length !== 7)) {
    return error('Choose a valid Christmas bundle.', 400);
  }

  try {
    const catalog = await getChristmasCatalog();
    const books = selectChristmasBooks(offer, catalog.books, series, ids as string[]);
    const priceId = christmasPriceId(offer);
    if (!priceId || !catalog.configured.includes(offer.id)) {
      return error('Checkout is temporarily unavailable.', 503);
    }
    if (!books.length) return error('Choose an available series or three different ebooks.', 400);
    if ((offer.scope !== 'pick' && !catalog.complete) || books.some((book) => !book.ebookReady)) {
      return error('Downloads for this selection are temporarily unavailable.', 503);
    }

    const price = await stripe<{ active: boolean; currency: string; type: string; unit_amount: number }>('/prices/' + priceId);
    if (!price?.active || price.currency !== 'usd' || price.type !== 'one_time' || price.unit_amount !== offer.cents) {
      return error('Checkout is temporarily unavailable.', 503);
    }

    if (!christmasActive()) return error('Christmas checkout has closed.', 410);

    const form = new URLSearchParams({
      mode: 'payment',
      'payment_method_types[0]': 'card',
      'line_items[0][price]': priceId,
      'line_items[0][quantity]': '1',
      success_url: env.siteUrl + '/christmas/library?session_id={CHECKOUT_SESSION_ID}',
      cancel_url: env.siteUrl + '/christmas#' + offer.id,
    });
    checkoutManifest(form, offer.id, books.map((book) => book.id));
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
