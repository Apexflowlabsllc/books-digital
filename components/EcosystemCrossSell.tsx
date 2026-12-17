import { familyDestinations, type FamilyPlacement } from '@/lib/familyLinks';

export function EcosystemCrossSell({ placement }: { placement: FamilyPlacement }) {
  const destinations = familyDestinations(placement);
  const featured = destinations.filter((destination) => destination.id === 'academy' || destination.id === 'lukas-deans');
  const tools = destinations.filter((destination) => destination.id !== 'academy' && destination.id !== 'lukas-deans');

  return (
    <section aria-labelledby="academy-tools" className="border-y border-line bg-bg-subtle">
      <div className="container-x py-14">
        <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-accent">Apex Flow network</p>
        <h2 id="academy-tools" className="mt-3 font-display text-3xl font-light text-ink md:text-4xl">
          Go deeper with Apex Flow Academy &amp; tools
        </h2>
        <p className="mt-3 max-w-[66ch] text-sm leading-relaxed text-ink-dim">
          Courses, the web diner, and the tools that sit next to the books. Each link leaves this
          library for another Apex Flow site.
        </p>

        <ul className="mt-8 grid gap-4 md:grid-cols-2">
          {featured.map((destination) => (
            <li key={destination.id} className="border border-accent/40 bg-bg p-6">
              <DestinationBody destination={destination} prominent />
            </li>
          ))}
        </ul>

        <ul className="mt-4 grid gap-4 md:grid-cols-3">
          {tools.map((destination) => (
            <li key={destination.id} className="border border-line bg-bg p-5">
              <DestinationBody destination={destination} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function DestinationBody({
  destination,
  prominent = false,
}: {
  destination: ReturnType<typeof familyDestinations>[number];
  prominent?: boolean;
}) {
  return (
    <>
      <h3 className={prominent ? 'font-display text-2xl text-ink' : 'font-display text-xl text-ink'}>
        {destination.name}
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-ink-dim">{destination.detail}</p>
      <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2">
        {destination.links.map((link) => (
          <a
            key={link.id}
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center font-mono text-[11px] uppercase tracking-[0.14em] text-accent underline"
          >
            {link.label}
          </a>
        ))}
      </div>
    </>
  );
}
