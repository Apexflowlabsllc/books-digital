'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { familyDestinations } from '@/lib/familyLinks';
import { reasonLabel, type RelatedReason } from '@/lib/relatedBooks';

interface ModalPick {
  slug: string;
  title: string;
  seriesName: string;
  reason: RelatedReason;
}

export function ModalCrossSell() {
  const [picks, setPicks] = useState<ModalPick[]>([]);
  const destinations = familyDestinations('modal');

  useEffect(() => {
    let cancel = false;
    fetch('/api/cross-sell')
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { picks?: ModalPick[] } | null) => {
        if (!cancel && Array.isArray(data?.picks)) setPicks(data.picks.slice(0, 4));
      })
      .catch(() => {
        /* The dialog still has the family links below. */
      });
    return () => {
      cancel = true;
    };
  }, []);

  return (
    <div className="relative z-10 space-y-3 border-t border-line bg-bg-subtle/40 px-5 py-3">
      <div>
        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-accent">
          Readers also picked / Next in this series
        </p>
        {picks.length >= 3 ? (
          <ul className="mt-2 space-y-1">
            {picks.map((pick) => (
              <li key={pick.slug}>
                <Link href={`/books/${pick.slug}`} className="text-sm text-ink underline">
                  {pick.title}
                </Link>
                <span className="ml-2 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-mute">
                  {reasonLabel(pick.reason, 'category')}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-1 text-xs text-ink-dim">Open the library and the next shelf is one click away.</p>
        )}
      </div>
      <div>
        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-accent">
          Academy, Lukas Dean&apos;s, and tools
        </p>
        <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
          {destinations.flatMap((destination) =>
            destination.links.map((link) => (
              <li key={link.id}>
                <a href={link.href} target="_blank" rel="noopener noreferrer" className="text-sm text-ink underline">
                  {destination.links.length > 1 ? link.label.replace(/^Open /, '') : destination.name}
                </a>
              </li>
            )),
          )}
        </ul>
      </div>
      <p className="text-xs text-ink-dim">
        <Link href="/bundles" className="text-accent underline">
          Complete series bundles
        </Link>
        {' · '}
        <Link href="/contact?intent=academy-bundle" className="text-accent underline">
          Books + Academy quote
        </Link>
      </p>
    </div>
  );
}
