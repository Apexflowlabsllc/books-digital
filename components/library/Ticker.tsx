'use client';
import { useEffect, useState } from 'react';

// Top bar: a motivational line, then a joke, back to back. Shuffled per visit, no repeats.
export function Ticker() {
  const [line, setLine] = useState<{ t: string; kind: 'quote' | 'joke' } | null>(null);
  useEffect(() => {
    let timer = 0, alive = true;
    fetch('/ticker.json').then((r) => r.json()).then(({ quotes, jokes }: { quotes: string[]; jokes: string[] }) => {
      if (!alive) return;
      const shuffle = (a: string[]) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
      let q = shuffle(quotes), j = shuffle(jokes), qi = 0, ji = 0, n = 0;
      const next = () => {
        const joke = n++ % 2 === 1;
        if (joke) { if (ji >= j.length) { j = shuffle(jokes); ji = 0; } setLine({ t: j[ji++], kind: 'joke' }); }
        else { if (qi >= q.length) { q = shuffle(quotes); qi = 0; } setLine({ t: q[qi++], kind: 'quote' }); }
        timer = window.setTimeout(next, joke ? 8000 : 6000);
      };
      next();
    }).catch(() => {});
    return () => { alive = false; clearTimeout(timer); };
  }, []);
  return (
    <div className="tk" role="marquee" aria-live="off">
      <span className="tk-tag">{line?.kind === 'joke' ? 'Laugh' : 'Fuel'}</span>
      <p key={line?.t} className="tk-line">{line?.t ?? 'Small wins stack.'}</p>
    </div>
  );
}
