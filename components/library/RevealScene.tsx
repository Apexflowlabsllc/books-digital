'use client';
import { useEffect, useRef, useState } from 'react';
import { magicBurst } from './magic';

export type RevealBook = { id: string; slug: string; title: string; subtitle?: string; blurb?: string; number?: number };

// The reveal: the page goes dark, gold light rays wake up, the touched book flies to the
// centre, its cover swings open with light pouring out, the title rises, and the rest of
// the series flies in below it. Touch any of those books and the scene replays on it.
export function RevealScene({ series, seriesNo, books, start, from, onClose }: {
  series: string; seriesNo: number; books: RevealBook[]; start: number; from: DOMRect | null; onClose: () => void;
}) {
  const [cur, setCur] = useState(start);
  const [run, setRun] = useState(0); // bumps to replay the opening on a new book
  const [src, setSrc] = useState<DOMRect | null>(from);
  const root = useRef<HTMLDivElement>(null);
  const b = books[cur];
  const fx = useRef<HTMLCanvasElement>(null);

  // Gold vortex: sparks spiral into the book, then blast outward when the cover opens
  useEffect(() => {
    const c = fx.current; if (!c || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const dpr = Math.min(devicePixelRatio || 1, 2), W = innerWidth, H = innerHeight;
    c.width = W * dpr; c.height = H * dpr; const g = c.getContext('2d')!; g.scale(dpr, dpr);
    const book = root.current?.querySelector('.rv-book')?.getBoundingClientRect();
    const cx = book ? book.left + book.width / 2 : W / 2, cy = book ? book.top + book.height / 2 : H * .36;
    const N = innerWidth < 700 ? 140 : 240;
    const ps = Array.from({ length: N }, () => ({ a: Math.random() * Math.PI * 2, r: 140 + Math.random() * Math.max(W, H) * .5, s: .02 + Math.random() * .03, z: Math.random(), h: 25 + Math.random() * 25 }));
    const t0 = performance.now(); let raf = 0;
    const loop = () => {
      const t = (performance.now() - t0) / 1000;
      g.clearRect(0, 0, W, H); g.globalCompositeOperation = 'lighter';
      const blast = t > 1.15 ? Math.min((t - 1.15) / .9, 1) : 0;
      for (const p of ps) {
        p.a += p.s * (1 + (1 - blast) * 2);
        p.r = blast ? p.r + (6 + p.z * 14) * (1 - blast * .6) : Math.max(18, p.r * (.965 - p.z * .01));
        const x = cx + Math.cos(p.a) * p.r, y = cy + Math.sin(p.a) * p.r * .55;
        const al = t < 3.2 ? 1 : Math.max(0, 1 - (t - 3.2) / .8);
        g.fillStyle = `hsla(${p.h},100%,${65 + p.z * 25}%,${(.35 + p.z * .65) * al})`;
        g.beginPath(); g.arc(x, y, .6 + p.z * 2.2, 0, Math.PI * 2); g.fill();
      }
      if (t < 4) raf = requestAnimationFrame(loop); else g.clearRect(0, 0, W, H);
    };
    raf = requestAnimationFrame(loop);
    const jolt = setTimeout(() => root.current?.classList.add('is-jolt'), 1150);
    const unjolt = setTimeout(() => root.current?.classList.remove('is-jolt'), 1650);
    return () => { cancelAnimationFrame(raf); clearTimeout(jolt); clearTimeout(unjolt); };
  }, [run]);

  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    addEventListener('keydown', k);
    const html = document.documentElement, prev = html.style.overflow; html.style.overflow = 'hidden';
    (root.current?.querySelector('.rv-close') as HTMLElement | null)?.focus();
    return () => { removeEventListener('keydown', k); html.style.overflow = prev; };
  }, [onClose]);

  // Fly-from offset: where the touched book was, relative to the scene's stage centre
  const fly = src ? { ['--fx' as string]: Math.round(src.left + src.width / 2 - innerWidth / 2) + 'px', ['--fy' as string]: Math.round(src.top + src.height / 2 - innerHeight * .36) + 'px', ['--fs' as string]: String(Math.max(.25, src.width / 260)) } : {};

  const pick = (i: number, el: HTMLElement) => {
    if (i === cur) return;
    const r = el.getBoundingClientRect();
    el.classList.add('is-shake');
    setTimeout(() => magicBurst(r.left + r.width / 2, r.top + r.height / 2, () => {
      el.classList.remove('is-shake');
      setSrc(r); setCur(i); setRun((n) => n + 1);
      root.current?.scrollTo({ top: 0, behavior: 'smooth' });
    }, el), 380);
  };

  return (
    <div ref={root} className="rv" role="dialog" aria-modal="true" aria-label={b.title}>
      <div className="rv-sky" aria-hidden="true"><i className="rv-rays" /><i className="rv-glow" />{Array.from({ length: 26 }, (_, i) => <b key={i} style={{ ['--i' as string]: i }} />)}</div>
      <canvas ref={fx} className="rv-fx" aria-hidden="true" />
      <i className="rv-flare" key={'f' + run} aria-hidden="true" />
      <button type="button" className="rv-close" onClick={onClose}>Close ✕</button>

      <div className="rv-stage" key={run} style={fly}>
        <div className="rv-book">
          <div className="rv-pages"><span>{series}</span><strong>{b.title}</strong>{b.subtitle && <em>{b.subtitle}</em>}</div>
          <div className="rv-cover"><img src={'/jackets/' + b.id + '-800.webp'} alt={b.title + ' cover'} width={800} height={1280} /><i className="rv-shine" /></div>
          <i className="rv-beam" aria-hidden="true" />
        </div>
        <div className="rv-copy">
          <span className="rv-kicker">{series} series · Book {b.number ?? cur + 1} of {books.length}</span>
          <h2>{b.title}</h2>
          {b.subtitle && <p className="rv-sub">{b.subtitle}</p>}
          {b.blurb && <p className="rv-blurb">{b.blurb}</p>}
          <a className="film-cta" href={'/books/' + b.slug}>Get this book</a>
        </div>
      </div>

      <section className="rv-series" key={'s' + seriesNo}>
        <h3><span>Series {String(seriesNo).padStart(2, '0')}</span> The whole {series} shelf · {books.length} books</h3>
        <ul>
          {books.map((x, i) => (
            <li key={x.id} style={{ ['--d' as string]: Math.min(i, 40) }} className={i === cur ? 'is-cur' : ''}>
              <button type="button" onClick={(e) => pick(i, e.currentTarget)} aria-label={'Open ' + x.title}>
                <img src={'/jackets/' + x.id + '-480.webp'} alt="" width={480} height={768} loading="lazy" decoding="async" />
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
