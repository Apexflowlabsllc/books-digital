import './network-footer.css';
import roster from './network-directory.json';

type SocialLink = { platform: string; label: string; url: string };
const socialOf = (v: unknown): SocialLink[] => (v && typeof v === 'object' && Array.isArray((v as { social?: unknown }).social) ? (v as { social: SocialLink[] }).social : []);
function Social({ links, label }: { links: SocialLink[]; label: string }) {
  if (links.length === 0) return null;
  return (
    <span data-afl-part="social" aria-label={label}>
      {links.map((s) => <a key={s.url} href={s.url} target="_blank" rel="noopener me">{s.label}</a>)}
    </span>
  );
}

export default function NetworkFooter({ site }: { site: string }) {
  return (
    <section className="afl-network-footer" data-afl-site={site} data-afl-roster={roster.version} aria-label="Apex Flow Labs network">
      <div data-afl-part="inner">
        <div data-afl-part="intro">
          <h2>Explore the Apex Flow network</h2>
          <p>Find your next store, studio, or tool from Apex Flow Labs.</p>
        </div>
        <nav aria-label="Apex Flow businesses" data-afl-part="directory">
          {roster.groups.map(({ label, sites }) => (
            <div key={label} data-afl-part="group">
              <h3>{label}</h3>
              <ul>
                {sites.map((entry) => (
                  <li key={entry.id}>
                    <a href={entry.url} aria-current={site === entry.id ? true : undefined}
                      rel={entry.id === 'spiker' ? 'nofollow' : undefined}>{entry.name}</a>
                    <Social links={socialOf(entry)} label={`${entry.name} on social media`} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
        {socialOf(roster.parent).length > 0 && (
          <p data-afl-part="follow"><strong>Follow {roster.parent.name}</strong><Social links={socialOf(roster.parent)} label={`${roster.parent.name} on social media`} /></p>
        )}
        <nav aria-label="Network resources" data-afl-part="resources">
          <a href={roster.parent.url} aria-current={site === 'labs' ? true : undefined}>{roster.parent.name}</a>
          <a href={roster.parent.url + '/ecosystem'}>Business directory</a>
          <a href={roster.arcade.url}>{roster.arcade.name}</a>
        </nav>
      </div>
    </section>
  );
}
