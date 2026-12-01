'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

export function RotatingBook() {
  const book = useRef<HTMLDivElement>(null);
  const frame = useRef(0);
  const drag = useRef<{ id: number; x: number; y: number } | null>(null);
  const pose = useRef({ x: 6, y: -28 });
  const [playing, setPlaying] = useState(false);

  const paint = useCallback(() => {
    if (frame.current) return;
    frame.current = requestAnimationFrame(() => {
      frame.current = 0;
      const { x, y } = pose.current;
      if (book.current) book.current.style.transform = 'rotateY(' + y + 'deg) rotateX(' + x + 'deg)';
    });
  }, []);

  useEffect(() => {
    const element = book.current;
    if (!element) return;

    const start = (event: PointerEvent) => {
      if (event.button !== 0 || !event.isPrimary) return;
      element.setPointerCapture(event.pointerId);
      element.dataset.turned = 'true';
      drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
      setPlaying(false);
    };

    function move(event: PointerEvent) {
      const previous = drag.current;
      if (!previous || previous.id !== event.pointerId) return;
      pose.current.y = (pose.current.y + (event.clientX - previous.x) * .45) % 360;
      pose.current.x = Math.max(-26, Math.min(26, pose.current.x - (event.clientY - previous.y) * .28));
      previous.x = event.clientX;
      previous.y = event.clientY;
      paint();
    }

    function stop(event: PointerEvent) {
      if (drag.current?.id === event.pointerId) drag.current = null;
    }

    element.addEventListener('pointerdown', start, { passive: true });
    element.addEventListener('pointermove', move, { passive: true });
    element.addEventListener('pointerup', stop, { passive: true });
    element.addEventListener('pointercancel', stop, { passive: true });
    element.addEventListener('lostpointercapture', stop, { passive: true });
    return () => {
      element.removeEventListener('pointerdown', start);
      element.removeEventListener('pointermove', move);
      element.removeEventListener('pointerup', stop);
      element.removeEventListener('pointercancel', stop);
      element.removeEventListener('lostpointercapture', stop);
      cancelAnimationFrame(frame.current);
      frame.current = 0;
    };
  }, [paint]);

  return (
    <figure className="book-stage">
      <div
        ref={book}
        className={playing ? 'book3d book3d-playing' : 'book3d'}
        tabIndex={0}
        role="group"
        aria-label="The Discipline Blueprint. Use the left and right arrow keys to turn the book."
        onKeyDown={(event) => {
          if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
          event.preventDefault();
          event.currentTarget.dataset.turned = 'true';
          setPlaying(false);
          pose.current.y = (pose.current.y + (event.key === 'ArrowRight' ? 12 : -12)) % 360;
          paint();
        }}
      >
        <div className="face f-back" aria-hidden />
        <div className="face f-spine" aria-hidden />
        <div className="face f-pages" aria-hidden />
        <div className="face f-front">
          <img
            alt="The Discipline Blueprint cover"
            src="/discipline-front-600.webp"
            srcSet="/discipline-front-240.webp 240w, /discipline-front-440.webp 440w, /discipline-front-600.webp 600w"
            sizes="(min-width: 768px) 286px, min(210px, 54vw)"
            width={600}
            height={906}
            fetchPriority="high"
            draggable={false}
          />
        </div>
      </div>
      <figcaption className="cover-controls flex flex-wrap items-center justify-center gap-x-4 gap-y-1 pt-4">
        <span className="text-xs text-ink-dim">Grab it · drag to turn</span>
        <button
          type="button"
          className="cover-motion-control min-h-11 text-xs text-accent underline"
          onClick={() => {
            if (!playing) book.current?.style.removeProperty('transform');
            setPlaying(!playing);
          }}
        >
          {playing ? 'Pause cover motion' : 'Play cover motion'}
        </button>
      </figcaption>
      <noscript>
        <style>{'.cover-controls { display: none }'}</style>
      </noscript>
    </figure>
  );
}
