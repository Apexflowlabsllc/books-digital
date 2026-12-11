'use client';

import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';

export function ShelfRow({ name, id, count, children }: {
  name: string;
  id: string;
  count: number;
  children: ReactNode;
}) {
  const row = useRef<HTMLUListElement>(null);
  const [range, setRange] = useState({ first: 1, last: 1 });

  useEffect(() => {
    const list = row.current;
    if (!list) return;

    const measure = () => {
      const [first, second] = Array.from(list.children).slice(0, 2) as HTMLElement[];
      if (!first || !second || !list.clientWidth || list.scrollWidth <= list.clientWidth) return;
      const step = second.offsetLeft - first.offsetLeft;
      if (!step) return;
      const end = list.scrollLeft + list.clientWidth + 2;
      const position = Math.min(count, Math.ceil((list.scrollLeft - 2) / step) + 1);
      const last = Math.min(count, Math.floor((end - first.offsetWidth) / step) + 1);
      setRange((current) => current.first === position && current.last === last
        ? current : { first: position, last: Math.max(position, last) });
    };

    const observer = new ResizeObserver(measure);
    observer.observe(list);
    list.addEventListener('scroll', measure, { passive: true });
    measure();
    return () => {
      observer.disconnect();
      list.removeEventListener('scroll', measure);
    };
  }, [count]);

  function move(direction: number) {
    const list = row.current;
    const first = list?.children[0] as HTMLElement | undefined;
    const second = list?.children[1] as HTMLElement | undefined;
    if (!list || !first || !second) return;

    const step = second.offsetLeft - first.offsetLeft;
    const visible = Math.max(1, range.last - range.first + 1);
    list.scrollTo({
      left: (range.first - 1 + direction * visible) * step,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
  }

  return (
    <>
      <ul ref={row} id={id} className="bs-row" aria-label={name + ' books'}>
        {children}
      </ul>
      <div className="bs-row-controls">
        <span>{range.first === range.last ? range.first : range.first + '–' + range.last} of {count}</span>
        <div>
          <button type="button" onClick={() => move(-1)} disabled={range.first === 1}
            aria-controls={id} aria-label={'Previous ' + name + ' books'}><ArrowLeft size={18} aria-hidden="true" /></button>
          <button type="button" onClick={() => move(1)} disabled={range.last === count}
            aria-controls={id} aria-label={'Next ' + name + ' books'}><ArrowRight size={18} aria-hidden="true" /></button>
        </div>
      </div>
    </>
  );
}
