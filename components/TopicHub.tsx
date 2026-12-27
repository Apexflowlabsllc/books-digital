import { BookGrid } from '@/components/library/LibraryCards';
import { KIDS_BOOKS, KIDS_SITE } from '@/lib/kidsCatalog';
import { shelves } from '@/lib/library';
import { booksForHub, hubSiblings, kidsReadingRows, readingGuideRows, seriesComparisonRows, type TopicHub as TopicHubData } from '@/lib/topicHubs';

export function TopicHub({ hub }: { hub: TopicHubData }) {
  const books = booksForHub(hub);
  const siblings = hubSiblings(hub.slug, 8);
  const comparison = hub.kind === 'catalog'
    ? {
        caption: '2027 series comparison for the Brian Spiker self-help catalog',
        columns: ['Series', 'Reader problem', 'Start here', 'Books', 'Ebook stores'],
        rows: seriesComparisonRows(),
      }
    : hub.kind === 'kids'
      ? {
          caption: 'Luke and Theros reading guide from the official Apex Flow Kids catalog',
          columns: ['Order', 'Title', 'Age', 'What the story covers'],
          rows: kidsReadingRows(),
        }
      : {
          caption: `${hub.name}: first 12 titles. Full list below.`,
          columns: ['Series no.', 'Title', 'Series', 'Subtitle'],
          rows: readingGuideRows(books, 12),
        };

  return (
    <>
      <section className="af-wrap af-index-hero">
        <a className="af-text-link" href="/guides">All 2027 topic hubs</a>
        <p className="af-kicker">2027 topic hub · {hub.keyword}</p>
        <h1>{hub.name}</h1>
        <h2 className="af-hub-question">{hub.question}</h2>
        <p id="hub-answer" className="af-hub-answer">{hub.answer}</p>
        <p>{hub.description}</p>
      </section>

      <section className="af-wrap af-hub-table-wrap" aria-labelledby="hub-table">
        <h2 id="hub-table">{hub.kind === 'catalog' ? 'Series comparison' : 'Reading guide'}</h2>
        <div className="af-hub-table-scroll">
          <table className="af-hub-table">
            <caption>{comparison.caption}</caption>
            <thead>
              <tr>{comparison.columns.map((column) => <th key={column} scope="col">{column}</th>)}</tr>
            </thead>
            <tbody>
              {hub.kind === 'kids'
                ? KIDS_BOOKS.map((book, index) => (
                    <tr key={book.slug}>
                      <th scope="row">{index + 1}</th>
                      <td><a href={book.url}>{book.title}</a></td>
                      <td>Age {book.age}</td>
                      <td>{book.description.split('. ')[0]}.</td>
                    </tr>
                  ))
                : hub.kind === 'catalog'
                  ? comparison.rows.map((row) => (
                      <tr key={row.join('|')}>
                        {row.map((cell, index) => index === 0 ? <th key={cell} scope="row">{cell}</th> : <td key={cell}>{cell}</td>)}
                      </tr>
                    ))
                  : books.slice(0, 12).map((book) => (
                      <tr key={book.slug}>
                        <th scope="row">{book.number}</th>
                        <td><a href={'/books/' + book.slug}>{book.title}</a></td>
                        <td>{shelves[book.shelf].name}</td>
                        <td>{book.subtitle || '90-day guide'}</td>
                      </tr>
                    ))}
            </tbody>
          </table>
        </div>
      </section>

      {hub.kind === 'kids' ? (
        <section className="af-wrap af-results" aria-labelledby="kids-books">
          <h2 id="kids-books">Luke and Theros storybooks open now</h2>
          <p>
            These 63 titles come from the official Apex Flow Kids catalog at{' '}
            <a href={KIDS_SITE}>kids.apexflowlabs.com</a>. Open a title for the current store options on that site.
          </p>
          <ul className="af-hub-kids">
            {KIDS_BOOKS.map((book) => (
              <li key={book.slug}>
                <a href={book.url}>
                  <strong>{book.title}</strong>
                  <span>Age {book.age}</span>
                  <p>{book.description}</p>
                </a>
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <section className="af-wrap af-results" aria-labelledby="hub-books">
          <h2 id="hub-books">{books.length} verified {books.length === 1 ? 'book' : 'books'}</h2>
          <BookGrid books={books} />
        </section>
      )}

      <section className="af-wrap af-results" aria-labelledby="hub-faq">
        <h2 id="hub-faq">Questions this hub answers</h2>
        <dl className="af-faq">
          {hub.faqs.map(({ q, a }) => (
            <div key={q}><dt>{q}</dt><dd>{a}</dd></div>
          ))}
        </dl>
      </section>

      <section className="af-wrap af-results" aria-labelledby="hub-more">
        <h2 id="hub-more">More 2027 topic hubs</h2>
        <ul className="af-series-index">
          {siblings.map((sibling) => (
            <li key={sibling.slug}>
              <a className="af-topic-card" href={'/books/' + sibling.slug}>
                <h3>{sibling.name}</h3>
                <p>{sibling.description}</p>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
