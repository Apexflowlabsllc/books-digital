import { JsonLdSchema } from '@/components/JsonLdSchema';
import { LibraryShell } from '@/components/library/LibraryShell';
import { shelves, subjects, titles } from '@/lib/library';
import { buildMetadata } from '@/lib/seo';
import { env } from '@/lib/env';

export const metadata = buildMetadata({
  title: 'How it works: every book is a 90-day course | Apex Flow Publishing House',
  description: 'Every Brian Spiker book is a 90-day course. Part One tells you the truth about the problem. Part Two gives you one small action a day, Day 1 to Day 90. Here is the whole system, no bullshit.',
  path: '/how-it-works',
});

const FAQ: [string, string][] = [
  ['Is every book really a 90-day course?', 'Yes. Every one of the 636 books has the same two parts: Part One, The Reckoning, which explains the problem straight, and Part Two, The 90-Day Protocol, with one action for every day from Day 1 to Day 90.'],
  ['How much time does it take each day?', 'Very little. Each day is one small action, and the books are blunt about it: do the one thing, then stop. The point is showing up every day, not grinding for hours.'],
  ['What if I miss a day?', 'You do the next day. The protocol is built on stacking evidence that you follow through, so one missed day is a blip. The UCL habit study (Lally et al., 2010) found missing a single day did not significantly set people back. Quitting is the only thing that resets the count.'],
  ['Can I do more than one book at a time?', 'Yes. Brian\u2019s advice: once the first one is a habit, run two side by side, for example one from Discipline and one from Connection. Each book works on a different part of your life.'],
  ['Which book should I start with?', 'The one that names the problem that is costing you the most right now. Every series is built around one life problem, and Book 1 of each series is the front door.'],
  ['Is this therapy?', 'No. These are self-help books with a daily practice. They are not a diagnosis or a replacement for a doctor or licensed therapist, and if you are in crisis you should contact local emergency services.'],
];

export default function HowItWorks() {
  const site = env.siteUrl.replace(/\/$/, '');
  const firsts = shelves.map((s, i) => ({ s, i, b: titles.filter((t) => t.shelf === i).sort((a, b) => a.number - b.number)[0] }));
  const schema = [
    { '@context': 'https://schema.org', '@type': 'HowTo', name: 'How to use a Brian Spiker 90-day book', totalTime: 'P90D',
      step: [
        { '@type': 'HowToStep', name: 'Pick the problem', text: 'Choose the series that names the problem costing you the most right now and start with its first book.' },
        { '@type': 'HowToStep', name: 'Read Part One, The Reckoning', text: 'Read the straight explanation of why the problem keeps winning.' },
        { '@type': 'HowToStep', name: 'Run the 90-Day Protocol', text: 'Do one small action a day, Day 1 to Day 90, and stop when it is done.' },
        { '@type': 'HowToStep', name: 'Stack the next one', text: 'When the first protocol is a habit, add a second book from another series and run them side by side.' },
      ], url: site + '/how-it-works' },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
  ];
  return (
    <LibraryShell>
      <article className="hiw">
        <JsonLdSchema bundle={null} fallback={schema} />
        <header className="hiw-hero">
          <p className="hiw-kicker">The Brian Spiker system</p>
          <h1>Every book is a <em>90-day course.</em><br />Not a book you read once and forget.</h1>
          <p className="hiw-lede">Here&rsquo;s the deal. You don&rsquo;t need another book that makes you feel good for twenty minutes and changes absolutely nothing. You&rsquo;ve bought enough of those. I wrote {titles.length} books so you&rsquo;d never have to buy one of those again.</p>
        </header>

        <section className="hiw-block">
          <h2>How the hell it works</h2>
          <ol className="hiw-steps">
            <li><span>01</span><div><h3>Part One: The Reckoning</h3><p>I tell you the truth about your problem. Not the Instagram version. The real reason you keep starting Monday and quitting Wednesday. It&rsquo;s going to sting a little. Good. That&rsquo;s the part that was missing.</p></div></li>
            <li><span>02</span><div><h3>Part Two: The 90-Day Protocol</h3><p>Day 1 to Day 90. One small action every day. You do the thing, and you stop. That&rsquo;s it. No two-hour morning routine. No ice baths unless you&rsquo;re into that shit. Just one thing, every damn day.</p></div></li>
            <li><span>03</span><div><h3>Ninety days of proof</h3><p>Here&rsquo;s the trick nobody tells you: your brain doesn&rsquo;t believe your promises anymore. It believes evidence. Thirty days in, it has thirty receipts. Sixty days, sixty. By Day 90 you aren&rsquo;t <em>trying</em> to be the person who follows through. You&rsquo;ve got ninety days of proof that you already are.</p></div></li>
            <li><span>04</span><div><h3>Then you go again</h3><p>Every book digs into a different corner of your life, so every one teaches you something new about yourself. Once one is locked in, stack a second one beside it. Discipline in the morning, Connection at night. You&rsquo;re not reading a library. You&rsquo;re rebuilding one room at a time.</p></div></li>
          </ol>
        </section>

        <section className="hiw-block hiw-why">
          <h2>Why 90 days and not 21?</h2>
          <p>Because the &ldquo;21 days to a new habit&rdquo; thing is bullshit. When researchers at University College London actually tracked 96 people building new habits, it took an average of 66 days for a new daily behaviour to become automatic, ranging from 18 days to a projected 254 (Lally et al., European Journal of Social Psychology, 2010). Ninety days gets most people past the point where the habit runs on its own. So that&rsquo;s the length of every protocol.</p>
        </section>

        <section className="hiw-block">
          <h2>12 series. 53 books each. Pick the fight.</h2>
          <p>Every series goes after one problem. Start with Book 1 of whichever one is costing you the most right now.</p>
          <ul className="hiw-series">
            {firsts.map(({ s, i, b }) => (
              <li key={s.slug}>
                <a href={'/books/' + b.slug} className="hiw-cover"><img src={'/jackets/' + b.id + '-480.webp'} alt={b.title} width={480} height={768} loading="lazy" /></a>
                <div><span>Series {String(i + 1).padStart(2, '0')}</span><h3><a href={'/series/' + s.slug}>{s.name}</a></h3><p>{subjects[i]?.label}</p></div>
              </li>
            ))}
          </ul>
        </section>

        <section className="hiw-block hiw-cta">
          <h2>Stop collecting advice. Start Day 1.</h2>
          <p>One series, a few, or the whole damn shelf. The bundles cost less than buying the books one at a time.</p>
          <div className="hiw-cta-row"><a className="film-cta" href="/bundles">See the bundles</a><a className="hiw-ghost" href="/books">Browse all {titles.length} books</a><a className="hiw-ghost" href="/encyclopedia">The self-help encyclopedia</a><a className="hiw-ghost" href="/help">Straight answers</a></div>
        </section>

        <section className="hiw-block">
          <h2>Straight answers</h2>
          {FAQ.map(([q, a]) => <details key={q} className="hiw-faq"><summary>{q}</summary><p>{a}</p></details>)}
        </section>
      </article>
    </LibraryShell>
  );
}
