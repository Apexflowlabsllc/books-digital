import { ArrowDown, ArrowRight } from 'lucide-react';
import type { CSSProperties } from 'react';
import { findTitle, jacket, shelves, subjects, titles, type LibraryBook } from '@/lib/library';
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

const startingPoints = [
  ['show-up-anyway', 'I keep putting off the first step.'],
  ['the-5am-tax', 'I wake up tired and spend the morning catching up.'],
  ['quit-negotiating-with-yourself', 'I spend more time debating a task than doing it.'],
] as const;

function StartHere() {
  return (
    <section className="bs-start bs-bound" id="start-here" aria-labelledby="bs-start-title" tabIndex={-1}>
      <p className="film-kicker">Start here · Brian Spiker</p>
      <h2 id="bs-start-title">Which part of your day gets away from you?</h2>
      <ul>
        {startingPoints.map(([slug, prompt]) => {
          const book = findTitle(slug);
          if (!book) throw new Error('Missing featured title ' + slug);
          return (
            <li key={slug}>
              <a href={'/books/' + slug} data-track="featured_book">
                <img src={jacket(book, 240)} alt="" width={240} height={384} loading="lazy" decoding="async" />
                <div>
                  <p>{prompt}</p>
                  <h3>{book.title}</h3>
                  <span>See the book <ArrowRight size={16} aria-hidden="true" /></span>
                </div>
              </a>
            </li>
          );
        })}
      </ul>
      <a className="bs-start-all" href="/books">Browse all {titles.length} books <ArrowRight size={17} aria-hidden="true" /></a>
    </section>
  );
}

export function Bookstore() {
  return (
    <div className="bs">
      <BookFilm total={titles.length} shelves={shelves.map((s, i) => ({ name: s.name, slug: s.slug, accent: s.accent, first: booksByShelf[i][0].id, books: booksByShelf[i].map((b) => ({ id: b.id, slug: b.slug, title: b.title })) }))} />

      <StartHere />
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

      <LampShelves shelves={shelves.map((shelf, index) => ({ name: shelf.name, slug: shelf.slug, label: subjects[index].label, books: booksByShelf[index].map((b) => ({ id: b.id, slug: b.slug, title: b.title, number: b.number })) }))} />
    </div>
  );
}
