'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { Play, Pause, Volume2, Lock } from 'lucide-react';
import { cn, formatDurationFromSeconds } from '@/lib/utils';

interface AudioPlayerProps {
  src: string;
  title: string;
  description?: string;
  variant?: 'sample' | 'full';
  className?: string;
  // When set, the player auto-pauses at this position and refuses to
  // seek past it. Used to gate the paid audiobook to a free 30-sec
  // preview while still streaming the real MP3 (the backend will
  // eventually serve a true preview-only endpoint; this is the
  // browser-side cap until then).
  previewMaxSeconds?: number;
  // Required when previewMaxSeconds is set. Renders after the preview
  // ends; this is the "now go pay" path.
  previewCta?: { href: string; label: string };
}

export function AudioPlayer({
  src,
  title,
  description,
  variant = 'sample',
  className,
  previewMaxSeconds,
  previewCta,
}: AudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);
  const [sampleEnded, setSampleEnded] = useState(false);
  const [errored, setErrored] = useState(false);

  // The effective ceiling for scrubbing/progress. Falls back to the
  // file's natural duration when no preview cap is set.
  const ceiling =
    previewMaxSeconds !== undefined
      ? Math.min(previewMaxSeconds, duration || previewMaxSeconds)
      : duration;

  function updatePosition(el: HTMLAudioElement) {
    if (previewMaxSeconds !== undefined && el.currentTime >= previewMaxSeconds) {
      el.pause();
      if (el.currentTime > previewMaxSeconds) el.currentTime = previewMaxSeconds;
      setPosition(previewMaxSeconds);
      setSampleEnded(true);
      return;
    }
    setPosition(el.currentTime);
  }

  async function toggle() {
    const el = audioRef.current;
    if (!el) return;
    if (!el.paused) {
      el.pause();
      return;
    }
    if (sampleEnded || el.ended) {
      el.currentTime = 0;
      setPosition(0);
      setSampleEnded(false);
    }
    setErrored(false);
    if (el.error) el.load();

    try {
      await el.play();
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'AbortError')) setErrored(true);
    }
  }

  function seek(e: React.ChangeEvent<HTMLInputElement>) {
    const el = audioRef.current;
    if (!el || el.readyState < 1 || ceiling <= 0) return;
    const next = Math.min(Number(e.target.value), ceiling);
    el.currentTime = next;
    setPosition(next);
    if (previewMaxSeconds !== undefined && next < previewMaxSeconds) {
      setSampleEnded(false);
    }
  }

  return (
    <div className={cn('flex min-w-0 flex-col gap-3', className)}>
      <div
        className={cn(
          'audio-enhanced flex min-w-0 items-start gap-3 border border-line bg-bg-subtle p-4',
          variant === 'full' && 'bg-bg-raised',
        )}
        role="region"
        aria-label={title}
      >
        <audio
          ref={audioRef}
          src={src}
          preload="none"
          onDurationChange={(event) => {
            const seconds = event.currentTarget.duration;
            setDuration(Number.isFinite(seconds) ? seconds : 0);
          }}
          onTimeUpdate={(event) => updatePosition(event.currentTarget)}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onEnded={() => setPlaying(false)}
          onError={() => { setPlaying(false); setErrored(true); }}
        />

        <button
          type="button"
          onClick={toggle}
          className="flex h-12 w-12 shrink-0 items-center justify-center border border-accent text-accent transition-colors hover:bg-accent hover:text-bg"
          aria-label={playing ? 'Pause' : 'Play'}
        >
          {playing ? <Pause className="h-5 w-5" aria-hidden /> : <Play className="h-5 w-5" aria-hidden />}
        </button>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm text-ink">{title}</p>
          {description ? <p className="truncate text-xs text-ink-dim">{description}</p> : null}

          <div className="mt-1 grid min-w-0 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:gap-3">
            <input
              type="range"
              min={0}
              max={ceiling || 1}
              step={1}
              value={Math.min(position, ceiling)}
              disabled={duration <= 0}
              onChange={seek}
              aria-label="Seek"
              aria-valuetext={formatDurationFromSeconds(position)}
              className="h-11 w-full min-w-0 accent-accent disabled:opacity-60"
            />
            <span className="whitespace-nowrap font-mono text-xs text-ink-mute">
              {formatDurationFromSeconds(position)} / {formatDurationFromSeconds(ceiling)}
            </span>
          </div>
        </div>

        <Volume2 className="hidden h-4 w-4 shrink-0 text-ink-mute md:block" aria-hidden />
      </div>

      <noscript>
        <style>{'.audio-enhanced { display: none }'}</style>
        {previewMaxSeconds === undefined ? (
          <audio src={src} preload="none" controls className="w-full" aria-label={title} />
        ) : (
          <p className="text-sm text-ink-dim">Enable JavaScript to play this preview.</p>
        )}
      </noscript>
      {errored && <p role="alert" className="text-sm text-ink-dim">Audio could not play. Try again.</p>}

      {sampleEnded && previewCta ? (
        <div className="flex items-start gap-3 border border-accent/40 bg-bg-subtle p-4 text-sm">
          <Lock className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden />
          <div className="flex-1">
            <p className="text-ink">
              Sample ends here.
            </p>
            <Link href={previewCta.href} className="cta-primary mt-3 inline-flex">
              <span>{previewCta.label}</span>
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}
