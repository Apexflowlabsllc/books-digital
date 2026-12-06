'use client';

import { useState, useTransition } from 'react';
import { Loader2, Download, Headphones, Layers, BookOpen, BookMarked } from 'lucide-react';
import type { BookDetail } from '@/lib/types';
import { env } from '@/lib/env';
import { getStoredReferralCode } from '@/lib/referral';
import { useChristmasActive } from './ChristmasPromo';

type DirectFormat = 'ebook' | 'audiobook' | 'bundle' | 'paperback' | 'hardcover';

interface PriceSelectorProps {
  book: BookDetail;
}

interface BuyButtonProps {
  format: DirectFormat;
  label: string;
  helper: string;
  priceUsd: number;
  icon: React.ReactNode;
  highlight?: boolean;
  onBuy: (format: DirectFormat) => void;
  busy: boolean;
  pending: boolean;
}

function formatPrice(usd: number): string {
  return usd % 1 === 0 ? `$${usd.toFixed(0)}` : `$${usd.toFixed(2)}`;
}

function BuyButton({ format, label, helper, priceUsd, icon, highlight, onBuy, busy, pending }: BuyButtonProps) {
  return (
    <button
      type="button"
      onClick={() => onBuy(format)}
      aria-disabled={pending}
      className={
        'group flex w-full items-center justify-between gap-4 border p-4 text-left transition-all ' +
        (highlight
          ? 'border-accent bg-bg-raised hover:bg-bg'
          : 'border-line bg-bg-subtle hover:border-accent/60') +
        ' aria-disabled:cursor-progress aria-disabled:opacity-60'
      }
    >
      <div className="flex items-center gap-3 min-w-0">
        <span className={highlight ? 'text-accent' : 'text-ink-dim'} aria-hidden>
          {icon}
        </span>
        <div className="min-w-0">
          <p className="font-display text-base text-ink leading-tight">{label}</p>
          <p className="mt-0.5 text-[12px] text-ink-mute">{helper}</p>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-3">
        <span className={'font-display text-xl ' + (highlight ? 'text-accent' : 'text-ink')}>{formatPrice(priceUsd)}</span>
        {busy ? <Loader2 className="h-4 w-4 animate-spin text-ink-mute" aria-hidden /> : null}
      </div>
    </button>
  );
}

/* Five-button direct-sale stack: ebook / audiobook / bundle, separator,
 * paperback / hardcover. POSTs to /api/v1/books/checkout with
 * { bookId, format, ref? } — backend returns { checkout_url } and we redirect.
 * Physical formats trigger Stripe's address collection automatically;
 * backend reads the address, posts a Lulu print job, and emails tracking.
 *
 * Returns 404/405 produce a soft toast — UI doesn't crash if the route
 * isn't deployed yet on a given environment.
 */
export function PriceSelector({ book }: PriceSelectorProps) {
  const hasAudio = book.audio_status === 'live' && Boolean(book.audiobook?.full_url);
  const christmas = useChristmasActive();
  const [isPending, startTransition] = useTransition();
  const [pendingFormat, setPendingFormat] = useState<DirectFormat | null>(null);
  const [error, setError] = useState<string | null>(null);

  function handleBuy(format: DirectFormat) {
    if (isPending) return;
    setError(null);
    setPendingFormat(format);
    startTransition(async () => {
      try {
        // Backend keys on bookId (e.g. s01_b01). Fall back to slug if
        // the backend hasn't surfaced the bookId in this response.
        const bookIdentity = book.book_id ?? book.slug;
        const res = await fetch(`${env.backendUrl}/api/v1/books/checkout`, {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            bookId: bookIdentity,
            format,
            ref: getStoredReferralCode() ?? undefined,
          }),
        });
        if (!res.ok) throw new Error(`checkout ${res.status}`);
        const data = (await res.json()) as { checkout_url?: string; url?: string };
        // Backend returns checkout_url; accept legacy `url` too.
        const target = data.checkout_url ?? data.url;
        const checkout = target ? new URL(target) : null;
        if (!checkout || checkout.origin !== 'https://checkout.stripe.com') {
          throw new Error('Checkout URL unavailable');
        }
        window.location.assign(checkout.href);
      } catch {
        setError('Checkout is temporarily unavailable. Please try again.');
        setPendingFormat(null);
      }
    });
  }

  return (
    <div className="space-y-3">
      <BuyButton
        format="ebook"
        label="Buy ebook"
        helper="Instant download · ePub + PDF"
        priceUsd={book.ebook_direct_price_usd}
        icon={<Download className="h-5 w-5" />}
        onBuy={handleBuy}
        pending={isPending}
        busy={isPending && pendingFormat === 'ebook'}
      />
      {hasAudio && <BuyButton
        format="audiobook"
        label="Buy audiobook"
        helper="Instant download · MP3"
        priceUsd={book.audiobook_direct_price_usd}
        icon={<Headphones className="h-5 w-5" />}
        onBuy={handleBuy}
        pending={isPending}
        busy={isPending && pendingFormat === 'audiobook'}
      />}
      {hasAudio && <BuyButton
        format="bundle"
        label="Bundle — ebook + audiobook"
        helper="Both digital formats"
        priceUsd={book.bundle_direct_price_usd}
        icon={<Layers className="h-5 w-5" />}
        highlight
        onBuy={handleBuy}
        pending={isPending}
        busy={isPending && pendingFormat === 'bundle'}
      />}
      {!hasAudio && christmas && <p className="text-sm text-ink-dim">audio coming Jan 2027</p>}

      {/* Digital / physical divider */}
      <div className="flex items-center gap-3 pt-2">
        <span aria-hidden className="h-px flex-1 bg-line" />
        <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-ink-mute">
          Or hold it in your hands
        </span>
        <span aria-hidden className="h-px flex-1 bg-line" />
      </div>

      <BuyButton
        format="paperback"
        label="Buy paperback"
        helper="Print edition"
        priceUsd={book.paperback_direct_price_usd}
        icon={<BookOpen className="h-5 w-5" />}
        onBuy={handleBuy}
        pending={isPending}
        busy={isPending && pendingFormat === 'paperback'}
      />
      <BuyButton
        format="hardcover"
        label="Buy hardcover"
        helper="Print edition"
        priceUsd={book.hardcover_direct_price_usd}
        icon={<BookMarked className="h-5 w-5" />}
        onBuy={handleBuy}
        pending={isPending}
        busy={isPending && pendingFormat === 'hardcover'}
      />

      {error ? (
        <p role="alert" className="text-xs text-accent">
          {error}
        </p>
      ) : null}

      {/* Informational only — no link out. Brian's "no Amazon button"
          doctrine: print exists on retailers, we tell people where to
          look, but we never click them off our store. */}
      <p className="pt-3 text-[12px] text-ink-mute">
        Print editions also available on Amazon, Barnes &amp; Noble, and your local
        indie bookstore — search &ldquo;Apex Flow Publishing House&rdquo; anywhere.
      </p>
    </div>
  );
}
