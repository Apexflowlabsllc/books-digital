import { ArrowDown, ArrowRight } from 'lucide-react';
import type { CSSProperties } from 'react';
import { jacket, shelves, subjects, titles, type LibraryBook } from '@/lib/library';
import { BookFilm } from './BookFilm';
import { LampShelves } from './LampShelves';
import { CHRISTMAS_OFFERS, christmasActive } from '@/lib/christmas';
import './bookstore.css';

const booksByShelf = shelves.map((_, index) => titles
  .filter((book) => book.shelf === index)
  .sort((a, b) => a.number - b.number));

const displayBooks = [
  { book: booksByShelf[2][0], position: 'far-left' },
  { book: booksByShelf[1][0], position: 'left' },
  { book: booksByShelf[3][0], position: 'far-right' },
  { book: booksByShelf[10][1], position: 'right' },
  { book: booksByShelf[0][0], position: 'center' },
];

function HeroBook({ book, position }: { book: LibraryBook; position: string }) {
  const focus = position === 'center';
  return (
    <div className={'bs-object bs-object-' + position} style={{ '--binding': shelves[book.shelf].accent } as CSSProperties}>
      <div className="bs-volume">
        <img className="bs-front" src={jacket(book, focus ? 480 : 240)} alt=""
          width={focus ? 480 : 240} height={focus ? 768 : 384}
          fetchPriority={focus ? 'high' : 'low'} decoding="async" />
        <div className="bs-pages" />
        <div className="bs-binding" />
        <div className="bs-top-edge" />
        <div className="bs-back-edge" />
      </div>
    </div>
  );
}

export function Bookstore() {
  return (
    <div className="bs">
      <BookFilm total={titles.length} shelves={shelves.map((s, i) => ({ name: s.name, slug: s.slug, accent: s.accent, first: booksByShelf[i][0].id, books: booksByShelf[i].map((b) => ({ id: b.id, slug: b.slug, title: b.title })) }))} />

      <section className="sys" aria-labelledby="sys-t">
        <p className="hiw-kicker">The system</p>
        <h2 id="sys-t">Every book is a <em>90-day course.</em></h2>
        <div className="sys-row">
          <div><strong>Read the truth</strong><p>Part One tells you why the problem keeps winning. Straight, no fluff.</p></div>
          <div><strong>One thing a day</strong><p>Part Two: Day 1 to Day 90. One small action, then you stop.</p></div>
          <div><strong>Ninety days of proof</strong><p>Your brain stops trusting promises. It trusts receipts. You hand it ninety.</p></div>
        </div>
        <a className="film-cta" href="/how-it-works">How the system works</a>
      </section>
      <section className="deals" aria-labelledby="deals-t">
        <div className="deals-head">
          <p className="film-kicker">{christmasActive() ? 'Christmas sale · ends Dec 26' : 'Bundles'}</p>
          <h2 id="deals-t">Get the whole shelf.<br /><em>Pay for less of it.</em></h2>
        </div>
        <ul className="deals-grid">
          {CHRISTMAS_OFFERS.map((o, i) => (
            <li key={o.id} className={o.id === 'the-twelve' ? 'is-hot' : ''} style={{ ['--i' as string]: i }}>
              {o.id === 'the-twelve' && <span className="deals-badge">Most books per dollar</span>}
              <span className="deals-ed">{o.edition}</span>
              <h3>{o.name}</h3>
              <p className="deals-price">${(o.cents / 100).toFixed(2)}</p>
              <p>{o.description}</p>
              <a className="film-cta" href="/christmas">Get it</a>
            </li>
          ))}
        </ul>
      </section>

      <div className="bs-bound bs-library-head" id="series-shelves">
        <h2>The shelves</h2>
        <div className="bs-library-links">
          <a href="/books">Search books <ArrowRight size={17} aria-hidden="true" /></a>
        </div>
      </div>
      <nav className="bs-jump" aria-label="Jump to a series">
        <ul className="bs-bound">
          {shelves.map((shelf) => (
            <li key={shelf.slug}>
              <a href={'#' + shelf.slug} style={{ '--accent': shelf.accent } as CSSProperties}>
                {shelf.name}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <LampShelves shelves={shelves.map((shelf, index) => ({ name: shelf.name, slug: shelf.slug, label: subjects[index].label, books: booksByShelf[index].map((b) => {
        const [lead, rest = ''] = b.description.split('\n\nInside this book:');
        return { id: b.id, slug: b.slug, title: b.title, subtitle: b.subtitle.replace(/\uFFFD/g, '\u2019'), number: b.number, blurb: lead.trim(),
          inside: rest.split('\n').filter((l) => l.startsWith('- ')).map((l) => l.slice(2)).slice(0, 5) };
      }) }))} />
    </div>
  );
}
