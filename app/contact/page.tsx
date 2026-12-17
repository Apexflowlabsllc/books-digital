import { PageShell } from '@/components/PageShell';
import { Hero } from '@/components/Hero';
import { JsonLdSchema } from '@/components/JsonLdSchema';
import { getPageSeo } from '@/lib/api';
import { buildMetadata, fallbackPageSchema } from '@/lib/seo';
import { inquiryMailto, ORDERS_INBOX } from '@/lib/bundleOffers';

export const metadata = buildMetadata({
  title: 'Contact — Apex Flow Publishing House',
  description:
    'Reach Brian. Press, speaking, bulk orders, interview requests. Real inbox, real reply within 7 days.',
  path: '/contact',
});

export const revalidate = 3600;

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const seo = await getPageSeo('/contact');
  const query = await searchParams;
  const intent = typeof query.intent === 'string' ? query.intent : '';
  const clip = (value: string) => value.replace(/[\r\n<>]/g, ' ').replace(/\s+/g, ' ').slice(0, 120).trim();
  const series = typeof query.series === 'string' ? clip(query.series) : '';
  const book = typeof query.book === 'string' ? clip(query.book) : '';
  const bundleIntent = intent === 'series-bundle' || intent === 'academy-bundle' ? intent : null;

  return (
    <PageShell>
      <JsonLdSchema bundle={seo} fallback={fallbackPageSchema('/contact', 'Contact')} />

      <Hero
        eyebrow="Contact"
        title={
          <>
            Real inbox.
            <br />
            <span className="metallic-text">Real reply within 7 days.</span>
          </>
        }
        body="Press, speaking, bulk orders, interview requests, partnership inbounds. Choose the right inbox below — picking the wrong one just slows the reply."
      />

      {bundleIntent ? (
        <section className="container-x pb-4">
          <div className="border border-accent/40 bg-bg-subtle p-6">
            <p className="eyebrow mb-2 text-accent">Collection quote</p>
            <h2 className="font-display text-3xl text-ink">
              {bundleIntent === 'academy-bundle'
                ? 'Books + Apex Flow Academy learning bundle'
                : 'Complete topic / series bundle'}
            </h2>
            <p className="mt-3 max-w-2xl text-sm text-ink-dim">
              {series ? <>Topic or series: {series}. </> : null}
              {book ? <>Started from {book}. </> : null}
              There is no combined checkout price on this page. Email {ORDERS_INBOX} and the quote comes back
              from the same inbox as other collections.
            </p>
            <a href={inquiryMailto(bundleIntent, { seriesName: series, bookTitle: book })} className="cta-primary mt-6">
              <span>Email {ORDERS_INBOX}</span>
            </a>
          </div>
        </section>
      ) : null}

      <section className="container-x py-16">
        <div className="grid gap-5 md:grid-cols-2">
          <Card
            label="Press + interviews"
            email="press@apexflowlabs.com"
            body="Podcasts, magazines, podcasts-of-podcasts. Brian replies personally — usually within 72 hours. Please include the angle and the audience size."
          />
          <Card
            label="Bulk orders / corporate gifts"
            email="orders@apexflowlabs.com"
            body="50+ copies. Custom hardcover wraps via Printful. Tell us the quantity, the deadline, and the shipping country."
          />
          <Card
            label="Founder Edition follow-ups"
            email="founder@apexflowlabs.com"
            body="Already applied at /founder-edition and need to amend or follow up? This inbox routes straight to Brian."
          />
          <Card
            label="Support / fulfillment"
            email="support@apexflowlabs.com"
            body="Missing audiobook download, broken Pass access, refund? Backend support team — usually replies within 24 hours."
          />
        </div>
      </section>
    </PageShell>
  );
}

function Card({ label, email, body }: { label: string; email: string; body: string }) {
  return (
    <div className="border border-line bg-bg-subtle p-6">
      <p className="eyebrow mb-2">{label}</p>
      <a
        href={`mailto:${email}`}
        className="font-display text-2xl text-ink underline decoration-line underline-offset-4 hover:text-accent"
      >
        {email}
      </a>
      <p className="mt-3 text-sm text-ink-dim">{body}</p>
    </div>
  );
}
