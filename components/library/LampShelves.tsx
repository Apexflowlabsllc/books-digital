'use client';
import { magicBurst } from './magic';
import { RevealScene } from './RevealScene';
import { useEffect, useRef, useState } from 'react';

export type LampBook = { id: string; slug: string; title: string; number: number };
type Extra = Record<string, { subtitle: string; blurb: string }>;
let extraP: Promise<Extra> | null = null;
// Subtitles and blurbs load on first hover/tap, not in the page HTML (keeps the home page small)
const loadExtra = () => (extraP ??= fetch('/book-index.json').then((r) => r.json()).then((d: { books: { id: string; subtitle: string; blurb: string }[] }) => Object.fromEntries(d.books.map((b) => [b.id, { subtitle: b.subtitle, blurb: b.blurb }]))));
export type LampShelf = { name: string; slug: string; label: string; books: LampBook[] };

// Twelve bronze bookshelves in a dark library. The cursor is a reading lamp:
// whatever it shines on is lit, and the book under it drops a note card telling you what it is.
export function LampShelves({ shelves }: { shelves: LampShelf[] }) {
  const room = useRef<HTMLDivElement>(null);
  const [tip, setTip] = useState<{ s: number; b: number; x: number; y: number; below: boolean } | null>(null);
  const [extra, setExtra] = useState<Extra>({});
  const warm = () => { loadExtra().then(setExtra).catch(() => {}); };
  const [pulled, setPulled] = useState<{ s: number; b: number; r: DOMRect | null } | null>(null);

  useEffect(() => {
    const el = room.current; if (!el) return;
    const lamp = matchMedia('(hover: hover) and (pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (lamp) el.classList.add('has-lamp');
    let raf = 0, x = innerWidth / 2, y = innerHeight / 2, tx = x, ty = y;
    const move = (e: PointerEvent) => { tx = e.clientX; ty = e.clientY; if (!raf) raf = requestAnimationFrame(step); };
    const step = () => {
      x += (tx - x) * .22; y += (ty - y) * .22;
      const r = el.getBoundingClientRect();
      el.style.setProperty('--lx', x - r.left + 'px'); el.style.setProperty('--ly', y - r.top + 'px');
      el.style.setProperty('--cx', x + 'px'); el.style.setProperty('--cy', y + 'px');
      raf = Math.abs(tx - x) + Math.abs(ty - y) > .5 ? requestAnimationFrame(step) : 0;
      if (!raf) { const r2 = el.getBoundingClientRect(); el.style.setProperty('--ly', y - r2.top + 'px'); }
    };
    if (lamp) addEventListener('pointermove', move, { passive: true });
    const onSc = () => { if (!raf) raf = requestAnimationFrame(step); }; if (lamp) addEventListener('scroll', onSc, { passive: true });
    // Shelves slide in as they reach the screen
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { threshold: .18 });
    el.querySelectorAll('.lamp-shelf').forEach((s) => io.observe(s));
    return () => { removeEventListener('scroll', onSc); removeEventListener('pointermove', move); io.disconnect(); cancelAnimationFrame(raf); };
  }, []);

  const show = (s: number, b: number, t: HTMLElement) => {
    warm();
    const r = t.getBoundingClientRect();
    setTip({ s, b, x: Math.min(Math.max(r.left + r.width / 2, 186), innerWidth - 186), y: r.bottom + 10 > innerHeight - 260 ? r.top - 10 : r.bottom + 10, below: r.bottom + 10 <= innerHeight - 260 });
  };
  const tb = tip && shelves[tip.s].books[tip.b];

  return (
    <div ref={room} className="lamp-room" onPointerDown={warm} onPointerLeave={() => setTip(null)}>
      {shelves.map((sh, si) => (
        <section key={sh.slug} id={sh.slug} className="lamp-shelf" aria-labelledby={sh.slug + '-t'}>
          <header className="lamp-head">
            <span className="lamp-no">{String(si + 1).padStart(2, '0')}</span>
            <div>
              <h3 id={sh.slug + '-t'}>{sh.name}</h3>
              <p>{sh.label} · {sh.books.length} books</p>
            </div>
            <a href={'/series/' + sh.slug} className="lamp-series">Series page</a>
          </header>
          <div className="lamp-case">
            <ul className="lamp-row" onScroll={() => setTip(null)}>
              {sh.books.map((b, bi) => (
                <li key={b.id} style={{ ['--i' as string]: Math.min(bi, 14) }}>
                  <button type="button" className="lamp-book"
                    onPointerEnter={(e) => { if (e.pointerType === 'mouse') show(si, bi, e.currentTarget); }} onFocus={(e) => show(si, bi, e.currentTarget)}
                    onPointerLeave={() => setTip(null)} onBlur={() => setTip(null)}
                    onClick={(e) => { setTip(null); const t = e.currentTarget; t.classList.add('is-shake'); setTimeout(() => { t.classList.remove('is-shake'); const r = t.getBoundingClientRect(); magicBurst(r.left + r.width / 2, r.top + r.height / 2, () => setPulled({ s: si, b: bi, r }), t); }, 380); }}
                    aria-label={b.title + ', book ' + b.number + '. Pull it off the shelf.'}>
                    <img src={'/jackets/' + b.id + '-480.webp'} alt="" width={480} height={768} loading="lazy" decoding="async" />
                  </button>
                </li>
              ))}
            </ul>
            <div className="lamp-plank" aria-hidden="true" />
          </div>
        </section>
      ))}

      {tb && tip && (
        <div className={'lamp-tip' + (tip.below ? '' : ' is-above')} style={tip.below ? { left: Math.round(tip.x - 170), top: Math.round(tip.y) } : { left: Math.round(tip.x - 170), bottom: Math.round(innerHeight - tip.y) }} role="tooltip">
          <span className="lamp-tip-no">{shelves[tip.s].name} · Book {tb.number}</span>
          <strong>{tb.title}</strong>
          {extra[tb.id] && <em>{extra[tb.id].subtitle}</em>}
          {extra[tb.id] && <p>{extra[tb.id].blurb}</p>}
          <span className="lamp-tip-hint">Click to pull it off the shelf</span>
        </div>
      )}

      {pulled && (
        <RevealScene series={shelves[pulled.s].name} seriesNo={pulled.s + 1} start={pulled.b} from={pulled.r} onClose={() => setPulled(null)}
          books={shelves[pulled.s].books.map((x) => ({ id: x.id, slug: x.slug, title: x.title, subtitle: extra[x.id]?.subtitle, blurb: extra[x.id]?.blurb, number: x.number }))} />
      )}
    </div>
  );
}
