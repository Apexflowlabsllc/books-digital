import Script from 'next/script';
import { PageShell } from '@/components/PageShell';
import { buildMetadata } from '@/lib/seo';

const TITLE = 'Apex Flow Pulse | Apex Flow Publishing House';

/* Apex Flow Pulse page: only this business's live Pulse console (pulse-showcase.js, page mode). Nothing else goes on it. */
export const metadata = {
  ...buildMetadata({
    title: TITLE,
    description:
      'Live Apex Flow Pulse for Apex Flow Publishing House: what AI answer engines say about it and everything it publishes, measured live.',
    path: '/pulse',
  }),
  title: { absolute: TITLE },
};

export default function PulsePage() {
  return (
    <PageShell>
      <header className="container-x py-8">
        <h1 className="font-display text-4xl text-ink">Apex Flow Pulse</h1>
        <p className="mt-2 text-ink-dim">Publishing activity and search visibility for Apex Flow Publishing House.</p>
        <a href="https://www.apexflowlabs.com/pulse/apex-flow-publishing/live" className="mt-2 inline-flex min-h-11 items-center text-accent underline underline-offset-4">
          Open the publishing console
        </a>
      </header>
      <section style={{ width: "100%", background: "#04070C" }}>
        <div data-apex-pulse-showcase="apex-flow-publishing" data-mode="page" />
        <Script src="https://www.apexflowlabs.com/pulse-showcase.js" strategy="afterInteractive" />
      </section>
    </PageShell>
  );
}
