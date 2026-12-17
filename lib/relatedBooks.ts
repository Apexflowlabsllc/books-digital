import type { BookSummary } from './types';

// Book-to-book recommendations. Picks come from the catalog the page
// already has: the next number in the same series, another title on
// that shelf, a shared keyword, then the series that share a topic
// cluster with this one. No purchase counts, ratings, or "people also
// bought" claims — the labels say how the title was chosen.

export type RelatedReason = 'next-in-series' | 'same-series' | 'same-topic' | 'complementary';

export interface RelatedPick {
  book: BookSummary;
  reason: RelatedReason;
}

export type RelatedVariant = 'book' | 'category';

/** Series that already share a topic cluster, or sit on the adjacent shelf. */
export const COMPLEMENTARY_SERIES: Record<string, readonly string[]> = {
  'discipline-blueprint': ['unstoppable-blueprint', 'mind-reset-blueprint'],
  'unstoppable-blueprint': ['discipline-blueprint', 'warrior-blueprint'],
  'mind-reset-blueprint': ['nervous-system-blueprint', 'discipline-blueprint'],
  'nervous-system-blueprint': ['mind-reset-blueprint', 'connection-blueprint'],
  'comeback-blueprint': ['warrior-blueprint', 'mind-reset-blueprint'],
  'warrior-blueprint': ['comeback-blueprint', 'discipline-blueprint'],
  'success-blueprint': ['elite-blueprint', 'power-blueprint'],
  'elite-blueprint': ['success-blueprint', 'legend-blueprint'],
  'power-blueprint': ['success-blueprint', 'purpose-blueprint'],
  'connection-blueprint': ['purpose-blueprint', 'mind-reset-blueprint'],
  'purpose-blueprint': ['connection-blueprint', 'legend-blueprint'],
  'legend-blueprint': ['purpose-blueprint', 'elite-blueprint'],
};

const MAX_PICKS = 4;
const MIN_PICKS = 3;

export function isListedEdition(book: BookSummary): boolean {
  if (book.is_authentic === true) return true;
  return (book.formats ?? []).some((format) => format.available);
}

function listedRank(a: BookSummary, b: BookSummary): number {
  return Number(isListedEdition(b)) - Number(isListedEdition(a));
}

export function reasonLabel(reason: RelatedReason, variant: RelatedVariant): string {
  if (variant === 'category' && reason === 'complementary') return 'From the next shelf';
  switch (reason) {
    case 'next-in-series':
      return 'Next in this series';
    case 'same-series':
      return 'Same series';
    case 'same-topic':
      return 'Same topic';
    case 'complementary':
      return 'Pairs with this topic';
  }
}

export function pickRelatedBooks(anchor: BookSummary, catalog: BookSummary[], limit = MAX_PICKS): RelatedPick[] {
  const cap = Math.min(MAX_PICKS, Math.max(1, limit));
  const pool = catalog.filter((book) => book.slug && book.slug !== anchor.slug);
  const used = new Set<string>();
  const picks: RelatedPick[] = [];

  const push = (book: BookSummary | undefined, reason: RelatedReason) => {
    if (!book || used.has(book.slug) || picks.length >= cap) return;
    used.add(book.slug);
    picks.push({ book, reason });
  };

  const fill = (candidates: BookSummary[], reason: RelatedReason) => {
    const ordered = candidates
      .filter((book) => book.slug && !used.has(book.slug))
      .sort((a, b) => listedRank(a, b) || a.book_number - b.book_number || a.slug.localeCompare(b.slug));
    for (const book of ordered) {
      if (picks.length >= cap) break;
      push(book, reason);
    }
  };

  const same = pool.filter((book) => book.series_slug === anchor.series_slug);
  push(
    same.find((book) => book.book_number === anchor.book_number + 1),
    'next-in-series',
  );

  const sameRest = same
    .filter((book) => !used.has(book.slug))
    .sort(
      (a, b) =>
        listedRank(a, b) ||
        Math.abs(a.book_number - anchor.book_number) - Math.abs(b.book_number - anchor.book_number) ||
        a.book_number - b.book_number,
    );
  push(sameRest[0], 'same-series');

  const keyword = anchor.primary_keyword?.trim().toLowerCase();
  if (keyword) {
    const topical = pool
      .filter(
        (book) =>
          !used.has(book.slug) &&
          book.series_slug !== anchor.series_slug &&
          book.primary_keyword?.trim().toLowerCase() === keyword,
      )
      .sort((a, b) => listedRank(a, b) || a.book_number - b.book_number);
    push(topical[0], 'same-topic');
  }

  for (const slug of COMPLEMENTARY_SERIES[anchor.series_slug] ?? []) {
    if (picks.length >= cap) break;
    const starter = pool
      .filter((book) => book.series_slug === slug && !used.has(book.slug))
      .sort((a, b) => listedRank(a, b) || a.book_number - b.book_number)[0];
    push(starter, 'complementary');
  }

  if (picks.length < cap) {
    const slugs = COMPLEMENTARY_SERIES[anchor.series_slug] ?? [];
    fill(
      pool.filter((book) => slugs.includes(book.series_slug)),
      'complementary',
    );
  }
  if (picks.length < cap) fill(same, 'same-series');
  if (picks.length < Math.min(MIN_PICKS, cap)) fill(pool, 'same-topic');

  return picks.slice(0, cap);
}

/** Titles from the shelves next to the ones this page is already showing. */
export function pickCategoryBooks(
  catalog: BookSummary[],
  focusSeries: readonly string[],
  limit = MAX_PICKS,
): RelatedPick[] {
  const cap = Math.min(MAX_PICKS, Math.max(1, limit));
  const focus = new Set(focusSeries.filter(Boolean));
  const complementary: string[] = [];
  const seen = new Set<string>();
  for (const slug of focus) {
    for (const next of COMPLEMENTARY_SERIES[slug] ?? []) {
      if (focus.has(next) || seen.has(next)) continue;
      seen.add(next);
      complementary.push(next);
    }
  }

  const catalogSeries: string[] = [];
  for (const book of catalog) {
    if (!book.series_slug || focus.has(book.series_slug) || catalogSeries.includes(book.series_slug)) continue;
    catalogSeries.push(book.series_slug);
  }

  const shelves = (complementary.length ? complementary : catalogSeries).filter((slug) =>
    catalog.some((book) => book.series_slug === slug && !focus.has(book.series_slug)),
  );

  const used = new Set<string>();
  const picks: RelatedPick[] = [];
  const nextOn = (slug: string) =>
    catalog
      .filter((book) => book.series_slug === slug && book.slug && !used.has(book.slug) && !focus.has(book.series_slug))
      .sort((a, b) => listedRank(a, b) || a.book_number - b.book_number || a.slug.localeCompare(b.slug))[0];

  let guard = 0;
  while (picks.length < cap && guard < 8) {
    let added = false;
    for (const slug of shelves) {
      if (picks.length >= cap) break;
      const book = nextOn(slug);
      if (!book) continue;
      used.add(book.slug);
      picks.push({ book, reason: 'complementary' });
      added = true;
    }
    if (!added) break;
    guard += 1;
  }

  return picks;
}

export function pickShelfStarters(catalog: BookSummary[], limit = MAX_PICKS): RelatedPick[] {
  return pickCategoryBooks(catalog, [], limit);
}
