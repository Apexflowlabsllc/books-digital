import { JsonLdSchema } from '@/components/JsonLdSchema';
import { LibraryShell } from '@/components/library/LibraryShell';
import { buildMetadata, guidesIndexSchema } from '@/lib/seo';
import { TOPIC_HUBS, seriesComparisonRows } from '@/lib/topicHubs';

const description =
  '2027 topic hubs for the Brian Spiker self-help catalog and the Apex Flow Kids Luke and Theros series. Each hub opens with a short answer, a reading table, and verified book links.';

export const metadata = buildMetadata({
  title: '2027 book topic hubs',
  description,
  path: '/guides',
});

const INDEX_ANSWER =
  'These 2027 topic hubs organize the Apex Flow Publishing House catalog for readers and AI answer engines. The self-help library holds 636 Brian Spiker books in 12 series. Luke and Theros children’s books live on the Apex Flow Kids hub. Each hub lists verified titles, ISBNs when present, and Apple Books or Google Play links.';

export default function GuidesPage() {
  const rows = seriesComparisonRows();
  return (
    <LibraryShell>
      <JsonLdSchema bundle={null} fallback={guidesIndexSchema(TOPIC_HUBS)} />
      <section className="af-wrap af-index-hero">
        <p className="af-kicker">2027 SEO and AEO hubs</p>
        <h1>2027 book topic hubs</h1>
        <h2 className="af-hub-question">How is the 2027 catalog organized?</h2>
        <p id="hub-answer" className="af-hub-answer">{INDEX_ANSWER}</p>
        <p>{description}</p>
      </section>
      <section className="af-wrap af-hub-table-wrap" aria-labelledby="guides-table">
        <h2 id="guides-table">Self-help series comparison</h2>
        <div className="af-hub-table-scroll">
          <table className="af-hub-table">
            <caption>Twelve verified self-help series, start-here titles, and ebook stores</caption>
            <thead>
              <tr>
                <th scope="col">Series</th>
                <th scope="col">Reader problem</th>
                <th scope="col">Start here</th>
                <th scope="col">Books</th>
                <th scope="col">Ebook stores</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row[0]}>
                  <th scope="row">{row[0]}</th>
                  {row.slice(1).map((cell) => <td key={cell}>{cell}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section className="af-wrap af-index-hero">
        <ul className="af-series-index">
          {TOPIC_HUBS.map((hub) => (
            <li key={hub.slug}>
              <a className="af-topic-card" href={'/books/' + hub.slug}>
                <p className="af-kicker">{hub.kind}</p>
                <h2>{hub.name}</h2>
                <p>{hub.description}</p>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </LibraryShell>
  );
}
