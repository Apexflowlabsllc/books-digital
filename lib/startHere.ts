import { ebookStores } from './ebookStores';
import { findTitle } from './library';

// The three books the home page opens with.
export const startingPoints = [
  ['show-up-anyway', 'I keep putting off the first step.'],
  ['the-5am-tax', 'I wake up tired and spend the morning catching up.'],
  ['quit-negotiating-with-yourself', 'I spend more time debating a task than doing it.'],
] as const;

// Each starter book with its first store link and its listed ebook price.
export function starterBooks() {
  return startingPoints.map(([slug, prompt]) => {
    const book = findTitle(slug);
    if (!book) throw new Error('Missing featured title ' + slug);
    const { stores, price } = ebookStores(book);
    const store: { name: string; url: string } | undefined = stores[0];
    return { book, prompt, store, price };
  });
}
