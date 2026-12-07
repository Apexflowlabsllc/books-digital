import assert from 'node:assert/strict';
import { createHmac, randomUUID } from 'node:crypto';
import { test } from 'node:test';
import { POST as checkout } from '../../app/api/christmas/checkout/route';
import { POST as webhook } from '../../app/api/christmas/webhook/route';
import { GET as download } from '../../app/api/christmas/download/route';
import { CHRISTMAS_OFFERS } from '../christmas';
import { holidayBookTitles, holidayBundles } from '../holiday-bundles';

test('all holiday offers reach the paid order, notification and authorized downloads in local fixtures', async (t) => {
  const homepage = 'https://books.apexflowlabs.com';
  const testSecret = 'local-fixture-webhook';
  const initialEnv = { ...process.env };
  t.after(() => {
    for (const key of Object.keys(process.env)) {
      if (!(key in initialEnv)) delete process.env[key];
    }
    Object.assign(process.env, initialEnv);
  });
  Object.assign(process.env, {
    XMAS_STRIPE_SECRET_KEY: 'local-fixture-stripe',
    XMAS_STRIPE_WEBHOOK_SECRET: testSecret,
    XMAS_RESEND_API_KEY: 'local-fixture-resend',
    XMAS_ORDER_FROM_EMAIL: 'orders@example.test',
    XMAS_STORAGE_SUPABASE_URL: 'https://storage.example.test',
    XMAS_STORAGE_SUPABASE_SECRET_KEY: 'local-fixture-storage',
  });
  const giftTime = Date.parse('2026-12-07T12:00:00-08:00');
  const january = Date.parse('2027-01-08T12:00:00-08:00');
  let now = giftTime;
  t.mock.method(Date, 'now', () => now);
  const bookIds = Object.keys(holidayBookTitles);
  const series = ['discipline', 'comeback', 'mind-reset', 'success', 'elite', 'unstoppable',
    'nervous-system', 'connection', 'power', 'purpose', 'warrior', 'legend']
    .map((name, i) => ({ number: i + 1, slug: name + '-blueprint', name }));
  const books = bookIds.map((id) => ({
    book_id: id, title: holidayBookTitles[id], slug: id, book_number: Number(id.slice(5)),
    series_slug: series[Number(id.slice(1, 3)) - 1].slug, is_authentic: true,
    formats: [{ format: 'ebook', available: true }],
  }));
  const files = bookIds.flatMap((id) => ['.epub', '.pdf', '.mp3'].map((ext) => ({ id, name: id + ext })));
  const prices = new Map(CHRISTMAS_OFFERS.map((offer, i) => {
    const priceId = 'price_Fixture' + i;
    process.env[offer.priceEnv] = priceId;
    return [priceId, offer.cents];
  }));
  let inactiveProduct = false;
  let missingEpub = false;
  let refunded = false;
  let notified = 0;
  let lastForm: URLSearchParams | undefined;
  const orders = new Map<string, { id: string; amount_subtotal: number; metadata: Record<string, string> }>();
  t.mock.method(globalThis, 'fetch', async (input: URL | string | Request, init?: RequestInit) => {
    const url = new URL(input instanceof Request ? input.url : input);
    const pathname = url.pathname;
    if (pathname === '/api/v1/books/catalog') return Response.json({ total: books.length, books });
    if (pathname === '/api/v1/series') return Response.json({ series });
    if (pathname.includes('/storage/v1/object/list/')) {
      const body = JSON.parse(String(init?.body));
      const available = missingEpub ? files.filter((file) => file.name !== 's01_b01.epub') : files;
      return Response.json(available.slice(body.offset, body.offset + body.limit));
    }
    if (pathname.includes('/storage/v1/object/sign/')) {
      return Response.json({ signedURL: '/object/sign/publishing-christmas-2026/' + pathname.split('/').at(-1) + '?token=fixture' });
    }
    if (pathname.startsWith('/v1/prices/')) {
      return Response.json({
        active: true, currency: 'usd', type: 'one_time', product: { active: !inactiveProduct },
        unit_amount: prices.get(pathname.split('/').at(-1)!),
      });
    }
    if (pathname === '/v1/checkout/sessions') {
      lastForm = new URLSearchParams(init?.body as URLSearchParams);
      const amount = prices.get(lastForm.get('line_items[0][price]') ?? '') ??
        Number(lastForm.get('line_items[0][price_data][unit_amount]'));
      const metadata = Object.fromEntries([...lastForm].flatMap(([key, value]) => {
        const match = /^metadata\[([^\]]+)\]$/.exec(key);
        return match ? [[match[1], value]] : [];
      }));
      const id = 'cs_test_Fixture' + (orders.size + 1);
      orders.set(id, { id, amount_subtotal: amount, metadata });
      return Response.json({ url: 'https://checkout.stripe.com/' + id });
    }
    if (pathname.startsWith('/v1/checkout/sessions/')) {
      const order = orders.get(pathname.split('/').at(-1)!);
      return order ? Response.json({ ...order, status: 'complete', payment_status: 'paid', currency: 'usd',
        customer_details: { email: 'internal@example.test' }, payment_intent: { latest_charge: { refunded } } })
        : new Response(null, { status: 404 });
    }
    if (url.hostname === 'api.resend.com' && pathname === '/emails') {
      const headers = new Headers(init?.headers);
      const email = JSON.parse(String(init?.body));
      assert.match(headers.get('Idempotency-Key')!, /^publishing-christmas\/cs_test_Fixture/);
      assert.match(email.text, /session_id=cs_test_Fixture/);
      assert.deepEqual(email.to, ['internal@example.test']);
      notified++;
      return Response.json({ id: 'fixture' });
    }
    throw Error('Unexpected provider request ' + pathname);
  });

  const start = (offer: string, extra = {}, origin = homepage) => checkout(new Request(homepage + '/api/christmas/checkout', {
    method: 'POST', headers: { origin }, body: JSON.stringify({ offer, requestId: randomUUID(), ...extra }),
  }));
  const file = (session: string, name: string) => download(new Request(
    homepage + '/api/christmas/download?' + new URLSearchParams({ session_id: session, file: name }),
  ));
  async function complete(response: Response, cents: number, expected: string[]) {
    assert.equal(response.status, 200, await response.clone().text());
    const { url } = await response.json();
    const id = new URL(url).pathname.slice(1);
    const order = orders.get(id)!;
    assert.equal(order.amount_subtotal, cents);
    const chunks = Object.entries(order.metadata).filter(([key]) => key.startsWith('books_'));
    assert.ok(chunks.every(([, value]) => value.length <= 500));
    const entitlement = chunks.flatMap(([, value]) => value.split(','));
    assert.deepEqual(entitlement, expected);
    const body = JSON.stringify({ type: 'checkout.session.completed', data: { object: order } });
    const timestamp = Math.floor(now / 1000);
    const signature = createHmac('sha256', testSecret).update(timestamp + '.' + body).digest('hex');
    const receipt = await webhook(new Request(homepage + '/api/christmas/webhook', {
      method: 'POST', headers: { 'stripe-signature': `t=${timestamp},v1=${signature}` }, body,
    }));
    assert.equal(receipt.status, 204);
    const entitled = await file(id, expected[0] + '.epub');
    assert.equal(entitled.status, 302, await entitled.clone().text());
    assert.match(entitled.headers.get('location')!, /token=fixture/);
    const outsider = bookIds.find((book) => !expected.includes(book));
    if (outsider) assert.equal((await file(id, outsider + '.epub')).status, 404);
    return id;
  }

  for (const legacy of CHRISTMAS_OFFERS) {
    const expected = legacy.scope === 'series' ? bookIds.slice(0, 53)
      : legacy.scope === 'pick' ? bookIds.slice(0, 3) : bookIds;
    await complete(await start(legacy.id, legacy.scope === 'series' ? { series: 'discipline-blueprint' }
      : legacy.scope === 'pick' ? { books: expected } : {}), legacy.cents, expected);
    assert.ok(lastForm?.get('line_items[0][price]'));
  }
  await complete(await start('series-ebook', { series: 'comeback-blueprint' }), 4900, bookIds.slice(53, 106));
  for (const bundle of holidayBundles) {
    now = bundle.category === 'new-year' ? january : giftTime;
    const id = await complete(await start(bundle.id), bundle.priceCents, bundle.bookIds);
    assert.equal(lastForm?.get('line_items[0][price_data][product_data][name]'), bundle.name);
    assert.equal((await file(id, bundle.bookIds[0] + '.pdf')).status, 404);
    if (bundle.giftCard) {
      const gift = await file(id, bundle.id + '-gift-card.pdf');
      assert.equal(gift.status, 200);
      assert.match(await gift.text(), /^%PDF-/);
    }
  }
  assert.equal(notified, 74);
  now = giftTime;
  assert.equal((await start('new-year-habits')).status, 410);
  assert.equal((await start('discipline-box-set', {}, 'https://outside.example.test')).status, 403);
  assert.equal((await file('cs_test_Unopened1', 's01_b01.epub')).status, 404);
  inactiveProduct = true;
  assert.equal((await start('series-ebook', { series: 'discipline-blueprint' })).status, 503);
  missingEpub = true;
  assert.equal((await start('discipline-box-set')).status, 503);
  refunded = true;
  assert.equal((await file('cs_test_Fixture1', 's01_b01.epub')).status, 404);
  const invalid = await webhook(new Request(homepage + '/api/christmas/webhook', { method: 'POST', body: '{}' }));
  assert.equal(invalid.status, 400);
  delete process.env.XMAS_STORAGE_SUPABASE_SECRET_KEY;
  assert.equal((await start('discipline-box-set')).status, 503);
  now = january;
  assert.equal((await start('stocking-stuffer-three-pack')).status, 410);
  assert.equal((await start('stocking-stuffer')).status, 410);
});
