import retailers from './store-links.json';
import { retailOffer, usd, type LibraryBook } from './library';

// The detail page and the sample reader must show the same individual ebook.
// Series selectors and physical editions have separate purchase paths.
export function ebookStores(book: LibraryBook) {
  const apple = retailOffer(book);
  const stores = [
    ...(apple ? [{ name: apple.name, url: apple.url }] : []),
    ...(retailers.books[book.id as keyof typeof retailers.books] ?? []),
  ];
  const price = apple?.price ?? (stores.some(s => s.name === 'Google Play') ? 6.99 : undefined);
  return { stores, price: price == null ? '' : usd.format(price) };
}
