import { LibraryShell } from '@/components/library/LibraryShell';
import { LANES, LANE_PAGES } from '@/lib/lanes';
import { buildMetadata } from '@/lib/seo';

export const metadata = buildMetadata({ title: 'Straight answers: what you typed, what it’s called, what to do', description: 'Every self-help problem two ways: the textbook name and the way people actually say it, each with a straight answer and a 90-day fix.', path: '/help' });

export default function HelpIndex() {
  return (
    <LibraryShell>
      <article className="enc-term">
        <h1>Straight answers</h1>
        <p className="enc-def">Say it however you say it. Every problem here has the textbook name and the way real people type it at 2am, a straight answer, one thing to do today, and the 90-day books built for it.</p>
        {LANES.map((l) => (
          <section key={l.key}><h2>{l.clinical}</h2>
            <ul className="enc-rel">{LANE_PAGES.filter((p) => p.lane === l).map((p) => <li key={p.slug}><a href={'/help/' + p.slug}>{p.query}</a></li>)}</ul>
          </section>))}
      </article>
    </LibraryShell>
  );
}
