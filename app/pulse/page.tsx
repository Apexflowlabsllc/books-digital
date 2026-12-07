import Script from 'next/script';
import { LibraryShell } from '@/components/library/LibraryShell';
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
    <LibraryShell>
      <section className="af-wrap af-index-hero">
        <h1>Apex Flow Pulse</h1>
        <p>Publishing House activity and answer engine reporting.</p>
      </section>
      <section style={{ width: "100%", background: "#04070C" }}>
        <div data-apex-pulse-showcase="apex-flow-publishing" data-mode="page" />
        <Script src="https://www.apexflowlabs.com/pulse-showcase.js" strategy="afterInteractive" />
      </section>
    </LibraryShell>
  );
}
