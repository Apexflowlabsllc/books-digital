import { PageShell } from '@/components/PageShell';
import { Hero } from '@/components/Hero';
import { JsonLdSchema } from '@/components/JsonLdSchema';
import { getPageSeo } from '@/lib/api';
import { buildMetadata, fallbackPageSchema } from '@/lib/seo';

export const metadata = buildMetadata({
  title: 'Contact — Apex Flow Publishing House',
  description:
    'Contact Apex Flow Publishing House about press, speaking, bulk orders, the Founder Edition or order support.',
  path: '/contact',
});

export const revalidate = 3600;

export default async function ContactPage() {
  const seo = await getPageSeo('/contact');

  return (
    <PageShell>
      <JsonLdSchema bundle={seo} fallback={fallbackPageSchema('/contact', 'Contact')} />

      <Hero
        eyebrow="Contact"
        title="Contact Apex Flow Publishing House"
        body="Find the right address for interviews, bulk orders, Founder Edition applications and order support."
      />

      <section className="container-x py-16">
        <div className="grid gap-5 md:grid-cols-2">
          <Card
            label="Press + interviews"
            email="press@apexflowlabs.com"
            body="For press, podcast and speaking inquiries, include your topic, audience and deadline."
          />
          <Card
            label="Bulk orders / corporate gifts"
            email="orders@apexflowlabs.com"
            body="Include the titles, quantity, deadline and shipping country."
          />
          <Card
            label="Founder Edition follow-ups"
            email="founder@apexflowlabs.com"
            body="Use this address to update or follow up on a Founder Edition application."
          />
          <Card
            label="Support / fulfillment"
            email="support@apexflowlabs.com"
            body="For downloads, access or refund questions, include the email address used to order."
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
        className="font-display text-2xl text-ink underline decoration-line underline-offset-4 [overflow-wrap:anywhere] hover:text-accent"
      >
        {email}
      </a>
      <p className="mt-3 text-sm text-ink-dim">{body}</p>
    </div>
  );
}
