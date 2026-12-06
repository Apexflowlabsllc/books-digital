import { isChristmasSession, paidChristmasOrder, sendChristmasLibrary, validStripeSignature } from '@/lib/christmas-stripe';

export async function POST(request: Request) {
  const body = await request.text();
  if (!validStripeSignature(body, request.headers.get('stripe-signature') ?? '')) {
    return new Response('Invalid signature', { status: 400 });
  }

  try {
    const event = JSON.parse(body);
    if (event.type !== 'checkout.session.completed') return new Response(null, { status: 204 });
    const session = event.data?.object;
    if (!isChristmasSession(session?.metadata)) return new Response(null, { status: 204 });
    const order = await paidChristmasOrder(session.id);
    if (!order) return new Response(null, { status: 204 });
    if (!order.email) throw new Error('Missing order email');
    await sendChristmasLibrary(session.id, order.email);
    return new Response(null, { status: 204 });
  } catch {
    return new Response('Christmas order delivery needs a retry', { status: 502 });
  }
}
