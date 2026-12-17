import { BundleOffers } from './BundleOffers';
import { EcosystemCrossSell } from './EcosystemCrossSell';
import { ReadersAlsoPicked } from './ReadersAlsoPicked';
import { getCatalog } from '@/lib/api';
import type { FamilyPlacement } from '@/lib/familyLinks';
import { pickCategoryBooks, pickRelatedBooks, type RelatedVariant } from '@/lib/relatedBooks';
import type { BookSummary } from '@/lib/types';

export async function CrossSellPair({
  placement,
  variant,
  anchor,
  focusSeries,
  excludeSlugs,
  seriesSlug,
  seriesName,
  bookTitle,
  catalogBooks,
}: {
  placement: FamilyPlacement;
  variant: RelatedVariant;
  anchor?: BookSummary;
  focusSeries?: string[];
  excludeSlugs?: string[];
  seriesSlug?: string;
  seriesName?: string;
  bookTitle?: string;
  /** Pass the catalog when the page already loaded it, so this does not fetch again. */
  catalogBooks?: BookSummary[];
}) {
  const books = catalogBooks ?? (await getCatalog())?.books ?? [];
  const excluded = new Set(excludeSlugs ?? []);
  const picks = anchor
    ? pickRelatedBooks(anchor, books.filter((book) => !excluded.has(book.slug) || book.slug === anchor.slug))
    : pickCategoryBooks(
        books.filter((book) => !excluded.has(book.slug)),
        focusSeries ?? [],
      );

  const context = {
    seriesSlug: seriesSlug ?? anchor?.series_slug,
    seriesName: seriesName ?? anchor?.series_name,
    bookTitle: bookTitle ?? anchor?.title,
  };

  return (
    <>
      <ReadersAlsoPicked picks={picks} variant={variant} placement={placement} />
      <EcosystemCrossSell placement={placement} />
      <BundleOffers context={context} placement={placement} />
    </>
  );
}
