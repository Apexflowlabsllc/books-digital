import Image from 'next/image';
import { HolidayBundleBuy } from './HolidayBundleBuy';
import { deliveryConfigured } from '@/lib/christmas-catalog';
import { christmasFiles } from '@/lib/christmas-storage';
import { holidayBookTitles, holidayBundleAvailable, holidayBundles } from '@/lib/holiday-bundles';

const groups = [
  ['gift', 'Gifts'],
  ['new-year', '90-day New Year resets'],
  ['problem', 'Shop by what you’re working on'],
  ['box-set', 'Full-series box sets'],
  ['starter', 'Series starter packs'],
  ['library', 'The complete library'],
] as const;
const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

export async function HolidayBundleCatalog() {
  const files = deliveryConfigured() ? await christmasFiles().catch(() => null) : null;
  const now = Date.now();
  const visible = holidayBundles.filter((bundle) => holidayBundleAvailable(bundle, now));

  return (
    <div className="container-x space-y-12 py-12">
      <nav aria-label="Ebook bundle sections" className="flex flex-wrap gap-x-5 gap-y-3">
        {groups.filter(([key]) => visible.some((bundle) => bundle.category === key))
          .map(([key, label]) => <a className="underline" href={`#${key}`} key={key}>{label}</a>)}
      </nav>
      {groups.map(([key, label]) => {
        const bundles = visible.filter((bundle) => bundle.category === key);
        if (!bundles.length) return null;
        return (
          <section id={key} key={key} className="scroll-mt-28" aria-label={label}>
            <h2 className="mb-5 font-display text-4xl">{label}</h2>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {bundles.map((bundle) => {
                const ready = bundle.bookIds.every((id) => files?.has(id + '.epub'));
                const price = currency.format(bundle.priceCents / 100);
                return (
                  <article id={bundle.id} key={bundle.id} className="scroll-mt-28 overflow-hidden border border-line bg-bg-subtle">
                    <Image src={bundle.coverPath} alt="" width={1500} height={1100} className="h-auto w-full" />
                    <div className="p-5">
                      <h3 className="font-display text-2xl">{bundle.name}</h3>
                      <p className="mt-2 text-ink-dim">{bundle.description}</p>
                      <p className="mt-3">
                        <strong>{price}</strong> · Save {currency.format(bundle.savingsCents / 100)} versus individual ebooks at $6.99 each
                      </p>
                      {bundle.giftCard && <p className="mt-2 text-sm">Includes a printable gift card and a private download link.</p>}
                      <details className="mt-3">
                        <summary className="cursor-pointer underline">{bundle.bookIds.length} EPUB ebooks</summary>
                        <ol className="mt-2 max-h-64 list-decimal overflow-y-auto pl-6">
                          {bundle.bookIds.map((id) => <li key={id}>{holidayBookTitles[id]}</li>)}
                        </ol>
                      </details>
                      {ready
                        ? <HolidayBundleBuy id={bundle.id} price={price} />
                        : <p className="mt-4 text-sm text-ink-dim">Checkout unavailable.</p>}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
