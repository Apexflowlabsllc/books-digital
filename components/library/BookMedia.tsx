import { filmsFor, type Film } from '@/lib/dailyReading';

const labels = { cartoon: 'Cartoon', explainer: '45-second guide', podcast: 'Podcast' };
export function BookMedia({ id, title }: { id: string; title: string }) {
  const media = filmsFor(id);
  if (!media.length) return null;
  return <section className="af-book-media" id="watch" aria-label={'Watch and listen to ' + title}>
    {(['cartoon', 'explainer', 'podcast'] as const).map(kind => {
      const cuts = media.filter(m => m.kind === kind);
      if (!cuts.length) return null;
      return <div key={kind} id={kind}>
        <h2>{labels[kind]}</h2>
        {cuts.map((film: Film) => <article key={film.sha256} id={'episode-' + film.sha256.slice(0,12)}>
          <h3>{film.title}</h3>
          {film.src.endsWith('.mp4') ?
            <video controls playsInline preload="none" poster={film.poster} aria-label={film.title} src={film.src}>
              <track kind="captions" srcLang="en" label="English" src={film.vtt} default />
            </video> :
            <audio controls preload="none" aria-label={film.title} src={film.src} />}
          <details><summary>Read the transcript</summary><p>{film.transcript}</p></details>
          <a className="af-text-link" href="#ebook-stores" data-track={kind + '_to_stores'}>Get the book</a>
        </article>)}
        {kind === 'podcast' && <a href="/podcast">Browse podcast episodes</a>}
      </div>;
    })}
  </section>;
}
