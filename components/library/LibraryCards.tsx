import { ArrowRight } from 'lucide-react';
import { jacket, retailOffer, shelves, usd, type LibraryBook } from '@/lib/library';

export function Jacket({ book, sizes, priority = false }: { book: LibraryBook; sizes: string; priority?: boolean }) {
  return (
    // Catalog jackets are pre-sized WebP files with no image service.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className="af-jacket" src={jacket(book)} alt={priority ? book.title + ' cover' : ''}
      width={800} height={1280}
      srcSet={[240, 480, 800].map((width) => jacket(book, width as 240 | 480 | 800) + ' ' + width + 'w').join(', ')}
      sizes={sizes} fetchPriority={priority ? 'high' : undefined} loading={priority ? 'eager' : 'lazy'} decoding="async"
    />
  );
}

export function BookGrid({ books }: { books: readonly LibraryBook[] }) {
  return (
    <ul className="af-book-grid">
      {books.map((book) => {
        const offer = retailOffer(book);
        return (
          <li key={book.id}>
            <a className="af-book-card" href={'/books/' + book.slug}>
              <div className="af-card-art" style={{ '--shelf-color': shelves[book.shelf].accent } as React.CSSProperties}>
                <Jacket book={book} sizes="(max-width: 600px) 23vw, (max-width: 970px) 14vw, 134px" />
              </div>
              <div className="af-card-copy">
                <p>{shelves[book.shelf].name} · Book {book.number}</p>
                <h3>{book.title}</h3>
                <span>{offer?.price != null ? usd.format(offer.price) + ' ebook' : 'View book'} <ArrowRight size={17} aria-hidden="true" /></span>
              </div>
            </a>
          </li>
        );
      })}
    </ul>
  );
}
