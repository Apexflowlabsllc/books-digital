'use client';

import Link from 'next/link';
import { Gift, X } from 'lucide-react';
import { useState, useSyncExternalStore } from 'react';
import { CHRISTMAS_DAY, CHRISTMAS_END, CHRISTMAS_PATH, CHRISTMAS_START, christmasActive } from '@/lib/christmas';

const DISMISS_KEY = 'publishing-christmas-2026-dismissed';

function subscribe(callback: () => void) {
  let timer: number | undefined;
  function schedule() {
    const now = Date.now();
    const boundary = now < CHRISTMAS_START ? CHRISTMAS_START : CHRISTMAS_END;
    if (now >= boundary) return;
    timer = window.setTimeout(() => {
      callback();
      schedule();
    }, Math.min(boundary - now, 2_147_483_647));
  }
  schedule();
  window.addEventListener('focus', callback);
  window.addEventListener('storage', callback);
  return () => {
    window.clearTimeout(timer);
    window.removeEventListener('focus', callback);
    window.removeEventListener('storage', callback);
  };
}

export function ChristmasPromo({ variant }: { variant: 'banner' | 'badge' | 'home' }) {
  const active = useChristmasActive();
  const stored = useSyncExternalStore(subscribe, () => {
    try {
      return localStorage.getItem(DISMISS_KEY) === '1';
    } catch {
      return false;
    }
  }, () => false);
  const [dismissed, setDismissed] = useState(false);
  if (!active) return null;

  if (variant === 'badge') {
    return (
      <Link href={CHRISTMAS_PATH} className="xmas-badge">
        <Gift size={14} aria-hidden /> Christmas gift bundles
      </Link>
    );
  }

  if (variant === 'home') {
    return (
      <section className="container-x py-6">
        <div className="xmas-home">
          <div>
            <h2 className="font-display text-3xl sm:text-5xl">Gift a book. Or give the whole shelf.</h2>
            <p className="mt-3 max-w-xl">Build a three-ebook gift for $14.99 or shop bundles from across the 12 series. Every bundle includes two printables to put under the tree.</p>
          </div>
          <Link href={CHRISTMAS_PATH} className="xmas-button shrink-0">Shop Christmas bundles</Link>
        </div>
      </section>
    );
  }

  if (stored || dismissed) return null;
  return (
    <aside className="xmas-banner" aria-label="Christmas promotion">
      <Link href={CHRISTMAS_PATH}>
        <Gift size={16} aria-hidden />
        <span>Christmas bundles from $14.99 <span aria-hidden>→</span></span>
      </Link>
      <button type="button" aria-label="Dismiss Christmas promotion" onClick={() => {
        setDismissed(true);
        try { localStorage.setItem(DISMISS_KEY, '1'); } catch { /* Dismissed for this view. */ }
      }}>
        <X size={18} aria-hidden />
      </button>
    </aside>
  );
}

export function useChristmasActive() {
  return useSyncExternalStore(subscribe, christmasActive, () => false);
}

function countdown() {
  return Math.max(0, Math.ceil((CHRISTMAS_DAY - Date.now()) / 1000));
}

function subscribeCountdown(callback: () => void) {
  if (countdown() === 0) return () => {};
  const id = window.setInterval(() => {
    callback();
    if (countdown() === 0) window.clearInterval(id);
  }, 1000);
  return () => window.clearInterval(id);
}

export function ChristmasCountdown() {
  const seconds = useSyncExternalStore(subscribeCountdown, countdown, () => -1);
  if (seconds < 0) return <p className="xmas-clock-caption">Christmas Day · December 25</p>;
  if (!seconds) return <p className="xmas-clock-caption">Merry Christmas</p>;
  const parts = [
    { label: 'Days', value: Math.floor(seconds / 86400) },
    { label: 'Hours', value: Math.floor(seconds / 3600) % 24 },
    { label: 'Minutes', value: Math.floor(seconds / 60) % 60 },
    { label: 'Seconds', value: seconds % 60 },
  ];
  return (
    <div>
      <p className="xmas-clock-caption">Until Christmas Day</p>
      <dl className="xmas-clock">
        {parts.map(({ label, value }) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{String(value).padStart(2, '0')}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
