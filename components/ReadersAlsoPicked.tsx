import { BookTile } from './BookTile';
import { familyDestination, type FamilyPlacement } from '@/lib/familyLinks';
import { reasonLabel, type RelatedPick, type RelatedVariant } from '@/lib/relatedBooks';

const LEDE: Record<RelatedVariant, string> = {
  book: 'The next title in this series, others on the same shelf, and the topic that pairs with it. Chosen from the catalog by series and subject.',
  category: 'Other books from the shelves that sit next to this one, so this page leads into the rest of the library.',
};

export function ReadersAlsoPicked({
  picks,
  variant,
  placement,
}: {
  picks: RelatedPick[];
  variant: RelatedVariant;
  placement: FamilyPlacement;
}) {
  if (picks.length < 3) return null;
  const shown = picks.slice(0, 4);
  const lukas = familyDestination('lukas-deans', placement);
  const lukasHref = lukas.links[0]?.href;

  return (
    <section aria-labelledby="readers-also-picked" className="container-x py-14">
      <div className="border-t border-line pt-10">
        <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-accent">From the catalog</p>
        <h2 id="readers-also-picked" className="mt-3 font-display text-3xl font-light text-ink md:text-4xl">
          Readers also picked / Next in this series
        </h2>
        <p className="mt-3 max-w-[66ch] text-sm leading-relaxed text-ink-dim">{LEDE[variant]}</p>
        <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4">
          {shown.map((pick) => (
            <li key={pick.book.slug}>
              <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.22em] text-accent">
                {reasonLabel(pick.reason, variant)}
              </p>
              <BookTile book={pick.book} />
            </li>
          ))}
        </ul>

        {lukasHref ? (
          <article className="mt-10 flex flex-col gap-4 border border-line bg-bg-subtle p-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-accent">Alongside these books</p>
              <h3 className="mt-2 font-display text-2xl text-ink">{lukas.name}</h3>
              <p className="mt-2 max-w-[54ch] text-sm leading-relaxed text-ink-dim">{lukas.detail}</p>
            </div>
            <a
              href={lukasHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center font-mono text-[11px] uppercase tracking-[0.14em] text-accent underline"
            >
              {lukas.links[0]?.label}
            </a>
          </article>
        ) : null}
      </div>
    </section>
  );
}
