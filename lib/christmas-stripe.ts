import { createHmac, timingSafeEqual } from 'node:crypto';
import { env } from './env';
import { CHRISTMAS_OFFERS } from './christmas';
import { holidayBundles, type HolidayBundle } from './holiday-bundles';

const CAMPAIGN = 'publishing-christmas-2026';
const BOOK_ID = /^s(?:0[1-9]|1[0-2])_b(?:0[1-9]|[1-4][0-9]|5[0-3])$/;

type StripeSession = {
  id: string;
  url: string | null;
  status: string;
  payment_status: string;
  currency: string;
  amount_subtotal: number;
  metadata: Record<string, string> | null;
  customer_details?: { email?: string };
  payment_intent?: { latest_charge?: { refunded?: boolean; disputed?: boolean } };
};

export async function stripe<T>(
  path: string,
  options: { form?: URLSearchParams; idempotencyKey?: string } = {},
): Promise<T | null> {
  const key = process.env.XMAS_STRIPE_SECRET_KEY;
  if (!key) throw new Error('Stripe is unavailable');
  const response = await fetch('https://api.stripe.com/v1' + path, {
    method: options.form ? 'POST' : 'GET',
    headers: {
      Authorization: 'Bearer ' + key,
      ...(options.form ? { 'Content-Type': 'application/x-www-form-urlencoded' } : {}),
      ...(options.idempotencyKey ? { 'Idempotency-Key': options.idempotencyKey } : {}),
    },
    body: options.form,
    cache: 'no-store',
    signal: AbortSignal.timeout(12_000),
  });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error('Stripe request failed');
  return response.json() as Promise<T>;
}

export function checkoutManifest(form: URLSearchParams, offerId: string, bookIds: string[]) {
  form.set('metadata[campaign]', CAMPAIGN);
  form.set('metadata[offer]', offerId);
  form.set('payment_intent_data[metadata][campaign]', CAMPAIGN);
  form.set('payment_intent_data[metadata][offer]', offerId);
  // Each Stripe metadata value is capped at 500 characters.
  for (let i = 0; i < bookIds.length; i += 50) {
    form.set(`metadata[books_${i / 50}]`, bookIds.slice(i, i + 50).join(','));
  }
}

export async function checkoutLineItem(input: { priceId: string; cents: number } | { bundle: HolidayBundle }): Promise<Record<string, string> | null> {
  if ('bundle' in input) {
    const { bundle } = input;
    return {
      'line_items[0][price_data][currency]': 'usd',
      'line_items[0][price_data][unit_amount]': String(bundle.priceCents),
      'line_items[0][price_data][product_data][name]': bundle.name,
      'line_items[0][price_data][product_data][metadata][bundle_id]': bundle.id,
    };
  }
  const price = await stripe<{ active: boolean; currency: string; type: string; unit_amount: number; product: { active: boolean } }>(
    '/prices/' + input.priceId + '?expand[]=product',
  );
  return price?.active && price.product?.active && price.currency === 'usd' &&
    price.type === 'one_time' && price.unit_amount === input.cents
    ? { 'line_items[0][price]': input.priceId }
    : null;
}

export function isChristmasSession(metadata: Record<string, string> | null | undefined) {
  return metadata?.campaign === CAMPAIGN;
}

export async function paidChristmasOrder(id: string) {
  if (!/^cs_(?:test|live)_[A-Za-z0-9]+$/.test(id)) return null;
  const session = await stripe<StripeSession>(`/checkout/sessions/${id}?expand[]=payment_intent.latest_charge`);
  if (!session || !isChristmasSession(session.metadata) || !session.metadata ||
      session.status !== 'complete' || session.payment_status !== 'paid' || session.currency !== 'usd') return null;

  const charge = session.payment_intent?.latest_charge;
  if (!charge || charge.refunded || charge.disputed) return null;

  const legacy = CHRISTMAS_OFFERS.find((entry) => entry.id === session.metadata?.offer);
  const bundle = holidayBundles.find((entry) => entry.id === session.metadata?.offer);
  const offer = legacy ?? (bundle && {
    id: bundle.id, name: bundle.name, edition: 'EPUB ebooks', cents: bundle.priceCents,
    scope: 'fixed', audio: false,
  });
  if (!offer || session.amount_subtotal !== offer.cents) return null;
  const books = Object.entries(session.metadata)
    .filter(([key]) => /^books_\d+$/.test(key))
    .sort(([a], [b]) => a.localeCompare(b, 'en', { numeric: true }))
    .flatMap(([, value]) => value.split(','));
  if (!books.length || books.length > 636 || books.some((book) => !BOOK_ID.test(book)) ||
      new Set(books).size !== books.length || (offer.scope === 'pick' && books.length !== 3)) return null;
  // The signed checkout manifest preserves the original purchase even if a later
  // catalog release changes which files are offered in a bundle.

  return { offer, books, email: session.customer_details?.email };
}

export function validStripeSignature(body: string, header: string) {
  const key = process.env.XMAS_STRIPE_WEBHOOK_SECRET;
  if (!key) return false;
  const parts = header.split(',');
  const timestamp = parts.find((part) => part.startsWith('t='))?.slice(2);
  if (!timestamp || !/^\d+$/.test(timestamp) || Math.abs(Date.now() / 1000 - Number(timestamp)) > 300) return false;
  const expected = createHmac('sha256', key).update(timestamp + '.' + body).digest();
  return parts.some((part) =>
    /^v1=[a-f0-9]{64}$/i.test(part) && timingSafeEqual(expected, Buffer.from(part.slice(3), 'hex')),
  );
}

export async function sendChristmasLibrary(sessionId: string, to: string) {
  const key = process.env.XMAS_RESEND_API_KEY;
  const from = process.env.XMAS_ORDER_FROM_EMAIL;
  if (!key || !from) throw new Error('Christmas email is unavailable');
  const link = `${env.siteUrl}/christmas/library?session_id=${encodeURIComponent(sessionId)}`;
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: 'Bearer ' + key,
      'Content-Type': 'application/json',
      'Idempotency-Key': 'publishing-christmas/' + sessionId,
    },
    body: JSON.stringify({
      from,
      to: [to],
      reply_to: 'support@apexflowlabs.com',
    subject: 'Your Apex Flow Publishing House bundle',
    text: `Open your library to download the books and printables:\n${link}\n\nIf this order is a gift, share this private link with the recipient when you are ready. For order help, reply to this email.`,
    }),
    signal: AbortSignal.timeout(12_000),
  });
  if (!response.ok) throw new Error('Christmas email delivery failed');
}
