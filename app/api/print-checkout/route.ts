import { NextResponse } from 'next/server';
import { env } from '@/lib/env';

// Forwards a print order to the Apex Flow checkout (Stripe + Lulu print and ship).
export async function POST(req: Request) {
  const { bookId, format } = await req.json().catch(() => ({}));
  if (typeof bookId !== 'string' || !/^s\d{2}_b\d{2}$/.test(bookId) || (format !== 'paperback' && format !== 'hardcover')) {
    return NextResponse.json({ error: 'bad_request' }, { status: 400 });
  }
  const r = await fetch(env.backendUrl + '/api/v1/books/checkout', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ bookId, format }), cache: 'no-store',
  });
  const j = await r.json().catch(() => ({}));
  return NextResponse.json(j.checkout_url ? { checkout_url: j.checkout_url } : { error: 'unavailable', message: typeof j?.error?.message === 'string' ? j.error.message : undefined }, { status: j.checkout_url ? 200 : 502 });
}
