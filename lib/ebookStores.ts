import { retailersForBook } from './bookEditions';
import { isbnsForBookId } from './isbn';
import { usd, type LibraryBook } from './library';

// The click name the site counter records for a store link, e.g. apple_books_buy.
export function storeTrackId(name: string) {
  return name.toLowerCase().replace(/\s+/g, '_') + '_buy';
}

export function ebookStores(book: LibraryBook) {
  const sellers = retailersForBook({ ebook_isbn: isbnsForBookId(book.id).ebook });
  const price = sellers[0]?.price;
  return {
    stores: sellers.map(({ name, url }) => ({ name, url })),
    price: price == null ? '' : usd.format(price),
  };
}
