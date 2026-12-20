// Magic burst: a flash of light, a gold shockwave ring and a fountain of sparkles and
// four-point stars from the touched book, then the book opens. One shared canvas, ~0.75s.
type P = { x: number; y: number; vx: number; vy: number; life: number; max: number; size: number; hue: number; star: boolean; spin: number };

export function magicBurst(x: number, y: number, then: () => void, el?: HTMLElement | null) {
  if (typeof window === 'undefined' || matchMedia('(prefers-reduced-motion: reduce)').matches) { then(); return; }
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const c = document.createElement('canvas');
  c.setAttribute('aria-hidden', 'true');
  Object.assign(c.style, { position: 'fixed', inset: '0', width: '100vw', height: '100vh', pointerEvents: 'none', zIndex: '9999' });
  c.width = innerWidth * dpr; c.height = innerHeight * dpr;
  document.body.appendChild(c);
  const g = c.getContext('2d')!; g.scale(dpr, dpr);
  if (el) { el.classList.add('is-magic'); setTimeout(() => el.classList.remove('is-magic'), 900); }
  navigator.vibrate?.(12);

  const ps: P[] = [];
  const add = (n: number, speed: number, star: number) => {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, s = speed * (.35 + Math.random() * .9);
      ps.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - speed * .35, life: 0, max: 45 + Math.random() * 40, size: 1.2 + Math.random() * 2.8, hue: 28 + Math.random() * 22, star: Math.random() < star, spin: Math.random() * 6 });
    }
  };
  add(110, 9, .18); add(40, 4, .5);

  const starPath = (r: number) => { g.beginPath(); for (let k = 0; k < 8; k++) { const rr = k % 2 ? r * .28 : r; const a = k * Math.PI / 4; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.closePath(); };
  let f = 0, opened = false, done = false;
  const open = () => { if (!opened) { opened = true; then(); } };
  setTimeout(open, 480); setTimeout(() => { done = true; c.remove(); }, 1700);
  const t0 = performance.now();
  const tick = () => {
    if (done) return;
    f = Math.round((performance.now() - t0) / 16.7);
    g.clearRect(0, 0, innerWidth, innerHeight);
    g.globalCompositeOperation = 'lighter';
    // light flash + expanding gold rings
    const t = Math.min(f / 34, 1);
    const flash = g.createRadialGradient(x, y, 0, x, y, 40 + t * 220);
    flash.addColorStop(0, `rgba(255,236,200,${.55 * (1 - t)})`); flash.addColorStop(1, 'rgba(255,170,80,0)');
    g.fillStyle = flash; g.fillRect(0, 0, innerWidth, innerHeight);
    for (const [d, w] of [[0, 3], [7, 1.5]] as const) {
      const tt = Math.max(0, Math.min((f - d) / 32, 1));
      if (tt > 0 && tt < 1) { g.strokeStyle = `rgba(255,210,140,${1 - tt})`; g.lineWidth = w * (1 - tt) + .5; g.beginPath(); g.arc(x, y, 10 + tt * 190, 0, Math.PI * 2); g.stroke(); }
    }
    for (const p of ps) {
      if (p.life++ > p.max) continue;
      p.vx *= .955; p.vy = p.vy * .955 + .12; p.x += p.vx; p.y += p.vy;
      const k = 1 - p.life / p.max, tw = .6 + .4 * Math.sin(p.life * .7 + p.spin);
      g.fillStyle = `hsla(${p.hue},100%,${70 + 20 * k}%,${k * tw})`;
      g.save(); g.translate(p.x, p.y);
      if (p.star) { g.rotate(p.spin + p.life * .05); starPath(p.size * 3.2 * (.5 + k)); g.fill(); }
      else { g.shadowBlur = 8; g.shadowColor = `hsla(${p.hue},100%,70%,1)`; g.beginPath(); g.arc(0, 0, p.size * k + .3, 0, Math.PI * 2); g.fill(); }
      g.restore();
    }
    if (f >= 29) open();
    if (f < 95) requestAnimationFrame(tick); else { done = true; c.remove(); }
  };
  requestAnimationFrame(tick);
}
