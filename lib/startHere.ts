import { ebookStores } from './ebookStores';
import { findTitle } from './library';

// The three books the home page opens with.
export const startingPoints = [
  ['show-up-anyway', 'I keep putting off the first step.'],
  ['the-5am-tax', 'I wake up tired and spend the morning catching up.'],
  ['quit-negotiating-with-yourself', 'I spend more time debating a task than doing it.'],
] as const;

// Five more, one each from five other series, for the "Buy today" row on the home page.
export const buyTodayPicks = [
  ['stop-overthinking-now', 'My head keeps running the same decision in circles.'],
  ['rock-bottom-floor', 'I hit bottom and need a place to start.'],
  ['the-wealth-voice', 'I know what to do with money and still slip back.'],
  ['sleep-or-die', 'I keep trading sleep for one more scroll.'],
  ['the-connection-blueprint', 'We talk, but it never goes deep.'],
] as const;

// Each book with its first store link and its listed ebook price.
export function starterBooks(picks: readonly (readonly [string, string])[] = startingPoints) {
  return picks.map(([slug, prompt]) => {
    const book = findTitle(slug);
    if (!book) throw new Error('Missing featured title ' + slug);
    const { stores, price } = ebookStores(book);
    const store: { name: string; url: string } | undefined = stores[0];
    return { book, prompt, store, price };
  });
}
