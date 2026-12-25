'use client';
import { magicBurst } from './magic';
import { RevealScene } from './RevealScene';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

export type FilmBook = { id: string; slug: string; title: string };
export type FilmShelf = { name: string; slug: string; accent: string; first: string; books: FilmBook[] };

// Bronze palette: orange = optimism, confidence, drive (Verywell Mind, color psychology of orange)
const BRONZE = new THREE.Color('#cd7f32'), COPPER = new THREE.Color('#e8a25c');
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (t: number) => t * t * (3 - 2 * t);

function glowSprite() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d')!; const r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  r.addColorStop(0, 'rgba(255,255,255,.9)'); r.addColorStop(.3, 'rgba(255,255,255,.25)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

// Brushed bronze edge texture for the spine and covers' edges
function bronzeTex() {
  const c = document.createElement('canvas'); c.width = 64; c.height = 512;
  const g = c.getContext('2d')!; const l = g.createLinearGradient(0, 0, 64, 0);
  l.addColorStop(0, '#5a3214'); l.addColorStop(.45, '#e0a463'); l.addColorStop(.55, '#f7d3a0'); l.addColorStop(1, '#6b3c17');
  g.fillStyle = l; g.fillRect(0, 0, 64, 512);
  for (let y = 0; y < 512; y += 2) { g.fillStyle = `rgba(0,0,0,${Math.random() * .08})`; g.fillRect(0, y, 64, 1); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function BookFilm({ shelves, total }: { shelves: FilmShelf[]; total: number }) {
  const host = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ok, setOk] = useState(true);
  const [active, setActive] = useState(0);
  const [intro, setIntro] = useState(true);
  const [open, setOpen] = useState<number | null>(null);
  const openRef = useRef(setOpen); openRef.current = setOpen;
  const n = shelves.length;

  const [go, setGo] = useState(false);
  useEffect(() => {
    // Start the 3D scene after the page has painted and the browser is idle, so text shows instantly
    let done = false; const start = () => { if (!done) { done = true; setGo(true); } };
    const ric = (window as { requestIdleCallback?: (f: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
    const t = setTimeout(() => (ric ? ric(start, { timeout: 2500 }) : start()), 1200);
    ['pointerdown', 'scroll', 'keydown'].forEach((ev) => addEventListener(ev, start, { once: true, passive: true }));
    return () => { clearTimeout(t); ['pointerdown', 'scroll', 'keydown'].forEach((ev) => removeEventListener(ev, start)); };
  }, []);

  useEffect(() => {
    if (!go) return;
    const el = host.current, canvas = canvasRef.current;
    if (!el || !canvas) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setOk(false); return; }
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); }
    catch { setOk(false); return; }
    // Full device resolution: sharp on 4K and retina screens
    const full = Math.min(devicePixelRatio, innerWidth < 760 ? 2 : 2.5);
    renderer.setPixelRatio(full);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog('#0a0705', 12, 26);
    const cam = new THREE.PerspectiveCamera(32, 1, .1, 100);

    scene.add(new THREE.AmbientLight('#ffe2c2', .55));
    const key = new THREE.DirectionalLight('#ffd2a1', 2.4); key.position.set(4, 5, 8); scene.add(key);
    const rim = new THREE.DirectionalLight('#ff8a3d', 1.6); rim.position.set(-6, 2, -4); scene.add(rim);

    const loader = new THREE.TextureLoader();
    const coverTex = (id: string) => {
      const t = loader.load('/jackets/' + id + '-800.webp');
      t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = maxAniso; t.generateMipmaps = true;
      t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; return t;
    };
    const edge = bronzeTex();
    const pageMat = new THREE.MeshStandardMaterial({ color: '#efe6d6', roughness: .85 });
    const metal = new THREE.MeshStandardMaterial({ map: edge, metalness: .85, roughness: .32, color: '#ffffff' });
    const glow = glowSprite();

    const W = 2, H = 3.2, D = .36;
    const books = shelves.map((sh) => {
      const g = new THREE.Group();
      const body = new THREE.Mesh(new THREE.BoxGeometry(W, H, D), [pageMat, metal, pageMat, pageMat, metal, metal]);
      const front = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshStandardMaterial({ map: coverTex(sh.first), roughness: .45, metalness: .05 }));
      front.position.z = D / 2 + .003;
      const aura = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: COPPER, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
      aura.scale.set(7, 8, 1); aura.position.z = -.6;
      g.add(aura, body, front); g.userData.aura = aura;
      scene.add(g); return g;
    });

    // Soft bronze light pool under the books
    const floor = new THREE.Mesh(new THREE.CircleGeometry(9, 64), new THREE.MeshBasicMaterial({ map: glow, color: BRONZE, transparent: true, opacity: .35, blending: THREE.AdditiveBlending, depthWrite: false }));
    floor.rotation.x = -Math.PI / 2; floor.position.y = -2.6; scene.add(floor);

    // Slow drifting embers (calm; the camera never spins)
    const EM = 900, pos = new Float32Array(EM * 3), spd = new Float32Array(EM);
    for (let i = 0; i < EM; i++) { pos.set([(Math.random() - .5) * 26, Math.random() * 14 - 5, (Math.random() - .5) * 16 - 3], i * 3); spd[i] = .08 + Math.random() * .18; }
    const eg = new THREE.BufferGeometry(); eg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const embers = new THREE.Points(eg, new THREE.PointsMaterial({ map: glow, color: '#ffb36b', size: .09, transparent: true, opacity: .7, blending: THREE.AdditiveBlending, depthWrite: false }));
    scene.add(embers);

    const ray = new THREE.Raycaster(), mouse = new THREE.Vector2(9, 9), par = new THREE.Vector2(), parT = new THREE.Vector2();
    let hover = -1;
    const hitOf = (x: number, y: number) => {
      const r = canvas.getBoundingClientRect();
      mouse.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1); ray.setFromCamera(mouse, cam);
      const hits = ray.intersectObjects(books, true); if (!hits.length) return -1;
      let o: THREE.Object3D | null = hits[0].object; while (o && !books.includes(o as THREE.Group)) o = o.parent;
      return o ? books.indexOf(o as THREE.Group) : -1;
    };
    const onMove = (e: PointerEvent) => { parT.set(e.clientX / innerWidth - .5, e.clientY / innerHeight - .5); hover = hitOf(e.clientX, e.clientY); canvas.style.cursor = hover >= 0 ? 'pointer' : ''; };
    let magic = { i: -1, t: 0 };
    let dn: { x: number; y: number; t: number; sy: number } | null = null;
    const onDown = (e: PointerEvent) => { dn = { x: e.clientX, y: e.clientY, t: performance.now(), sy: scrollY }; };
    // Open only on a real tap: finger barely moved, page did not scroll, quick release
    const onUp = (e: PointerEvent) => { const d = dn; dn = null; if (!d) return; if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 10 || Math.abs(scrollY - d.sy) > 4 || performance.now() - d.t > 500) return; const i = hitOf(e.clientX, e.clientY); if (i >= 0) { magic = { i, t: performance.now() }; dispatchEvent(new CustomEvent('bookmagic', { detail: { id: shelves[i].first, x: e.clientX, y: e.clientY } })); } };
    const onCancel = () => { dn = null; };
    canvas.addEventListener('pointermove', onMove); canvas.addEventListener('pointerdown', onDown); canvas.addEventListener('pointerup', onUp); canvas.addEventListener('pointercancel', onCancel);

    let phone = false, narrow = false;
    const resize = () => {
      const w = el.clientWidth, h = innerHeight; phone = w < 760; narrow = !phone && w / h < 2;
      renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
    };
    resize(); addEventListener('resize', resize);

    // Scroll picks which series is in front. Damped, so motion is always smooth and slow.
    let target = 0, cur = 0, dolly = 0, dollyT = 0, last = -1, lastIntro = true, visible = true, raf = 0;
    const onScroll = () => {
      const r = el.getBoundingClientRect();
      const p = clamp(-r.top / Math.max(1, r.height - innerHeight));
      const t = clamp((p - .06) / .9) * (n - 1);
      dollyT = smooth(clamp(p / .04)); // 0 under the header, 1 once the scroll begins
      const i = Math.floor(t), f = t - i;
      target = i + smooth(clamp((f - .3) / .4)); // rest on each book, then glide to the next
      const isIntro = p < .04; if (isIntro !== lastIntro) { lastIntro = isIntro; setIntro(isIntro); }
    };
    onScroll(); addEventListener('scroll', onScroll, { passive: true });
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { rootMargin: '100px' }); io.observe(el);

    // Stay smooth on a busy or weak computer: drop the drawing size while frames run late,
    // then go back to full sharpness once there is room again.
    let ratio = full, prev = 0, sum = 0, count = 0, calm = 0, tries = 0;
    const setRatio = (v: number) => { ratio = v; renderer.setPixelRatio(v); resize(); };
    const pace = (now: number) => {
      const gap = now - prev; prev = now;
      if (gap > 1000 || now - born < 1500) { sum = count = 0; return; } // tab was hidden, or covers still loading
      sum += gap;
      if (++count < 12) return;
      const avg = sum / count; const spent = sum; sum = count = 0;
      if (avg > 30) { calm = 0; if (ratio > .75) setRatio(Math.max(.75, ratio * (avg > 60 ? .5 : .7))); }
      else if (ratio < full && avg < 20 && tries < 3) { calm += spent; if (calm > 8000) { calm = 0; tries++; setRatio(Math.min(full, ratio * 1.5)); } }
    };
    const born = performance.now();

    const clock = new THREE.Clock();
    const tick = (now = performance.now()) => {
      raf = requestAnimationFrame(tick);
      if (!visible) { prev = 0; return; }
      pace(now);
      const dt = Math.min(clock.getDelta(), .05), time = clock.elapsedTime;
      cur += (target - cur) * (1 - Math.exp(-dt * 4));
      const idx = Math.round(cur); if (idx !== last) { last = idx; setActive(idx); }
      par.lerp(parT, 1 - Math.exp(-dt * 3));
      dolly += (dollyT - dolly) * (1 - Math.exp(-dt * 3));

      // Gallery line: the active book stands forward and center-right, the rest step back to each side
      const cx = phone ? 0 : 2.2, step = phone ? 2.9 : 2.5;
      books.forEach((g, i) => {
        const d = i - cur, ad = Math.abs(d), sg = Math.sign(d);
        const front = clamp(1 - ad);
        g.visible = d > -1.6 && d < 4.5;
        const past = clamp(-d); // books already seen slide away behind, never under the text
        g.position.set(cx + d * step * (ad < 1 ? 1 : .75 + .25 / ad) + sg * (1 - front) * .6, Math.sin(time * .7 + i) * .05 + (phone ? 1.35 - (1 - dolly) * .3 : 0), -Math.min(ad, 3) * 1.6 - past * (narrow ? 15 : 4) - (phone ? 2.6 : 0));
        g.rotation.set(0, -sg * Math.min(ad, 1) * .62 - par.x * .2 * front, 0);
        const hv = i === hover ? 1 : 0;
        const mt = i === magic.i ? Math.max(0, 1 - (performance.now() - magic.t) / 700) : 0; const pop = Math.sin(mt * Math.PI) * .22;
        g.scale.setScalar((.82 + front * .28) * (1 + hv * .04 + pop)); if (mt > 0) g.rotation.y += Math.sin(mt * Math.PI * 2) * .35;
        (g.userData.aura as THREE.Sprite).material.opacity = front * .6 + hv * .15;
      });
      floor.position.x = phone ? 0 : 2.2;

      for (let i = 0; i < EM; i++) { pos[i * 3 + 1] += spd[i] * dt; if (pos[i * 3 + 1] > 9) pos[i * 3 + 1] = -5; }
      eg.attributes.position.needsUpdate = true;

      cam.position.set(par.x * .6, .25 - par.y * .35, phone ? 12 - dolly * 1.5 : 9.7 - dolly * 1.5);
      cam.lookAt(phone ? 0 : 1.2, phone ? .4 : 0, -1);
      renderer.render(scene, cam);
    };
    tick();

    return () => {
      canvas.removeEventListener('pointermove', onMove); canvas.removeEventListener('pointerdown', onDown); canvas.removeEventListener('pointerup', onUp); canvas.removeEventListener('pointercancel', onCancel);
      cancelAnimationFrame(raf); io.disconnect(); removeEventListener('resize', resize); removeEventListener('scroll', onScroll);
      renderer.dispose();
    };
  }, [go, shelves, n]);

  const panel = open !== null && (
    <RevealScene series={shelves[open].name} seriesNo={open + 1} start={0} from={null} onClose={() => setOpen(null)}
      books={shelves[open].books.map((x, k) => ({ id: x.id, slug: x.slug, title: x.title, number: k + 1 }))} />
  );

  if (!ok) return (
    <section className="film-static">
      <p className="film-kicker">Apex Flow Publishing House</p>
      <h1>{total} books. Twelve series. One life to build.</h1>
      <a className="film-cta" href="#start-here">Help me choose a book</a>
      <div className="film-final-list">{shelves.map((s, i) => <button key={s.slug} type="button" onClick={() => setOpen(i)}>{s.name}</button>)}</div>
      {panel}
    </section>
  );

  const s = shelves[active] ?? shelves[0];
  return (
    <section ref={host} className="film" aria-label="The Spiker Library">
      <div className="film-pin">
        <canvas ref={canvasRef} className="film-canvas" aria-hidden="true" />
        <div className="film-vignette" aria-hidden="true" />
        <div className={'film-copy' + (intro ? ' is-intro' : '')}>
          <div className="film-intro">
            <p className="film-kicker">Apex Flow Publishing House</p>
            <h1>{total} books.<br /><em>Twelve series.</em><br />One life to build.</h1>
            <p className="film-sub">Explore Brian Spiker’s 90-day guides to habits, focus and resilience.</p>
            <a className="film-cta" href="#start-here">Help me choose a book</a>
          </div>
          <div className="film-series" key={active}>
            <span className="film-num">Series {String(active + 1).padStart(2, '0')} / {n}</span>
            <h2>{s.name}</h2>
            <p>{s.books.length} books</p>
            <button type="button" className="film-cta" onClick={() => setOpen(active)}>Open the series</button>
          </div>
        </div>
        <nav className="film-dots" aria-label="Series">
          {shelves.map((x, i) => <button key={x.slug} type="button" aria-label={x.name} aria-current={i === active} onClick={() => setOpen(i)} />)}
        </nav>
        {panel}
      </div>
    </section>
  );
}
