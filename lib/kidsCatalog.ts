import catalog from './kids-catalog.json';

export type KidsBook = (typeof catalog.books)[number];

export const KIDS_CATALOG = catalog;
export const KIDS_BOOKS = catalog.books;
export const KIDS_SITE = catalog.site;
export const KIDS_SERIES = catalog.series;

export function kidsBooksForAge(age: number): KidsBook[] {
  return KIDS_BOOKS.filter((book) => book.age === age);
}
