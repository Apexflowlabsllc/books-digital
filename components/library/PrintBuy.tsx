'use client';
import { useState } from 'react';

// Direct print orders: Stripe checkout on apexflowlabs.com, printed and shipped by Lulu.
export function PrintBuy({ bookId, backend, prices }: { bookId: string; backend: string; prices: [number, number] }) {
  const [busy, setBusy] = useState<string | null>(null);
  const [err, setErr] = useState('');
  const go = async (format: 'paperback' | 'hardcover') => {
    setBusy(format); setErr('');
    try {
      const r = await fetch('/api/print-checkout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ bookId, format }) });
      const j = await r.json();
      if (j.checkout_url) { location.href = j.checkout_url; return; }
      setErr(j.message || 'Checkout is unavailable right now. Please try again.');
    } catch { setErr('Checkout is unavailable right now. Please try again.'); }
    setBusy(null);
  };
  return (
    <>
      <button type="button" className="af-store is-hot" onClick={() => go('paperback')} disabled={!!busy}>{busy === 'paperback' ? 'Opening checkout…' : 'Paperback · $' + prices[0].toFixed(2)}</button>
      <button type="button" className="af-store is-hot" onClick={() => go('hardcover')} disabled={!!busy}>{busy === 'hardcover' ? 'Opening checkout…' : 'Hardcover · $' + prices[1].toFixed(2)}</button>
      {err && <span role="alert" className="af-stores-err">{err}</span>}
    </>
  );
}
