import order from './reading-order.json';
import { findTitle } from './library';
import media from './book-media.json';

const epoch = Date.UTC(2026, 11, 15);
const pacific = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/Los_Angeles', year: 'numeric', month: 'numeric', day: 'numeric',
});
export function dailyReading(now = new Date()) {
  const parts = Object.fromEntries(pacific.formatToParts(now).map(p => [p.type, Number(p.value)]));
  const days = Math.max(0, Math.floor((Date.UTC(parts.year, parts.month - 1, parts.day) - epoch) / 86400000));
  const index = days % order.length;
  const book = findTitle(order[index]);
  if (!book) throw new Error('Unmatched daily reading');
  return { book, slot: index + 1, cycle: Math.floor(days / order.length) + 1 };
}

export type Film = {
  kind: 'cartoon' | 'explainer' | 'podcast';
  title: string;
  src: string;
  poster?: string;
  vtt: string;
  transcript: string;
  seconds: number;
  date: string;
  sha256: string;
};
const library = media as Record<string, Film[]>;
// Release imports contain only checksum-verified approved assets on our own site.
export function filmsFor(id: string): Film[] {
  if (!/^s\d{2}_b\d{2}$/.test(id)) return [];
  const base = '/book-media/' + id + '/';
  function allowed(path: string, pattern: RegExp) {
    return path.startsWith(base) && pattern.test(path.slice(base.length));
  }
  return (library[id] ?? []).filter(v =>
    ['cartoon','explainer','podcast'].includes(v.kind) &&
    /^[a-f0-9]{64}$/.test(v.sha256) &&
    allowed(v.src, /^[a-z0-9-]+\.(mp4|m4a|mp3)$/) &&
    allowed(v.vtt, /^[a-z0-9-]+\.vtt$/) &&
    (!v.poster || allowed(v.poster, /^[a-z0-9-]+\.(jpg|webp)$/)) &&
    (v.kind === 'podcast' || (v.src.endsWith('.mp4') && !!v.poster)) &&
    v.transcript.trim().length > 0 && v.seconds > 0 &&
    (v.kind !== 'explainer' || Math.abs(v.seconds - 45) <= 0.05)
  ).sort((a,b) => b.date.localeCompare(a.date));
}
export function releasedEpisodes() {
  return order.flatMap(slug => {
    const book = findTitle(slug);
    return book ? filmsFor(book.id).filter(v => v.kind === 'podcast').map(v => ({book, episode:v})) : [];
  }).sort((a,b) => b.episode.date.localeCompare(a.episode.date));
}
