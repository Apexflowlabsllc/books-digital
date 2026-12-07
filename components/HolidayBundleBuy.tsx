'use client';

import { useRef, useState } from 'react';

export function HolidayBundleBuy({ id, price }: { id: string; price: string }) {
  const requestId = useRef<string | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');

  async function buy() {
    if (pending) return;
    setPending(true);
    setError('');
    try {
      requestId.current ??= crypto.randomUUID();
      const response = await fetch('/api/christmas/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ offer: id, requestId: requestId.current }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Checkout is temporarily unavailable.');
      const url = new URL(data.url);
      if (url.origin !== 'https://checkout.stripe.com') throw new Error('Checkout is temporarily unavailable.');
      window.location.assign(url.href);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Checkout is temporarily unavailable.');
      setPending(false);
    }
  }

  return (
    <>
      <button className="cta-primary mt-4" type="button" onClick={buy} disabled={pending}>
        {pending ? 'Opening checkout…' : `Buy ebooks for ${price}`}
      </button>
      {error && <p role="alert" className="mt-2 text-sm">{error}</p>}
    </>
  );
}
