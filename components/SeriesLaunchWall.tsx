'use client';

import { useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent, MouseEvent } from 'react';
import type { SeriesSummary } from '@/lib/types';
import { coverImageProps } from '@/lib/coverImage';

type Shelf = Pick<SeriesSummary, 'slug' | 'name' | 'color_hex' | 'short_desc' | 'books_available'> & {
  planned: number | null;
  books: { slug: string; title: string; cover: string }[];
};

export function SeriesLaunchWall({ shelves }: { shelves: Shelf[] }) {
  const [open, setOpen] = useState<string | null>(null);
  const rail = useRef<HTMLUListElement>(null);
  const panel = useRef<HTMLElement>(null);
  const trigger = useRef<HTMLAnchorElement>(null);
  const openedBy = useRef<HTMLAnchorElement>(null);
  const selected = shelves.find((shelf) => shelf.slug === open);

  function move(delta: number, current?: HTMLAnchorElement) {
    const links = Array.from(rail.current?.querySelectorAll('a') ?? []);
    if (links.length === 0) return;
    const previous = links.indexOf(current ?? trigger.current ?? links[delta > 0 ? -1 : 0]);
    const next = links[(previous + delta + links.length) % links.length];
    trigger.current = next;
    next.focus();
  }

  function onKeyDown(event: KeyboardEvent<HTMLAnchorElement>) {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    move(event.key === 'ArrowRight' ? 1 : -1, event.currentTarget);
  }

  function close() {
    setOpen(null);
    openedBy.current?.focus();
  }

  function show(event: MouseEvent<HTMLAnchorElement>, slug: string) {
    if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    trigger.current = event.currentTarget;
    if (open === slug) {
      close();
      return;
    }
    openedBy.current = event.currentTarget;
    setOpen(slug);
    requestAnimationFrame(() => panel.current?.focus());
  }

  return (
    <>
      <ul ref={rail} className="series-rail" aria-label="Series shelf">
        {shelves.map((shelf) => {
          const image = shelf.books[0]?.cover;
          return (
            <li key={shelf.slug} className="shelf-slot" style={{ '--accent': shelf.color_hex } as CSSProperties}>
              <a
                href={`/series/${shelf.slug}`}
                className="wall-series-link"
                aria-expanded={shelf.books.length ? open === shelf.slug : undefined}
                aria-controls={shelf.books.length ? 'series-preview' : undefined}
                onClick={shelf.books.length ? (event) => show(event, shelf.slug) : undefined}
                onKeyDown={onKeyDown}
              >
                <span className="wall-book" aria-hidden="true">
                  <span className="wb-3d">
                    <span className="wb-front">
                      {image && <img {...coverImageProps(image, '(min-width: 1024px) 100px, 78px')} loading="lazy" alt="" />}
                    </span>
                    <span className="wb-spine" />
                    <span className="wb-pages" />
                  </span>
                </span>
                <span className="shelf-cap">
                  <span className="shelf-cap-name">{shelf.name}</span>
                  <span className="shelf-cap-count">{shelf.books_available}{shelf.planned ? ' of ' + shelf.planned : ''} available</span>
                </span>
              </a>
            </li>
          );
        })}
      </ul>
      <div className="shelf-navigation flex justify-end gap-3 py-2">
        <button type="button" className="cta-secondary" onClick={() => move(-1)}>Previous series</button>
        <button type="button" className="cta-secondary" onClick={() => move(1)}>Next series</button>
      </div>
      <noscript><style>{'.shelf-navigation { display: none }'}</style></noscript>

      <section
        id="series-preview"
        ref={panel}
        tabIndex={-1}
        hidden={!selected}
        className="series-panel scroll-mt-24"
        aria-labelledby={selected ? 'series-preview-title' : undefined}
        onKeyDown={(event) => { if (event.key === 'Escape') close(); }}
      >
        {selected && (
          <>
            <div className="series-panel-head">
              <h3 id="series-preview-title" className="series-title">{selected.name}</h3>
              <button type="button" className="series-close" onClick={close}>Close shelf</button>
            </div>
            {selected.short_desc && <p className="series-desc">{selected.short_desc}</p>}
            <ul className="series-shelf">
              {selected.books.map((book) => (
                <li key={book.slug}>
                  <a href={`/books/${book.slug}`} className="shelf-item">
                    {book.cover && <img {...coverImageProps(book.cover, '100px')} loading="lazy" alt="" />}
                    <span>{book.title}</span>
                  </a>
                </li>
              ))}
            </ul>
            <div className="series-actions">
              <a href={`/series/${selected.slug}`} className="series-cta">Browse {selected.name} →</a>
            </div>
          </>
        )}
      </section>
    </>
  );
}
