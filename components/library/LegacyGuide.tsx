
'use client';
import { useRef,useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { crisisLanguage, legacyQuestions, matchLegacyQuestion, normalizeGuideText, type LegacyQuestion } from '@/lib/legacyQuestions';

type Book = {slug:string;title:string;why:string};
type Results = {crisis?:boolean;topic?:LegacyQuestion;books?:Book[]};
type CatalogRow = [slug:string,title:string,description:string,headings:string[]];
const common = new Set('about after again also and are before being can could doing feel feelings find from get getting going have help here how into its just keep like more most need only our really should some that the them then there these they this things through too very want was what when where which while who will with work would you your'.split(' '));
function tokens(text:string) {
  return [...new Set(normalizeGuideText(text).split(' ').filter(word=>word.length>=3&&!common.has(word)))];
}

export function LegacyGuide({ titles }: { titles:Record<string,string> }) {
  const [query,setQuery]=useState('');
  const [result,setResult]=useState<Results|null>(null);
  const [loading,setLoading]=useState(false);
  const catalog=useRef<Promise<CatalogRow[]>|null>(null);
  const request=useRef(0);
  const display=useRef<HTMLDivElement>(null);
  const publish=(next:Results)=>{
    setResult(next);setLoading(false);
    requestAnimationFrame(()=>display.current?.focus({preventScroll:true}));
  };
  async function submit(){
    if(!query.trim())return;
    const version=++request.current;
    if(crisisLanguage(query)){publish({crisis:true});return;}
    const topic=matchLegacyQuestion(query);
    if(topic){
      publish({topic,books:topic.books.flatMap(book=>titles[book.slug]?[{...book,title:titles[book.slug]}]:[])});
      return;
    }
    setLoading(true);setResult(null);
    try{
      if(!catalog.current)catalog.current=fetch('/legacy/guide-index.json').then(response=>{if(!response.ok)throw Error('Catalog unavailable');return response.json();});
      const items=await catalog.current;
      if(request.current!==version)return;
      const words=tokens(query);
      const results=items.flatMap(([slug,title,description,headings])=>{
        const headline=tokens(title);
        const chapters=headings.map(heading=>({heading,count:tokens(heading).filter(word=>words.includes(word)).length})).sort((a,b)=>b.count-a.count);
        const descriptionWords=tokens(description);
        const matches=words.filter(word=>descriptionWords.includes(word)||headline.includes(word)||chapters.some(chapter=>tokens(chapter.heading).includes(word)));
        const score=words.reduce((sum,word)=>sum+(headline.includes(word)?5:0)+(descriptionWords.includes(word)?1:0),0)+(chapters[0]?.count??0)*3;
        if(score<4 || matches.length===0 || (matches.length<2&&headline.every(word=>!matches.includes(word))&&(chapters[0]?.count??0)<1))return [];
        return [{slug,title,score,why:chapters[0]?.count?'Includes a section called “'+chapters[0].heading+'”.':description}];
      }).sort((a,b)=>b.score-a.score).slice(0,3);
      publish({books:results});
    }catch{
      catalog.current=null;
      if(request.current===version)publish({});
    }
  }
  return <section id="reading-guide" className="legacy-guide" aria-labelledby="reading-guide-title">
    <p className="legacy-line"><span aria-hidden="true">✦</span> The reading guide</p>
    <h2 id="reading-guide-title">What are you going through right now?</h2>
    <p>Tell us what’s on your mind. The guide looks for books in this library that speak to it.</p>
    <form onSubmit={e=>{e.preventDefault();void submit();}}>
      <label htmlFor="legacy-fear">What’s your biggest fear or challenge?</label>
      <textarea id="legacy-fear" rows={2} value={query} maxLength={420} onChange={e=>{setQuery(e.target.value);request.current++;setLoading(false);setResult(null);}} placeholder="I keep replaying everything I said at work…" required />
      <small>Your words stay in this browser.</small>
      <button type="submit" className="legacy-gold" disabled={loading}>{loading?'Looking through the shelves…':'Find a book'} <ArrowRight size={17}/></button>
    </form>
    {result&&<div className="legacy-guide-result" ref={display} tabIndex={-1} aria-live="polite">
      {result.crisis ? <>
        <h3>988 Suicide &amp; Crisis Lifeline</h3>
        <p>If you’re in the U.S., <a href="tel:988">call 988</a> or <a href="sms:988">text 988</a> now for free, confidential support. You can also <a href="https://988lifeline.org/">chat with a counselor</a>. If someone is in immediate danger, call emergency services. Outside the U.S., contact your local crisis line or emergency services.</p>
      </> : <>
        {result.topic&&<p>{result.topic.answer} <a href={'/questions/'+result.topic.slug}>Read more and see sources</a></p>}
        {(result.books?.length??0)>0 ? <>
          <h3>{result.topic?'Books written for this challenge':'Books with related chapters'}</h3>
          <ul>{result.books!.map(book=><li key={book.slug}><a href={'/books/'+book.slug}>{book.title}</a><p>{book.why}</p></li>)}</ul>
        </> : <p>I didn’t find a close match. Try a more specific phrase or <a href="/questions">browse the questions</a>.</p>}
      </>}
    </div>}
    <p style={{marginTop:22,marginBottom:0}}><a className="legacy-series-next" href="/questions">See all reader questions <ArrowRight size={15}/></a></p>
  </section>;
}
