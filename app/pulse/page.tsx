import Script from 'next/script';
import { LibraryShell } from '@/components/library/LibraryShell';
import { buildMetadata } from '@/lib/seo';
import network from '@/components/ecosystem/network-directory.json';
import { BLOG_POSTS } from '@/lib/blog';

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
        <p>Our own live tracker, built in-house. It shows what AI answer engines say about the Spiker Library, along with our social channels and newest posts, all in one place.</p>
      </section>
      <section className="af-wrap af-pulse-block" aria-labelledby="pulse-social">
        <h2 id="pulse-social">Follow along</h2>
        <div className="af-pulse-chips">
          {[...(network.groups.flatMap((g) => g.sites).find((x) => x.id === 'publishing')?.social ?? []).map((x) => ({ ...x, label: 'Publishing House ' + x.label })), ...network.parent.social.map((x) => ({ ...x, label: 'Apex Flow Labs ' + x.label }))].map((x) => (
            <a key={x.url} href={x.url} rel="noopener" target="_blank">{x.label}</a>
          ))}
        </div>
      </section>
      <section className="af-wrap af-pulse-block" aria-labelledby="pulse-blog">
        <h2 id="pulse-blog">Newest from the blog</h2>
        <div className="af-pulse-posts">
          {[...BLOG_POSTS].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)).slice(0, 6).map((p) => (
            <a key={p.slug} href={`/blog/${p.slug}`}>
              <strong>{p.title}</strong>
              <span>{p.dek}</span>
            </a>
          ))}
        </div>
        <a className="af-pulse-cta" href="/blog">All blog posts</a>
      </section>
      <section className="af-wrap af-pulse-block"><h2>Live answer-engine tracker</h2></section>
      <section style={{ width: "100%", background: "#04070C" }}>
        <div data-apex-pulse-showcase="apex-flow-publishing" data-mode="page" />
        <Script src="https://www.apexflowlabs.com/pulse-showcase.js" strategy="afterInteractive" />
      </section>
    </LibraryShell>
  );
}
