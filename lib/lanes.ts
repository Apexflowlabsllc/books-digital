import phrases from './search-phrases.json';
import { termSlug } from './encyclopedia';

/**
 * Two search lanes for every problem the books are written for.
 *  - clinical: the textbook name (owned by hospitals and encyclopedias in search).
 *  - street:   how people actually type it at 2am (mostly Reddit and small blogs in search).
 * Every designed search phrase from the books (SEO_KEYWORD_MAP, 216 phrases, ~6 books each)
 * is tied to one topic, and every street phrase gets its own page.
 * Nothing here diagnoses anyone.
 */
export interface Lane {
  key: string;
  clinical: string;
  street: string[];
  shelf: number; // 0 Discipline .. 11 Legend
  answer: string;
  action: string;
  match: RegExp;
}

export const LANES: Lane[] = [
  { key: 'rumination', clinical: 'Rumination', shelf: 2, match: /overthink|ruminat|clear your head|quiet your mind|control your thoughts|negative thoughts|mind management|mental clarity|mental reset|worry/,
    street: ["can't stop replaying conversations in my head", 'my brain won’t shut up', 'stuck in my head all day', 'why do I keep thinking about it', 'overthinking everything I said'],
    answer: 'Rumination is chewing the same thought over and over without ever getting to a decision. It feels like solving the problem. It isn’t. It’s a loop, and the loop feeds on attention.',
    action: 'Write the thought down, write the one next action under it, do the action, close the notebook. A loop you’ve written down has nowhere left to hide.' },
  { key: 'racing-thoughts', clinical: 'Nighttime rumination and racing thoughts', shelf: 2, match: /racing thoughts|catastroph/,
    street: ['why do I wake up at 2am with racing thoughts', 'brain goes crazy when I lie down', 'worst case scenario thinking at night', "can't sleep because of my thoughts"],
    answer: 'At night there’s nothing left to drown the thoughts out, so they get loud. Catastrophizing is the brain running the worst case like a fire drill, on repeat, at 2am.',
    action: 'Keep a pad by the bed. When the spiral starts, write the worry and the time you will deal with it tomorrow. Then you’re off duty.' },
  { key: 'procrastination', clinical: 'Procrastination', shelf: 0, match: /procrastinat|lazy|stop wasting time|productive|productivity|manage your time|time management|prioritize|plan your week/,
    street: ['why do I put everything off', 'I know what to do but I don’t do it', 'how to stop being lazy as hell', 'wasting my whole day on my phone'],
    answer: 'Procrastination isn’t laziness. It’s dodging a feeling: boredom, fear, the shame of doing it badly. The task isn’t the problem. The feeling attached to it is.',
    action: 'Shrink the task to four minutes. Set a timer. Start ugly. Momentum shows up after you move, not before.' },
  { key: 'self-discipline', clinical: 'Self-regulation', shelf: 0, match: /discipline|willpower|consistent|stick to a routine|daily routine|morning routine|habit|follow through|finish what you start|man of your word|excuses|stop quitting|stop giving up/,
    street: ['I start Monday and quit Wednesday', 'why can’t I stick to anything', 'no self control at all', 'how to stop being a quitter'],
    answer: 'Self-regulation is doing what you said you’d do when the feeling isn’t there. Motivation is weather. Discipline is the roof.',
    action: 'Pick one action small enough you can’t argue with it and do it every day for 90 days. That’s the whole system.' },
  { key: 'avolition', clinical: 'Low motivation (avolition)', shelf: 5, match: /motivat|keep going|never give up|push through|relentless|grit|perseverance|feeling stuck|stop hesitating|outwork|keep going when/,
    street: ['I have no motivation to do anything', 'I don’t care about anything anymore', 'stuck in a rut', 'how to get off the couch and do something'],
    answer: 'Low drive happens to everybody, and it lies: it says you need to feel ready first. You don’t. Action makes the motivation, not the other way around. If it lasts weeks and comes with hopelessness, talk to a doctor.',
    action: 'Stand up and do one physical thing right now: dishes, a walk, push-ups. Ten minutes. Count it.' },
  { key: 'burnout', clinical: 'Burnout', shelf: 6, match: /burnout|exhausted|always tired|more energy|wired and tired|stress at work|stress relief|reduce stress|relax your body/,
    street: ['I’m so tired of everything', 'running on empty', 'tired but wired', 'why am I always tired even after sleeping'],
    answer: 'Burnout is what happens when the output keeps going and the recovery never comes. It isn’t weakness. It’s math: you spent more than you put back.',
    action: 'Audit one week of energy. Find the biggest drain you control and cut it. Protect one full day off like it’s a contract.' },
  { key: 'hypervigilance', clinical: 'Hypervigilance and chronic stress', shelf: 6, match: /on edge|calm your nervous system|reset your nervous system|calm under pressure|handle pressure|lower anxiety|anxiety/,
    street: ['why am I always on edge', 'can’t relax ever', 'my body is always in fight or flight', 'jumpy all the time for no reason'],
    answer: 'Hypervigilance is a nervous system stuck on guard duty, scanning for danger that isn’t there. It’s a body problem before it’s a mind problem.',
    action: 'Long exhale: in for four, out for eight, five rounds. Slow your breathing and the body gets the message before the brain does.' },
  { key: 'insomnia', clinical: 'Insomnia', shelf: 6, match: /sleep/,
    street: ['can’t fall asleep no matter what', 'my sleep schedule is completely fucked', 'wide awake at 3am every night', 'how to fix my sleep fast'],
    answer: 'Insomnia is trouble falling or staying asleep often enough that the days suffer. Sleep is the floor everything else stands on. If it’s been going on for months, see a doctor.',
    action: 'Same wake time every day for two weeks, weekends included. Light in your eyes first thing. No screens in bed.' },
  { key: 'people-pleasing', clinical: 'People-pleasing (fawn response)', shelf: 8, match: /people pleas|pushover|say no|seeking approval|approval|caring what people think|stand up for yourself|assertive|speak up|intimidated/,
    street: ['why do I always say yes', 'I’m a doormat', 'scared to disappoint anyone', 'how to stop being so damn nice'],
    answer: 'People-pleasing is buying safety with your own needs. It looks like kindness. It’s actually fear wearing a smile.',
    action: 'Say one small no today with no excuse attached. “No, I can’t.” Full stop. Watch the world not end.' },
  { key: 'boundaries', clinical: 'Personal boundaries', shelf: 7, match: /boundar/,
    street: ['people walk all over me', 'how to tell someone to back off', 'family keeps crossing the line', 'I let people treat me like shit'],
    answer: 'A boundary is a sentence about what you will do, not a rule for someone else. “If you yell, I leave the room.” Then you leave the room.',
    action: 'Write one boundary as an “if you…, I will…” sentence. Say it once, calmly. Enforce it the first time it’s tested.' },
  { key: 'conflict-avoidance', clinical: 'Conflict avoidance', shelf: 7, match: /afraid of conflict|hard conversations|stop arguing|stop avoiding|communicat|listen better|running from problems/,
    street: ['I avoid every hard conversation', 'I hate confrontation', 'we fight about the same shit every time', 'how to talk without it turning into a fight'],
    answer: 'Avoiding conflict doesn’t remove it. It puts it on a payment plan with interest. Small honest talks now beat one blow-up later.',
    action: 'Name the problem in one sentence, ask one question, then shut up and listen. That’s a hard conversation done right.' },
  { key: 'marriage', clinical: 'Relationship distress', shelf: 7, match: /marriage|husband|wife|repair a relationship|rebuild trust|relationship book|apologize/,
    street: ['my marriage feels dead', 'we’re just roommates now', 'how to get my wife to respect me again', 'I fucked up and need to fix my relationship'],
    answer: 'Relationship distress is two people stuck in a pattern that hurts both of them. Most marriages don’t die from one big hit. They die from slow drift.',
    action: 'Ten minutes a day, phones down, one real question about their day. Repair starts with attention, not speeches. Couples counseling is strength, not failure.' },
  { key: 'loneliness', clinical: 'Social isolation', shelf: 7, match: /lonely|make friends/,
    street: ['I have no friends as a grown man', 'nobody texts me', 'lonely as hell after 30', 'where do adults even make friends'],
    answer: 'Loneliness hurts the body like a real injury. Adult friendship doesn’t happen by accident. It takes repeated time in the same place with the same people.',
    action: 'Pick one recurring thing (gym class, league, church, meetup) and show up every week for 90 days. Friendship is reps.' },
  { key: 'fatherhood', clinical: 'Parenting stress', shelf: 7, match: /father|present dad|talk to your kids|role model/,
    street: ['I yell at my kids and hate myself after', 'my kids don’t talk to me', 'how to be a better dad than mine was', 'always distracted around my kids'],
    answer: 'Parenting stress is real and it leaks onto the kids. They don’t need a perfect dad. They need a present one who repairs when he screws up.',
    action: 'Fifteen minutes a day of their choosing, no phone. When you blow it, go back and say sorry. That teaches more than any lecture.' },
  { key: 'confidence', clinical: 'Low self-esteem', shelf: 8, match: /confiden|self respect|trust yourself|self talk|respected|command respect/,
    street: ['why do I feel like a loser', 'I hate myself', 'no confidence at all', 'how to stop feeling worthless'],
    answer: 'Low self-esteem is a bad opinion of yourself that you keep collecting evidence for. Confidence isn’t a feeling you wait for. It’s a record of promises kept.',
    action: 'Make one tiny promise to yourself today and keep it. Write it down. Do it again tomorrow. That’s the evidence file.' },
  { key: 'fear', clinical: 'Fear and anxious avoidance', shelf: 10, match: /fear|brave|courage|scared|take risks|hard things|in spite of fear/,
    street: ['too scared to do anything', 'I chicken out every time', 'fear is running my life', 'how to stop being a coward'],
    answer: 'Avoidance makes fear bigger. Every time you dodge the thing, your brain logs it as proof it was dangerous.',
    action: 'Make a ladder: the scary thing in ten small steps. Do step one today. Fear shrinks with exposure, not with thinking.' },
  { key: 'mental-toughness', clinical: 'Psychological resilience', shelf: 10, match: /mental(ly)? tough|mentally strong|resilien|inner strength|strong in tough|setbacks|warrior|stoic|character/,
    street: ['how to stop being so soft', 'I crack under pressure', 'how to get thick skin', 'I break down when shit goes wrong'],
    answer: 'Resilience is how fast you get back up, not whether you get knocked down. It’s trained like a muscle, with small hard things done on purpose.',
    action: 'Do one uncomfortable thing a day on purpose: cold shower, hard workout, the call you’re dodging. Log it.' },
  { key: 'grief', clinical: 'Grief and complicated grief', shelf: 10, match: /grief|loss/,
    street: ['how to get over losing everything', 'I can’t move on from losing them', 'it still hurts like hell years later'],
    answer: 'Grief is love with nowhere to go. Complicated grief is when it stays stuck at full strength for a long time. If that’s you, a grief counselor helps.',
    action: 'Give the grief a time and a place: ten minutes a day to feel it, write it, say the name. Then do one normal thing.' },
  { key: 'failure', clinical: 'Shame after failure', shelf: 1, match: /failure|feeling like a failure|self sabotage|rebuilding confidence/,
    street: ['I’m a failure at everything', 'I ruin everything good', 'I screwed up my whole life', 'why do I sabotage myself'],
    answer: 'Shame says “I am bad.” Guilt says “I did something bad.” Guilt can be fixed. Shame just keeps you stuck. Failure is an event, not an identity.',
    action: 'Write what happened in three plain sentences. Write the one lesson. Write the next move. Then make the move.' },
  { key: 'starting-over', clinical: 'Major life transition', shelf: 1, match: /start(ing)? over|start again|rebuild your life|rock bottom|losing everything|bankruptcy|job loss|back on your feet|second chance|comeback|recover from|move on from the past|bounce back|get your life together|divorce/,
    street: ['how to start over with nothing', 'lost everything and don’t know what to do', 'rock bottom what now', 'divorced and starting from zero'],
    answer: 'A big life transition breaks the old routine and the old identity at the same time. That’s why it hurts so much. It’s also why it’s the best time to build a new one.',
    action: 'Pick the floor: sleep, food, one walk, one task. Hold the floor for thirty days before you plan anything big.' },
  { key: 'midlife', clinical: 'Midlife crisis', shelf: 9, match: /midlife|at 40|change careers/,
    street: ['I’m 40 and my life is going nowhere', 'is this all there is', 'woke up at 45 and hate my life'],
    answer: 'A midlife crisis is the bill for years of living on default. It shows up as restlessness, regret and a hard question: is this it?',
    action: 'Do the audit: what do you want more of, less of, and none of? Pick one change and run it for 90 days before you blow anything up.' },
  { key: 'purpose', clinical: 'Lack of meaning (existential distress)', shelf: 9, match: /purpose|meaning|calling|direction|drifting|lost in life|what you want|what should i do|what you are good at|fulfilled|intention|life that matters|meaningful/,
    street: ['I feel lost in life', 'I don’t know what to do with my life', 'what’s the point of anything', 'just going through the motions'],
    answer: 'Feeling lost is what happens when you live on autopilot long enough. Purpose isn’t found in a flash. It’s built by doing things that matter to you and noticing which ones stick.',
    action: 'List five times you lost track of time doing something. Look for the pattern. Do more of that, on purpose, every day.' },
  { key: 'money', clinical: 'Financial stress', shelf: 3, match: /money|wealth|side business|income|blue collar/,
    street: ['always broke no matter what', 'living paycheck to paycheck', 'how to stop being broke', 'money stress is killing me'],
    answer: 'Financial stress hits the body like any other threat. Broke is usually a habit problem before it’s an income problem.',
    action: 'Write down every dollar you spend for 30 days. No changes yet. Just look. The leak shows itself.' },
  { key: 'career', clinical: 'Career stagnation', shelf: 3, match: /promoted|ahead at work|stand out|successful|goals|negotiat|lead people|success/,
    street: ['stuck in a dead end job', 'overlooked at work again', 'how to get my boss to notice me'],
    answer: 'Stagnation is when effort stops turning into progress. Usually the fix isn’t working harder. It’s working on the right thing where people can see it.',
    action: 'Find the one problem your boss loses sleep over. Solve a piece of it. Say so in one sentence.' },
  { key: 'mediocrity', clinical: 'Complacency', shelf: 4, match: /average|settling|standards|exceptional|excellence|best at what|elite|high performance|peak performance|performance|better every day|compete with yourself|master|deliberate practice|skill/,
    street: ['I’m just average at everything', 'settling for less', 'how to stop being mid', 'coasting through life'],
    answer: 'Complacency is the quiet drift into good enough. Nobody chooses average in one day. You choose it a little bit every day.',
    action: 'Raise one standard by a notch, just one: bedtime, workout, how you answer email. Hold it 90 days.' },
  { key: 'legacy', clinical: 'Generativity', shelf: 11, match: /legacy|remembered|lasts|mentor|pass on|name for yourself|reputation|personal brand|known for/,
    street: ['what will people say at my funeral', 'I want my life to mean something', 'I want my kids to be proud of me'],
    answer: 'Generativity is the drive to build something that outlives you: kids, work, the people you teach. It’s the antidote to feeling like your years are evaporating.',
    action: 'Teach one thing you know to one person this week. Legacy starts small and on purpose.' },
];

const all = phrases as { phrase: string; ids: string[] }[];

export interface LanePage { slug: string; query: string; kind: 'designed' | 'street'; lane: Lane; ids: string[] }

const fallback = LANES[0];
const laneFor = (p: string, ids: string[]) => {
  const hit = LANES.find((l) => l.match.test(p.toLowerCase()));
  if (hit) return hit;
  const sh = Number(ids[0]?.slice(1, 3)) - 1;
  return LANES.find((l) => l.shelf === sh) ?? fallback;
};

const pages: LanePage[] = [];
const seen = new Set<string>();
for (const p of all) {
  const slug = termSlug(p.phrase); if (seen.has(slug)) continue; seen.add(slug);
  pages.push({ slug, query: p.phrase, kind: 'designed', lane: laneFor(p.phrase, p.ids), ids: p.ids });
}
for (const l of LANES) for (const s of l.street) {
  const slug = termSlug(s); if (seen.has(slug)) continue; seen.add(slug);
  const ids = all.filter((p) => l.match.test(p.phrase)).flatMap((p) => p.ids);
  pages.push({ slug, query: s, kind: 'street', lane: l, ids: [...new Set(ids)].slice(0, 6) });
}
export const LANE_PAGES = pages;
export const findLanePage = (slug: string) => pages.find((p) => p.slug === slug);
