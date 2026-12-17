import Link from 'next/link';
import { PageShell } from '@/components/PageShell';
import { Hero } from '@/components/Hero';
import { JsonLdSchema } from '@/components/JsonLdSchema';
import { ChristmasCollection } from '@/components/ChristmasCollection';
import { christmasActive } from '@/lib/christmas';
import { getPageSeo } from '@/lib/api';
import { buildMetadata, fallbackPageSchema } from '@/lib/seo';
import { BundleOffers } from '@/components/BundleOffers';
import { EcosystemCrossSell } from '@/components/EcosystemCrossSell';

export async function generateMetadata() {
  return buildMetadata({
    title: christmasActive() ? 'Christmas Book Bundles' : 'Series and Library Bundles',
    description: christmasActive()
      ? 'Shop Christmas ebook and audiobook bundles from Apex Flow Publishing House, including a three-book pick for $14.99.'
      : 'Explore the series and library from Apex Flow Publishing House.',
    path: '/bundles',
  });
}

export const dynamic = 'force-dynamic';

export default async function BundlesPage({
  searchParams,
}: {
  searchParams: Promise<{ series?: string }>;
}) {
  const active = christmasActive();
  const series = (await searchParams).series ?? '';
  const seo = await getPageSeo('/bundles');

  return (
    <PageShell>
      <JsonLdSchema bundle={seo} fallback={fallbackPageSchema('/bundles', 'Bundles')} />
      <Hero
        eyebrow="Bundles"
        title={active ? 'Christmas book bundles' : 'Series and library bundles'}
        body={active
          ? 'Give three ebooks, a full series, or the released library across all 12 series.'
          : 'Find your next series or contact us about a collection.'}
      />
      {active ? <ChristmasCollection path="/bundles" initialSeries={series} /> : (
        <BundleOffers
          placement="category"
          context={series ? { seriesSlug: series, seriesName: series } : undefined}
        />
      )}
      {active ? (
        <BundleOffers
          mode="academy"
          placement="category"
          context={series ? { seriesSlug: series } : undefined}
        />
      ) : null}
      <EcosystemCrossSell placement="category" />
      <section className="border-t border-line bg-bg-subtle">
        <div className="container-x py-16">
          <Link href="/founder-edition" className="flex flex-col gap-2 border border-accent/40 bg-bg p-8 transition-colors hover:border-accent">
            <p className="eyebrow text-accent">$9,999 tier</p>
            <p className="font-display text-2xl text-ink">Founder Edition →</p>
            <p className="text-sm text-ink-dim">Signed 636-book hardcover set and a one-hour call with Brian. Application only.</p>
          </Link>
        </div>
      </section>
    </PageShell>
  );
}
