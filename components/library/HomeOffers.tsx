import { openChristmasOffers } from '@/lib/christmas-catalog';
import { StartHereBuy } from './StartHereBuy';

// The bundle cards show only while a visitor can pay for them.
// At any other time the three starter books take their place.
export async function HomeOffers() {
  const open = await openChristmasOffers();
  if (!open.length) return <StartHereBuy variant="home" />;

  return (
    <section className="deals" aria-labelledby="deals-t">
      <div className="deals-head">
        <p className="film-kicker">Christmas sale · ends Dec 26</p>
        <h2 id="deals-t">Get the whole shelf.<br /><em>Pay for less of it.</em></h2>
      </div>
      <ul className="deals-grid">
        {open.map((o, i) => (
          <li key={o.id} className={o.id === 'the-twelve' ? 'is-hot' : ''} style={{ ['--i' as string]: i }}>
            {o.id === 'the-twelve' && <span className="deals-badge">Most books per dollar</span>}
            <span className="deals-ed">{o.edition}</span>
            <h3>{o.name}</h3>
            <p className="deals-price">${(o.cents / 100).toFixed(2)}</p>
            <p>{o.description}</p>
            <a className="film-cta" href={'/christmas#' + o.id}>Get it</a>
          </li>
        ))}
      </ul>
    </section>
  );
}
