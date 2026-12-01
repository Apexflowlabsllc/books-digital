import Link from 'next/link';

interface HeroProps {
  eyebrow?: string;
  title: React.ReactNode;
  body?: React.ReactNode;
  primary?: { href: string; label: string };
  secondary?: { href: string; label: string };
}

export function Hero({ eyebrow, title, body, primary, secondary }: HeroProps) {
  return (
    <section className="relative overflow-hidden border-b border-line bg-bg/80">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-30"
        style={{
          background:
            'radial-gradient(60% 60% at 50% 0%, rgba(217,204,140,0.22) 0%, transparent 70%), radial-gradient(40% 50% at 100% 100%, rgba(217,204,140,0.08) 0%, transparent 70%)',
        }}
      />
      <div className="container-x relative z-10 py-24 md:py-36">
        {eyebrow ? (
          <p
            className="eyebrow mb-6"
          >
            {eyebrow}
          </p>
        ) : null}

        <h1
          className="font-display text-5xl leading-[1.02] text-ink md:text-7xl lg:text-[5.5rem]"
        >
          {title}
        </h1>

        {body ? (
          <div
            className="mt-8 max-w-2xl text-base text-ink-dim md:text-lg"
          >
            {body}
          </div>
        ) : null}

        {(primary || secondary) && (
          <div
            className="mt-12 flex flex-col gap-3 sm:flex-row"
          >
            {primary ? (
                <Link href={primary.href} className="cta-primary" data-cursor-label="Go">
                  <span>{primary.label}</span>
                </Link>
            ) : null}
            {secondary ? (
                <Link href={secondary.href} className="cta-secondary" data-cursor-label="Browse">
                  <span>{secondary.label}</span>
                </Link>
            ) : null}
          </div>
        )}
      </div>
    </section>
  );
}
