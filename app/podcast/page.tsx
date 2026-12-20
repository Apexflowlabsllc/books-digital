import { redirect } from 'next/navigation';
import { LibraryShell } from '@/components/library/LibraryShell';
import { releasedEpisodes } from '@/lib/dailyReading';

export default function PodcastPage() {
  const episodes = releasedEpisodes();
  if (!episodes.length) redirect('/today');
  return <LibraryShell><section className="af-wrap af-index-hero">
    <p className="af-kicker">Brian Spiker · Book conversations</p>
    <h1>Listen to the series</h1>
    <ol>{episodes.map(({book,episode})=><li key={episode.sha256}>
      <a className="af-text-link" href={'/books/'+book.slug+'#episode-'+episode.sha256.slice(0,12)}>{episode.title} · {book.title}</a>
    </li>)}</ol>
  </section></LibraryShell>;
}
