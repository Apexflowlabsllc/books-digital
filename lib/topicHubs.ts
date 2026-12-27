import { KIDS_BOOKS, KIDS_CATALOG } from './kidsCatalog';
import { shelves, subjects, titles, type LibraryBook } from './library';

export type HubKind = 'series' | 'topic' | 'catalog' | 'kids';

export interface HubFaq {
  q: string;
  a: string;
}

export interface HubTable {
  caption: string;
  columns: string[];
  rows: string[][];
}

export interface TopicHub {
  slug: string;
  name: string;
  keyword: string;
  description: string;
  question: string;
  answer: string;
  kind: HubKind;
  seriesSlugs: string[];
  featuredSlugs: string[];
  match?: RegExp;
  faqs: HubFaq[];
}

const PARENTING = /father|dad|parent|kids|son|child|family/i;
const MONEY = /money|wealth|income|broke|cash/i;
const MARRIAGE = /marriage|married|wife|husband|spouse/i;

function seriesIndex(slug: string): number {
  return shelves.findIndex((shelf) => shelf.slug === slug);
}

function booksOnShelves(seriesSlugs: string[]): LibraryBook[] {
  const indexes = new Set(seriesSlugs.map(seriesIndex).filter((index) => index >= 0));
  return titles.filter((book) => indexes.has(book.shelf)).sort((a, b) => a.shelf - b.shelf || a.number - b.number);
}

function firstBook(seriesSlug: string): LibraryBook {
  const index = seriesIndex(seriesSlug);
  const book = titles.find((entry) => entry.shelf === index && entry.number === 1);
  if (!book) throw new Error('Missing first book for ' + seriesSlug);
  return book;
}

function seriesFaq(seriesName: string, startTitle: string, count: number): HubFaq[] {
  return [
    {
      q: `What is the ${seriesName} series?`,
      a: `${seriesName} is a ${count}-book self-help series by Brian Spiker in the Apex Flow Publishing House catalog. Each title is a 90-day guide.`,
    },
    {
      q: `Which ${seriesName} book should I start with?`,
      a: `Start with ${startTitle}, Book 1 of the ${seriesName} series, then follow the reading-order table on this page.`,
    },
    {
      q: `Where can I read ${seriesName} books?`,
      a: `Open any ${seriesName} book page on this site for the verified ISBN and the Apple Books and Google Play Books links stored in the catalog.`,
    },
    {
      q: 'Who wrote these books?',
      a: 'Brian Spiker wrote the Apex Flow Publishing House self-help catalog. The publisher is Apex Flow Publishing House, part of Apexflow Labs LLC.',
    },
  ];
}

export const TOPIC_HUBS: TopicHub[] = [
  {
    slug: 'self-help',
    name: 'Self-help books 2027',
    keyword: 'self-help books',
    description: 'The 2027 reading guide to the 636-book Brian Spiker self-help catalog across 12 series.',
    question: 'What self-help books does Apex Flow Publishing House publish in 2027?',
    answer:
      'Apex Flow Publishing House publishes 636 self-help books by Brian Spiker across 12 series, from Discipline through Legend. Each book is a 90-day guide. Start with Book 1 of the series that names the problem, then follow that series in order. Book pages list verified ISBNs and Apple Books and Google Play Books links.',
    kind: 'catalog',
    seriesSlugs: shelves.map((shelf) => shelf.slug),
    featuredSlugs: shelves.map((shelf) => firstBook(shelf.slug).slug),
    faqs: [
      {
        q: 'How many self-help books are in the catalog?',
        a: 'The catalog holds 636 Brian Spiker self-help titles, 53 books in each of 12 series.',
      },
      {
        q: 'How is the catalog organized?',
        a: 'The 12 series are Discipline, Comeback, Mind Reset, Success, Elite, Unstoppable, Nervous System, Connection, Power, Purpose, Warrior, and Legend.',
      },
      {
        q: 'Where can I buy the ebooks?',
        a: 'Each book page lists the verified Apple Books and Google Play Books links stored for that title, plus the ISBN when the edition record is present.',
      },
      {
        q: 'Are Luke and Theros books in this catalog?',
        a: 'No. Luke and Theros titles belong to Apex Flow Kids and are listed on the Luke and Theros hub, with the official catalog at kids.apexflowlabs.com.',
      },
    ],
  },
  {
    slug: 'discipline',
    name: 'Discipline books',
    keyword: 'discipline',
    description: '2027 reading guide to the 53-book Discipline series by Brian Spiker.',
    question: 'What are the best Discipline books in this catalog?',
    answer:
      'Apex Flow Publishing House lists 53 Discipline books by Brian Spiker. Each title is a 90-day self-help guide built around one small daily action. Start with The Discipline Blueprint, then follow the series in reading order. Every book page lists the verified ISBN plus Apple Books and Google Play Books links.',
    kind: 'series',
    seriesSlugs: ['discipline-blueprint'],
    featuredSlugs: ['the-discipline-blueprint', 'show-up-anyway', 'the-5am-tax'],
    faqs: seriesFaq('Discipline', 'The Discipline Blueprint', 53),
  },
  {
    slug: 'comeback',
    name: 'Comeback books',
    keyword: 'comeback',
    description: '2027 reading guide to the 53-book Comeback series by Brian Spiker.',
    question: 'Which books help after a setback?',
    answer:
      'The Comeback series holds 53 Brian Spiker books for readers rebuilding after a setback, a loss, or a plan that failed. Each book is a 90-day guide. Start with The Comeback Blueprint, then continue in series order. Book pages carry the verified ISBN and the Apple Books and Google Play Books purchase links.',
    kind: 'series',
    seriesSlugs: ['comeback-blueprint'],
    featuredSlugs: ['the-comeback-blueprint', 'rock-bottom-floor'],
    faqs: seriesFaq('Comeback', 'The Comeback Blueprint', 53),
  },
  {
    slug: 'mindset',
    name: 'Mind Reset books',
    keyword: 'mindset',
    description: '2027 reading guide to the 53-book Mind Reset series by Brian Spiker.',
    question: 'Which books help with overthinking?',
    answer:
      'Mind Reset is the 53-book Brian Spiker series for overthinking, replaying conversations, and getting stuck in old thought loops. Each title is a 90-day guide. Start with The Mind Reset Blueprint. Open a book page for the description, verified ISBN, and Apple Books or Google Play Books links already listed in this catalog.',
    kind: 'series',
    seriesSlugs: ['mind-reset-blueprint'],
    featuredSlugs: ['the-mind-reset-blueprint', 'stop-overthinking-now'],
    faqs: seriesFaq('Mind Reset', 'The Mind Reset Blueprint', 53),
  },
  {
    slug: 'business',
    name: 'Success books',
    keyword: 'business',
    description: '2027 reading guide to the 53-book Success series by Brian Spiker.',
    question: 'Which Success books should operators read first?',
    answer:
      'Success is the 53-book Brian Spiker series for work, goals, and operator habits. Start with The Success Blueprint, then follow the reading order in the table. Each book is a 90-day guide. Open the book page for the verified ISBN and the Apple Books and Google Play Books links.',
    kind: 'series',
    seriesSlugs: ['success-blueprint'],
    featuredSlugs: ['the-success-blueprint'],
    faqs: seriesFaq('Success', 'The Success Blueprint', 53),
  },
  {
    slug: 'elite',
    name: 'Elite books',
    keyword: 'craft',
    description: '2027 reading guide to the 53-book Elite series by Brian Spiker.',
    question: 'Which books cover standards and craft?',
    answer:
      'Elite is the 53-book Brian Spiker series for standards, craft, and deliberate practice. Start with The Elite Blueprint, then follow the series in reading order. Each title is a 90-day guide. Open any book page for the verified ISBN and the Apple Books and Google Play Books links stored in this catalog.',
    kind: 'series',
    seriesSlugs: ['elite-blueprint'],
    featuredSlugs: ['the-elite-blueprint'],
    faqs: seriesFaq('Elite', 'The Elite Blueprint', 53),
  },
  {
    slug: 'unstoppable',
    name: 'Unstoppable books',
    keyword: 'momentum',
    description: '2027 reading guide to the 53-book Unstoppable series by Brian Spiker.',
    question: 'Which books help when progress stalls?',
    answer:
      'Unstoppable is the 53-book Brian Spiker series for plateaus, stalled progress, and keeping a next step. Start with The Unstoppable Blueprint. Each title is a 90-day guide. The table lists the series in reading order, and each book page carries the verified ISBN plus Apple Books and Google Play Books links.',
    kind: 'series',
    seriesSlugs: ['unstoppable-blueprint'],
    featuredSlugs: ['the-unstoppable-blueprint'],
    faqs: seriesFaq('Unstoppable', 'The Unstoppable Blueprint', 53),
  },
  {
    slug: 'nervous-system',
    name: 'Anxiety and emotional regulation books',
    keyword: 'stress',
    description: '2027 reading guide to the 53-book Nervous System series by Brian Spiker.',
    question: 'Which books cover stress and emotional regulation?',
    answer:
      'Nervous System is the 53-book Brian Spiker series for stress, overwhelm, and steadying a body that stays on guard. Start with The Nervous System Blueprint. Each title is a 90-day guide. Book pages list the verified ISBN and the Apple Books and Google Play Books links already recorded in this catalog.',
    kind: 'series',
    seriesSlugs: ['nervous-system-blueprint'],
    featuredSlugs: ['the-nervous-system-blueprint', 'sleep-or-die'],
    faqs: seriesFaq('Nervous System', 'The Nervous System Blueprint', 53),
  },
  {
    slug: 'relationships',
    name: 'Relationship books',
    keyword: 'relationships',
    description: '2027 reading guide to the 53-book Connection series by Brian Spiker.',
    question: 'Which books cover relationships and repair?',
    answer:
      'Connection is the 53-book Brian Spiker series for friendship, family, and repair after distance. Start with The Connection Blueprint. Each title is a 90-day guide. The reading-order table lists every verified book in the series, and each book page carries the ISBN plus Apple Books and Google Play Books links.',
    kind: 'series',
    seriesSlugs: ['connection-blueprint'],
    featuredSlugs: ['the-connection-blueprint'],
    faqs: seriesFaq('Connection', 'The Connection Blueprint', 53),
  },
  {
    slug: 'power',
    name: 'Confidence books',
    keyword: 'confidence',
    description: '2027 reading guide to the 53-book Power series by Brian Spiker.',
    question: 'Which books help build confidence?',
    answer:
      'Power is the 53-book Brian Spiker series for confidence, speaking up, and standing behind a decision. Start with The Power Blueprint, then follow the reading order. Each title is a 90-day guide. Open a book page for the verified ISBN and the Apple Books and Google Play Books links.',
    kind: 'series',
    seriesSlugs: ['power-blueprint'],
    featuredSlugs: ['the-power-blueprint'],
    faqs: seriesFaq('Power', 'The Power Blueprint', 53),
  },
  {
    slug: 'faith',
    name: 'Purpose and faith books',
    keyword: 'faith',
    description: '2027 reading guide to the 53-book Purpose series by Brian Spiker.',
    question: 'Which books cover purpose and direction?',
    answer:
      'Purpose is the 53-book Brian Spiker series for readers deciding what matters and what to do with it. The faith-and-direction hub starts with The Purpose Blueprint. Each title is a 90-day guide. Book pages list the verified ISBN and the Apple Books and Google Play Books links stored in this catalog.',
    kind: 'series',
    seriesSlugs: ['purpose-blueprint'],
    featuredSlugs: ['the-purpose-blueprint'],
    faqs: seriesFaq('Purpose', 'The Purpose Blueprint', 53),
  },
  {
    slug: 'warrior',
    name: 'Courage and pressure books',
    keyword: 'courage',
    description: '2027 reading guide to the 53-book Warrior series by Brian Spiker.',
    question: 'Which books cover fear and pressure?',
    answer:
      'Warrior is the 53-book Brian Spiker series for fear, pressure, and doing hard things without running yourself down. Start with The Warrior Blueprint. Each title is a 90-day guide. The reading table lists every verified book, and each book page carries the ISBN plus Apple Books and Google Play Books links.',
    kind: 'series',
    seriesSlugs: ['warrior-blueprint'],
    featuredSlugs: ['the-warrior-blueprint'],
    faqs: seriesFaq('Warrior', 'The Warrior Blueprint', 53),
  },
  {
    slug: 'legend',
    name: 'Legacy books',
    keyword: 'legacy',
    description: '2027 reading guide to the 53-book Legend series by Brian Spiker.',
    question: 'Which books cover legacy and long-range values?',
    answer:
      'Legend is the 53-book Brian Spiker series for values, reputation, and the work a reader wants to leave behind. Start with The Legend Blueprint. Each title is a 90-day guide. Book pages list the verified ISBN and the Apple Books and Google Play Books links stored in this catalog.',
    kind: 'series',
    seriesSlugs: ['legend-blueprint'],
    featuredSlugs: ['the-legend-blueprint'],
    faqs: seriesFaq('Legend', 'The Legend Blueprint', 53),
  },
  {
    slug: 'parenting',
    name: 'Parenting books for fathers',
    keyword: 'parenting',
    description: 'Verified Connection-series books whose catalog copy names fathers, family, or parenting.',
    question: 'Which catalog books cover fatherhood and family?',
    answer:
      'This hub lists Brian Spiker Connection-series books whose catalog copy names fathers, family, or parenting. The Quiet Father, Build The Family, and The Father Identity are among the verified titles. Each book is a 90-day guide. Use the table to pick a starting title, then open the book page for ISBN and store links.',
    kind: 'topic',
    seriesSlugs: ['connection-blueprint'],
    featuredSlugs: ['the-quiet-father', 'build-the-family', 'the-father-identity'],
    match: PARENTING,
    faqs: [
      {
        q: 'Are these children’s books?',
        a: 'No. These are adult self-help titles from the Connection series. Luke and Theros children’s books live on the Apex Flow Kids hub.',
      },
      {
        q: 'Which parenting title should I open first?',
        a: 'Start with The Quiet Father if that title matches the problem, or The Connection Blueprint for the series front door.',
      },
      {
        q: 'Where are the ISBNs and store links?',
        a: 'Each book page lists the verified ISBN and the Apple Books and Google Play Books links stored in this catalog.',
      },
    ],
  },
  {
    slug: 'money',
    name: 'Money books',
    keyword: 'money',
    description: 'Verified Success-series books whose catalog copy names money, wealth, income, or cash.',
    question: 'Which catalog books cover money habits?',
    answer:
      'This hub lists Success-series books whose catalog titles or keywords name money, wealth, income, or cash. The Wealth Voice is one verified starting title. Each book is a 90-day guide by Brian Spiker. Use the comparison table, then open the book page for the ISBN and Apple Books or Google Play Books links.',
    kind: 'topic',
    seriesSlugs: ['success-blueprint'],
    featuredSlugs: ['the-wealth-voice', 'the-success-blueprint'],
    match: MONEY,
    faqs: [
      {
        q: 'Are these finance textbooks?',
        a: 'No. They are 90-day self-help guides in the Success series. Open a book page for the catalog description.',
      },
      {
        q: 'Which money book should I start with?',
        a: 'The Wealth Voice is a verified Success-series title about money habits. The Success Blueprint is Book 1 of the series.',
      },
      {
        q: 'Where can I read them?',
        a: 'Each book page lists Apple Books and Google Play Books links stored for that title.',
      },
    ],
  },
  {
    slug: 'productivity',
    name: 'Productivity and follow-through books',
    keyword: 'productivity',
    description: '2027 reading guide that starts in the Discipline and Unstoppable series.',
    question: 'Which books help with productivity and follow-through?',
    answer:
      'Productivity readers can start in Discipline or Unstoppable, two 53-book Brian Spiker series about routines, follow-through, and stalled progress. Start with The Discipline Blueprint or The Unstoppable Blueprint. Each book is a 90-day guide. Book pages list ISBNs and Apple Books and Google Play Books links.',
    kind: 'topic',
    seriesSlugs: ['discipline-blueprint', 'unstoppable-blueprint'],
    featuredSlugs: ['the-discipline-blueprint', 'the-unstoppable-blueprint', 'quit-negotiating-with-yourself'],
    faqs: [
      {
        q: 'Should I start in Discipline or Unstoppable?',
        a: 'Start in Discipline if the problem is showing up every day. Start in Unstoppable if the problem is a plateau after you already began.',
      },
      {
        q: 'How many books are on this hub?',
        a: 'This hub lists the 53 Discipline books and the 53 Unstoppable books, 106 titles in reading order by series.',
      },
      {
        q: 'Where are the store links?',
        a: 'Each book page lists the verified Apple Books and Google Play Books links for that title.',
      },
    ],
  },
  {
    slug: 'marriage',
    name: 'Marriage books',
    keyword: 'marriage',
    description: 'Connection-series reading guide that features the verified marriage titles first.',
    question: 'Which catalog books name marriage?',
    answer:
      'Marriage Is Job and Show Up Married are the Connection-series titles whose catalog names marriage. This hub places those books first, then the rest of the 53-book Connection series for repair and daily attention. Each title is a 90-day guide by Brian Spiker, with ISBN and store links on the book page.',
    kind: 'topic',
    seriesSlugs: ['connection-blueprint'],
    featuredSlugs: ['marriage-is-job', 'show-up-married', 'the-connection-blueprint'],
    faqs: [
      {
        q: 'Which titles name marriage in the catalog?',
        a: 'Marriage Is Job and Show Up Married are the Connection-series books whose titles name marriage.',
      },
      {
        q: 'What if I need the wider relationship series?',
        a: 'The rest of this hub lists the 53-book Connection series in reading order, starting after the marriage titles.',
      },
      {
        q: 'Where are the store links?',
        a: 'Each book page lists the verified ISBN and the Apple Books and Google Play Books links.',
      },
    ],
  },
  {
    slug: 'luke-and-theros',
    name: 'Luke and Theros books',
    keyword: 'Luke and Theros',
    description: 'Flagship 2027 hub for Apex Flow Kids and the Theros the Mood Dragon series starring Luke and Theros.',
    question: 'Where are the Luke and Theros books?',
    answer:
      'Apex Flow Kids is the children’s imprint of Apex Flow Labs LLC. Brian Spiker writes Theros the Mood Dragon stories starring Luke and Theros. The official kids catalog lists 63 Age 3 and Age 4 storybooks open now. Those titles live on kids.apexflowlabs.com, separate from the 636-book self-help catalog on this site.',
    kind: 'kids',
    seriesSlugs: [],
    featuredSlugs: ['the-day-theros-hatched', 'not-yet-said-theros', 'flowers-for-mommy-from-luke-and-theros'],
    faqs: [
      {
        q: 'Who writes Luke and Theros?',
        a: 'Brian Spiker writes the Theros the Mood Dragon series for Apex Flow Kids, the children’s imprint of Apex Flow Labs LLC.',
      },
      {
        q: 'Which Luke and Theros books are open now?',
        a: KIDS_CATALOG.availabilityNote,
      },
      {
        q: 'Are these books in the 636-title self-help catalog?',
        a: 'No. The self-help catalog on this site is separate. Luke and Theros story pages live on kids.apexflowlabs.com.',
      },
      {
        q: 'Where should a parent start?',
        a: 'Start with The Day Theros Hatched on the official kids site, then use the Age 3 and Age 4 lists on this hub.',
      },
    ],
  },
];

export const TOPIC_HUB_SLUGS = new Set(TOPIC_HUBS.map((hub) => hub.slug));

export function getTopicHub(slug: string): TopicHub | null {
  return TOPIC_HUBS.find((hub) => hub.slug === slug) ?? null;
}

export function isTopicHubSlug(slug: string): boolean {
  return TOPIC_HUB_SLUGS.has(slug);
}

function blob(book: LibraryBook): string {
  return [book.title, book.subtitle, book.keyword, book.description.slice(0, 500)].join(' ');
}

export function booksForHub(hub: TopicHub): LibraryBook[] {
  if (hub.kind === 'kids') return [];
  if (hub.kind === 'catalog') {
    return hub.featuredSlugs
      .map((slug) => titles.find((book) => book.slug === slug))
      .filter((book): book is LibraryBook => Boolean(book));
  }
  let books = booksOnShelves(hub.seriesSlugs);
  if (hub.match) books = books.filter((book) => hub.match!.test(blob(book)));
  if (hub.slug === 'marriage') {
    const marriageFirst = booksOnShelves(hub.seriesSlugs).filter((book) => MARRIAGE.test(book.title));
    const rest = booksOnShelves(hub.seriesSlugs).filter((book) => !marriageFirst.includes(book));
    return [...marriageFirst, ...rest];
  }
  return books;
}

export function hubSiblings(slug: string, count = 6): TopicHub[] {
  return TOPIC_HUBS.filter((hub) => hub.slug !== slug).slice(0, count);
}

export function seriesComparisonRows(): string[][] {
  return shelves.map((shelf, index) => {
    const start = firstBook(shelf.slug);
    return [
      shelf.name,
      subjects[index].label,
      start.title,
      String(titles.filter((book) => book.shelf === index).length),
      'Apple Books and Google Play Books',
    ];
  });
}

export function readingGuideRows(books: LibraryBook[], limit = 12): string[][] {
  return books.slice(0, limit).map((book) => [
    String(book.number),
    book.title,
    shelves[book.shelf].name,
    book.subtitle || '90-day guide',
  ]);
}

export function kidsReadingRows(): string[][] {
  return KIDS_BOOKS.map((book, index) => [
    String(index + 1),
    book.title,
    `Age ${book.age}`,
    book.description.split('. ')[0] + '.',
  ]);
}

export function hubPath(slug: string): string {
  return '/books/' + slug;
}
