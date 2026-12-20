'use client';
import { useEffect, useState } from 'react';
import { magicBurst } from './magic';
import { RevealScene, type RevealBook } from './RevealScene';
import './bookstore.css';

type Index = { shelves: string[]; books: (RevealBook & { shelf: number })[] };
let indexP: Promise<Index> | null = null;
const loadIndex = (): Promise<Index> => (indexP ??= fetch('/book-index.json').then((r) => r.json() as Promise<Index>));

// Every book cover on every page plays the same scene: it shakes, bursts with gold,
// then the reveal opens with its whole series below. Works for any link to /books/...
// that shows a cover, and any cover image from /jackets/.
export function BookMagic() {
  const [scene, setScene] = useState<{ shelf: number; start: number; from: DOMRect } | null>(null);
  const [idx, setIdx] = useState<Index | null>(null);

  useEffect(() => {
    const idle = (window as { requestIdleCallback?: (f: () => void) => void }).requestIdleCallback ?? ((f: () => void) => setTimeout(f, 1500));
    const warm = () => { idle(() => { loadIndex().then(setIdx).catch(() => {}); }); };
    addEventListener('pointerdown', warm, { once: true, passive: true });

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (!t || t.closest('.rv, .lamp-room, .film, [data-no-magic]')) return;
      const a = t.closest('a[href^="/books/"]') as HTMLAnchorElement | null;
      const img = (t.closest('img[src*="/jackets/"]') ?? a?.querySelector('img[src*="/jackets/"]')) as HTMLImageElement | null;
      if (!img) return; // text links stay normal links
      const slug = a ? decodeURIComponent(a.pathname.split('/')[2] || '') : '';
      const id = (img.getAttribute('src') || '').match(/\/jackets\/([^/-]+(?:_[^/-]+)?)-/)?.[1] ?? '';
      e.preventDefault(); e.stopPropagation();
      const el = (a ?? img) as HTMLElement;
      el.classList.add('is-shake');
      loadIndex().then((ix) => {
        setIdx(ix);
        const book = ix.books.find((b) => (slug && b.slug === slug) || (id && b.id === id));
        setTimeout(() => {
          el.classList.remove('is-shake');
          if (!book) { if (a) location.href = a.href; return; }
          const r = img.getBoundingClientRect();
          const list = ix.books.filter((b) => b.shelf === book.shelf).sort((p, q) => (p.number ?? 0) - (q.number ?? 0));
          magicBurst(r.left + r.width / 2, r.top + r.height / 2, () => setScene({ shelf: book.shelf, start: list.indexOf(book), from: r }), el);
        }, 380);
      }).catch(() => { el.classList.remove('is-shake'); if (a) location.href = a.href; });
    };
    // The 3D hero hands its taps here so it plays the very same scene
    const onMagic = (e: Event) => {
      const { id, x, y } = (e as CustomEvent<{ id: string; x: number; y: number }>).detail;
      loadIndex().then((ix) => {
        setIdx(ix);
        const book = ix.books.find((b) => b.id === id); if (!book) return;
        const list = ix.books.filter((b) => b.shelf === book.shelf).sort((p, q) => (p.number ?? 0) - (q.number ?? 0));
        const r = new DOMRect(x - 60, y - 96, 120, 192);
        magicBurst(x, y, () => setScene({ shelf: book.shelf, start: list.indexOf(book), from: r }));
      });
    };
    document.addEventListener('click', onClick, true);
    addEventListener('bookmagic', onMagic);
    return () => { document.removeEventListener('click', onClick, true); removeEventListener('bookmagic', onMagic); };
  }, []);

  if (!scene || !idx) return null;
  const list = idx.books.filter((b) => b.shelf === scene.shelf).sort((p, q) => (p.number ?? 0) - (q.number ?? 0));
  return <RevealScene series={idx.shelves[scene.shelf]} seriesNo={scene.shelf + 1} books={list} start={scene.start} from={scene.from} onClose={() => setScene(null)} />;
}
