'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Box, Expand, Minus, Plus } from 'lucide-react';
import type { WallBook, WallShelf, WallScene } from './wallScene';

type ShelfLink = { slug: string; name: string; accent: string };

function constrainedDevice() {
  const device = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean; effectiveType?: string };
  };
  return matchMedia('(prefers-reduced-motion: reduce)').matches
    || Boolean(device.connection?.saveData || /(^|-)2g$/.test(device.connection?.effectiveType ?? ''))
    || Boolean(device.deviceMemory && device.deviceMemory <= 2)
    || Boolean(device.hardwareConcurrency && device.hardwareConcurrency <= 2);
}

export function BookWall({ shelves, count }: { shelves: ShelfLink[]; count: number }) {
  const stage = useRef<HTMLDivElement>(null);
  const canvasHost = useRef<HTMLDivElement>(null);
  const launch = useRef<HTMLButtonElement>(null);
  const shelfControl = useRef<HTMLSelectElement>(null);
  const scene = useRef<WallScene | null>(null);
  const generation = useRef(0);
  const [mode, setMode] = useState<'still' | 'loading' | 'live'>('still');
  const [unavailable, setUnavailable] = useState(false);
  const [message, setMessage] = useState('');
  const [catalog, setCatalog] = useState<WallShelf[]>([]);
  const [shelf, setShelf] = useState(-1);
  const [chosen, setChosen] = useState('');
  const [pointed, setPointed] = useState<WallBook | null>(null);

  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => {
      const limited = constrainedDevice();
      setUnavailable(limited);
      if (limited) {
        generation.current++;
        scene.current?.dispose();
        scene.current = null;
        setMode('still');
        setPointed(null);
      }
    };
    const connection = (navigator as Navigator & { connection?: EventTarget }).connection;
    update();
    media.addEventListener('change', update);
    connection?.addEventListener('change', update);
    return () => {
      generation.current++;
      scene.current?.dispose();
      media.removeEventListener('change', update);
      connection?.removeEventListener('change', update);
    };
  }, []);

  const selectShelf = (index: number) => {
    scene.current?.focus(index);
    setShelf(index);
    setChosen('');
    setPointed(null);
  };

  function closeWall() {
    generation.current++;
    scene.current?.dispose();
    scene.current = null;
    setMode('still');
    setMessage('');
    setPointed(null);
    requestAnimationFrame(() => launch.current?.focus());
  }

  async function openWall() {
    if (!canvasHost.current || constrainedDevice()) return;
    const request = ++generation.current;
    setMode('loading');
    setMessage('Opening the 3D book wall…');
    setShelf(-1);
    setChosen('');
    try {
      const [module, response] = await Promise.all([import('./wallScene'), fetch('/wall/catalog.json')]);
      if (!response.ok) throw new Error('The wall catalog did not load.');
      const data: WallShelf[] = await response.json();
      if (generation.current !== request || !canvasHost.current) return;
      const active = await module.createWall(canvasHost.current, data, {
        shelf: (index) => { setShelf(index); setChosen(''); setPointed(null); },
        hover: setPointed,
        open: (book) => window.location.assign('/books/' + book.slug),
        fail: () => {
          closeWall();
          setUnavailable(true);
          setMessage('3D is unavailable on this device. Choose a series below to browse its books.');
        },
      });
      if (generation.current !== request) { active?.dispose(); return; }
      if (!active) throw new Error('WebGL graphics are unavailable.');
      scene.current = active;
      setCatalog(data);
      setMode('live');
      setMessage('');
      requestAnimationFrame(() => {
        stage.current?.scrollIntoView({ block: 'nearest' });
        shelfControl.current?.focus({ preventScroll: true });
      });
    } catch {
      if (generation.current !== request) return;
      setMode('still');
      setUnavailable(true);
      setMessage('3D is unavailable on this device. Choose a series below to browse its books.');
      requestAnimationFrame(() => stage.current?.focus({ preventScroll: true }));
    }
  }

  return (
    <section className="af-wall af-wrap" aria-labelledby="wall-heading">
      <div className="af-wall-panel">
        <div className="af-wall-header">
          <div><h2 id="wall-heading">The Wall of Books</h2><p>{count} titles · {shelves.length} series · {Math.floor(count / shelves.length)} per shelf</p></div>
          {mode === 'live' ? (
            <button className="af-wall-button" type="button" onClick={closeWall}><Minus size={18} aria-hidden="true" /> Still view</button>
          ) : unavailable ? (
            <a className="af-wall-button" href="#wall-shelves">Browse the shelves <ArrowRight size={18} aria-hidden="true" /></a>
          ) : (
            <button ref={launch} className="af-wall-button" type="button" onClick={openWall} disabled={mode === 'loading'}>
              <Box size={18} aria-hidden="true" /> {mode === 'loading' ? 'Opening 3D…' : 'Explore in 3D'}
            </button>
          )}
        </div>
        <div ref={stage} tabIndex={-1} className="af-wall-stage" data-render-mode={mode}>
          <picture className="af-wall-poster" aria-hidden={mode === 'live'}>
            <source media="(max-width: 600px)" type="image/avif" srcSet="/wall/wall-portrait-672.avif 672w, /wall/wall-portrait-860.avif 860w" sizes="91vw" />
            <source media="(max-width: 600px)" srcSet="/wall/wall-portrait.webp" />
            <source media="(max-width: 970px)" srcSet="/wall/wall-small.webp 880w, /wall/wall-wide.webp 1610w" sizes="94vw" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/wall/wall-wide.webp" alt={count + ' books lined up across ' + shelves.length + ' labeled series shelves'} width={1610} height={760} fetchPriority="high" decoding="async" />
          </picture>
          <div className="af-wall-canvas" ref={canvasHost} aria-hidden="true" />
          {mode === 'live' && (
            <div className="af-wall-hint" aria-hidden="true">
              {pointed ? pointed.title : shelf >= 0 ? 'Drag along the shelf · Select a spine to open its book' : 'Choose a shelf to move closer'}
            </div>
          )}
        </div>
        {message && <p className="af-wall-message" role="status">{message}</p>}
        {mode === 'live' && (
          <div className="af-wall-controls">
            <label>Shelf
              <select aria-label="Shelf" ref={shelfControl} value={shelf} onChange={(event) => selectShelf(Number(event.target.value))}>
                <option value={-1}>All shelves</option>
                {shelves.map((entry, index) => <option key={entry.slug} value={index}>{entry.name}</option>)}
              </select>
            </label>
            <div className="af-camera" aria-label="Camera controls" role="group">
              <button type="button" title="Left along shelf" aria-label="Left along shelf" disabled={shelf < 0} onClick={() => scene.current?.pan(-1)}><ArrowLeft size={18} /></button>
              <button type="button" title="Right along shelf" aria-label="Right along shelf" disabled={shelf < 0} onClick={() => scene.current?.pan(1)}><ArrowRight size={18} /></button>
              <button type="button" title="Zoom in" aria-label="Zoom in" disabled={shelf < 0} onClick={() => scene.current?.zoom(1)}><Plus size={18} /></button>
              <button type="button" title="Zoom out" aria-label="Zoom out" disabled={shelf < 0} onClick={() => scene.current?.zoom(-1)}><Minus size={18} /></button>
              <button type="button" title="Show all shelves" aria-label="Show all shelves" onClick={() => selectShelf(-1)}><Expand size={18} /></button>
            </div>
            {shelf >= 0 && (
              <div className="af-wall-book-form">
                <label>Book
                  <select aria-label="Book" value={chosen} onChange={(event) => setChosen(event.target.value)}>
                    <option value="">Choose a title</option>
                    {catalog[shelf].books.map((book, index) => <option key={book.slug} value={book.slug}>{index + 1}. {book.title}</option>)}
                  </select>
                </label>
                <button type="button" className="af-wall-button" disabled={!chosen} onClick={() => scene.current?.open(chosen)}>Open book <ArrowRight size={18} /></button>
              </div>
            )}
          </div>
        )}
      </div>
      <nav id="wall-shelves" aria-label="Wall of Books series" className="af-shelf-links">
        {shelves.map((entry, index) => mode === 'live' ? (
          <button type="button" key={entry.slug} aria-pressed={index === shelf} onClick={() => selectShelf(index)}>
            <i style={{ backgroundColor: entry.accent }} aria-hidden="true" />{entry.name}
          </button>
        ) : (
          <a key={entry.slug} href={'/series/' + entry.slug}>
            <i style={{ backgroundColor: entry.accent }} aria-hidden="true" />{entry.name}
          </a>
        ))}
      </nav>
    </section>
  );
}
