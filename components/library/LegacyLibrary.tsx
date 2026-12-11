
'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, BookOpen, ChevronLeft, ChevronRight, Compass, Volume2, VolumeX, X } from 'lucide-react';
import type { createHall, HallBook, HallShelf } from './legacyHall';

type Shelf = { name: string; slug: string };
type Offer = { stores:{name:string;url:string}[];price:string };
type Scene = ReturnType<typeof createHall>;
type Chapter = [string,string];

function reduceGraphics() {
  return matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function useStaticView() {
  const network=(navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number });
  return reduceGraphics() || new URLSearchParams(location.search).has('static')
    || network.connection?.saveData === true || (network.deviceMemory ?? 8) <= 2;
}

function chime(context: AudioContext, flip = false) {
  void context.resume().catch(()=>{});
  const time=context.currentTime;
  (flip?[220,329.63,440]:[261.63,392,523.25]).forEach((pitch,i)=>{
    const note=context.createOscillator(), gain=context.createGain(), start=time+i*.04;
    note.type='sine';note.frequency.value=pitch;
    gain.gain.setValueAtTime(.0001,start);
    gain.gain.exponentialRampToValueAtTime(.035/(i+1),start+.025);
    gain.gain.exponentialRampToValueAtTime(.0001,start+.48);
    note.connect(gain);gain.connect(context.destination);
    note.start(start);note.stop(start+.51);
  });
}

export function LegacyLibrary({ shelves }:{shelves:Shelf[]}) {
  const corridor=useRef<HTMLElement>(null);
  const host=useRef<HTMLDivElement>(null);
  const chapterHeading=useRef<HTMLHeadingElement>(null);
  const bookHeading=useRef<HTMLHeadingElement>(null);
  const scene=useRef<Scene|null>(null);
  const audio=useRef<AudioContext|null>(null);
  const generation=useRef(0);
  const selected=useRef<HallBook|null>(null);
  const readerAbort=useRef<AbortController|null>(null);
  const chapterState=useRef({data:[] as Chapter[], index:-1});
  const progressLock=useRef<number|null>(null);
  const scrollFraction=useRef(0);
  const introTimer=useRef<ReturnType<typeof setTimeout> | null>(null);
  const browseControls=useRef<HTMLSelectElement>(null);
  const [mode,setMode]=useState<'still'|'loading'|'live'>('still');
  const [fallback,setFallback]=useState(false);
  const [hall,setHall]=useState<HallShelf[]>([]);
  const [hovered,setHovered]=useState<HallBook|null>(null);
  const [book,setBook]=useState<HallBook|null>(null);
  const [reading,setReading]=useState(false);
  const [loading,setLoading]=useState(false);
  const [revealed,setRevealed]=useState(false);
  const [readError,setReadError]=useState(false);
  const [chapters,setChapters]=useState<Chapter[]>([]);
  const [index,setIndex]=useState(-1);
  const [showContents,setShowContents]=useState(false);
  const [sound,setSound]=useState(false);
  const [series,setSeries]=useState('-1');
  const [selectedTitle,setSelectedTitle]=useState('');
  const [distance,setDistance]=useState(0);
  const [room,setRoom]=useState(0);
  const [offers,setOffers]=useState<Record<string,Offer>|null>(null);

  const closeReader=useCallback(()=>{
    scene.current?.close();
    readerAbort.current?.abort();
    readerAbort.current=null;
    selected.current=null;
    setSelectedTitle('');
    setBook(null);setRevealed(false);setReading(false);setLoading(false);setReadError(false);setShowContents(false);
    setChapters([]);setIndex(-1);
    chapterState.current={data:[],index:-1};
    progressLock.current=null;
    requestAnimationFrame(()=>browseControls.current?.focus({preventScroll:true}));
  },[]);

  const leave=useCallback((still=true)=>{
    if(introTimer.current)clearTimeout(introTimer.current);
    scene.current?.dispose();
    scene.current=null;generation.current++;
    closeReader();
    setMode('still');setFallback(still);setHovered(null);
  },[closeReader]);

  const openReader=useCallback(async ()=>{
    const active=selected.current;
    if(!active || readerAbort.current)return;
    const request=new AbortController();
    readerAbort.current=request;
    setLoading(true);setReadError(false);
    if(audio.current) chime(audio.current);
    try {
      const res=await fetch('/legacy/read/'+active.id+'.json',{signal:request.signal});
      if(!res.ok) throw Error('Preview request failed');
      const data:Chapter[]=await res.json();
      if(selected.current!==active || request.signal.aborted) return;
      if(!data.length) throw Error('Preview is empty');
      chapterState.current={data,index:0};
      setChapters(data);setIndex(0);setReading(true);
      scene.current?.readBook({title:data[0][0],text:data[0][1],label:'First page · 1 / '+data.length});
      requestAnimationFrame(()=>chapterHeading.current?.focus({preventScroll:true}));
    } catch {
      if(!request.signal.aborted) setReadError(true);
    } finally {
      if(readerAbort.current===request){readerAbort.current=null;setLoading(false);}
    }
  },[]);

  const showPage=useCallback((next:number)=>{
    const {data,index:previous}=chapterState.current;
    if(next<0 || next>data.length || next===previous)return;
    const page=data[next];
    scene.current?.turnPage(page
      ? {title:page[0],text:page[1],label:'First page · '+(next+1)+' / '+data.length}
      : {title:'Keep reading',text:selected.current?.title??'',label:'Continue with the complete book'},next>previous?1:-1);
    chapterState.current={data,index:next};
    setIndex(next);setShowContents(false);
    if(audio.current)chime(audio.current,true);
    requestAnimationFrame(()=>chapterHeading.current?.focus({preventScroll:true}));
  },[]);

  useEffect(()=>{
    const media=matchMedia('(prefers-reduced-motion: reduce)');
    const check=()=>{if(useStaticView())leave();else setFallback(false);};
    check();media.addEventListener('change',check);
    return ()=>{
      media.removeEventListener('change',check);
      if(introTimer.current)clearTimeout(introTimer.current);
      scene.current?.dispose();scene.current=null;generation.current++;
      readerAbort.current?.abort();
      void audio.current?.close().catch(()=>{});
    };
  },[leave]);

  useEffect(()=>{
    const target=host.current;
    const handler=(e:Event)=>{
      const {index:current}=chapterState.current;
      if(current>=0)showPage(current+(e as CustomEvent<number>).detail);
    };
    target?.addEventListener('library-flip',handler);
    return ()=>target?.removeEventListener('library-flip',handler);
  },[showPage]);

  useEffect(()=>{
    if(mode!=='live')return;
    const syncProgress=()=>{
      const section=corridor.current;
      if(!section||!host.current)return;
      const travel=Math.max(1,section.clientHeight-host.current.clientHeight);
      const top=parseFloat(getComputedStyle(host.current.parentElement!).top)||0;
      const value=Math.min(1,Math.max(0,(top-section.getBoundingClientRect().top)/travel));
      if (Math.abs(value-scrollFraction.current)>.002) setSeries('-1');
      scrollFraction.current=value;
      const progress=progressLock.current ?? value;
      scene.current?.progress(progress);
      setDistance(Math.round(value*100));
    };
    syncProgress();
    window.addEventListener('scroll',syncProgress,{passive:true});
    window.addEventListener('resize',syncProgress,{passive:true});
    return ()=>{window.removeEventListener('scroll',syncProgress);window.removeEventListener('resize',syncProgress);};
  },[mode]);

  useEffect(()=>{
    const keypress=(e:KeyboardEvent)=>{
      if(e.key==='Escape' && selected.current) closeReader();
      if(!selected.current || chapterState.current.index<0 || e.altKey || e.ctrlKey || e.metaKey || (e.target instanceof HTMLElement && e.target.matches('select,input,textarea')))return;
      if(e.key==='ArrowRight')showPage(chapterState.current.index+1);
      if(e.key==='ArrowLeft')showPage(chapterState.current.index-1);
    };
    window.addEventListener('keydown',keypress);
    return ()=>window.removeEventListener('keydown',keypress);
  },[closeReader,showPage]);

  const enter=useCallback(async ()=>{
    if(!host.current || useStaticView() || scene.current)return;
    const pending=++generation.current;
    const began=performance.now();
    setMode('loading');
    introTimer.current=setTimeout(()=>{if(pending===generation.current)leave();},14000);
    try {
      const [response,{createHall}]=await Promise.all([fetch('/wall/catalog.json'),import('./legacyHall')]);
      if(!response.ok)throw Error('Catalog request failed');
      const shelves:HallShelf[]=await response.json();
      if(!host.current || pending!==generation.current)return;
      const active=createHall(host.current,shelves,{
        hover:setHovered,
        select:chosen=>{
          selected.current=chosen;progressLock.current=scrollFraction.current;
          setBook(chosen);setHovered(null);
          if(audio.current)chime(audio.current);
        },
        reveal:()=>{
          setRevealed(true);
          requestAnimationFrame(()=>bookHeading.current?.focus({preventScroll:true}));
        },
        room:setRoom,
        ready:()=>{
          if(pending!==generation.current)return;
          if(introTimer.current)clearTimeout(introTimer.current);
          introTimer.current=setTimeout(()=>{
            if(pending===generation.current)setMode('live');
          },Math.max(0,1100-(performance.now()-began)));
        },
        loss:()=>leave(),
      });
      scene.current=active;setHall(shelves);setSeries('-1');setSelectedTitle('');
    } catch {
      if(pending===generation.current)leave();
    }
  },[leave]);

  useEffect(()=>{
    const media=matchMedia('(prefers-reduced-motion: reduce)');
    const start=()=>{if(!useStaticView())void enter();};
    start();
    media.addEventListener('change',start);
    return ()=>media.removeEventListener('change',start);
  },[enter]);

  useEffect(()=>{
    if(!book || offers)return;
    const abort=new AbortController();
    fetch('/wall/retailers.json',{signal:abort.signal})
      .then(response=>response.ok ? response.json() : Promise.reject(new Error('Retailer listings unavailable')))
      .then(setOffers)
      .catch(()=>{});
    return ()=>abort.abort();
  },[book,offers]);

  function goTo(destination: number, behavior: ScrollBehavior) {
    const section=corridor.current;
    if(!section)return;
    const travel=section.clientHeight-(host.current?.clientHeight ?? 0);
    const stage=host.current?.parentElement;
    const top=stage?parseFloat(getComputedStyle(stage).top)||0:0;
    window.scrollTo({
      top:window.scrollY+section.getBoundingClientRect().top-top+destination*travel,
      behavior,
    });
  }

  function chooseShelf(value: string) {
    if(selected.current)closeReader();
    setSeries(value);
    setSelectedTitle('');
    scene.current?.invalidateQueue();
    const destination=Number(value)/(shelves.length-1);
    scrollFraction.current=destination;
    scene.current?.progress(destination);
    goTo(destination,'instant');
  }

  function walk(direction: number) {
    const index=Math.min(shelves.length-1,Math.max(0,room+direction));
    goTo(index/(shelves.length-1),'smooth');
  }

  function chooseSound() {
    if(audio.current){
      void audio.current.close().catch(()=>{});
      audio.current=null;setSound(false);return;
    }
    if(typeof AudioContext==='undefined')return;
    audio.current=new AudioContext();
    chime(audio.current);setSound(true);
  }
  const current=index>=0 ? chapters[index]:undefined;
  const buy=book ? offers?.[book.slug]:undefined;
  const shelfOptions=hall[series==='-1'?room:Number(series)]?.books??[];
  const activeShelf=book ? hall.find(item=>item.books.some(entry=>entry.slug===book.slug)):undefined;
  const purchase=buy && <div className="legacy-purchase">
    <strong>Ebook · {buy.price}</strong>
    <div className="legacy-store-links">
      {buy.stores.map(store=><a key={store.name} className="legacy-glass" href={store.url} data-track="legacy_buy_from_preview">Buy on {store.name} <ArrowRight size={16}/></a>)}
    </div>
  </div>;

  return (
    <section className="legacy-flight hall-v3" data-mode={mode} ref={corridor} aria-label="The grand library hall">
      <div className="legacy-stage">
        <picture className="legacy-poster" aria-hidden="true">
          <source media="(max-width: 680px)" srcSet="/hall/poster-portrait.webp" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/hall/poster-landscape.webp" alt="" width={1440} height={900} fetchPriority="high" />
        </picture>
        <div ref={host} className="legacy-canvas" aria-hidden="true" />
        {mode==='still' && (
          <>
            <div className="legacy-veil" aria-hidden="true" />
            <div className="legacy-hero-copy">
              <p className="legacy-line">The Brian Spiker collection</p>
              <h1>The Grand <em>Hall</em></h1>
              <p>Walk a grand hall of 636 self-help books. Pull one from the shelf and read a page before you choose.</p>
              <div className="legacy-hero-actions">
                {fallback
                  ? <a className="legacy-gold" href="#hall-series">Go to a series <ArrowDown size={18}/></a>
                  : <button type="button" className="legacy-gold" data-track="legacy_enter_library" onClick={()=>void enter()}>Enter the library <ArrowRight size={20}/></button>}
                <a className="legacy-glass" href="/books">See all books</a>
              </div>
              <form className="legacy-quick-search" action="/books">
                <label htmlFor="legacy-quick-search">What are you looking for today?</label>
                <div><input id="legacy-quick-search" name="q" type="search" autoComplete="off" placeholder="Title, topic, or keyword"/><button type="submit" aria-label="Search books"><ArrowRight size={19}/></button></div>
                <a href="#reading-guide">I need help <ArrowDown size={14}/></a>
              </form>
            </div>
          </>
        )}
        {mode!=='still' && (
          <div className="hall-intro" data-phase={mode} aria-hidden={mode==='live'}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/hall-logo.jpg" width={134} height={134} alt="Apex Flow Publishing House" />
            <p role="status">Lighting the hall</p>
            <button className="hall-intro-skip" type="button" tabIndex={mode==='live'?-1:0} onClick={()=>leave()}>Browse without 3D</button>
          </div>
        )}
        {mode==='live' && (
          <>
            <div className="legacy-hall-bar">
              <div className="hall-title" data-arrival={distance<2 && !book}>
                <p className="hall-collection">The Brian Spiker collection</p>
                <h1 className="legacy-hall-heading">The Grand <em>Hall</em></h1>
                <p className="hall-description">636 books across twelve reading rooms.</p>
              </div>
              <div className="legacy-tools">
                <button type="button" className="legacy-icon" title="Browse without 3D" aria-label="Browse without 3D" onClick={()=>leave()}><Compass size={18}/></button>
                <button type="button" className="legacy-icon" title={sound?'Mute library sounds':'Enable library sounds'} aria-label={sound?'Mute library sounds':'Enable library sounds'} aria-pressed={sound} onClick={chooseSound}>{sound?<Volume2 size={18}/>:<VolumeX size={18}/>}</button>
              </div>
            </div>
            {!book && (
              <div className="legacy-navigation">
                {hovered
                  ? <p className="legacy-book-label">{hovered.title}</p>
                  : <div className="hall-room-caption" key={room}>
                    <p>{shelves[room]?.name}</p>
                    <span>{room===0 && distance<2 ? 'Scroll to explore. Select a book to open.' : 'Select a book or keep exploring.'}</span>
                  </div>}
                <div className="legacy-control-panel">
                  <button type="button" className="legacy-icon" aria-label="Walk back" onClick={()=>walk(-1)}><ArrowLeft size={18}/></button>
                  <label className="legacy-select"><span className="sr-only">Go to a series</span>
                    <select ref={browseControls} aria-label="Go to a series" value={series==='-1'?String(room):series} onChange={e=>chooseShelf(e.target.value)}>
                      {shelves.map((shelf,i)=><option key={shelf.slug} value={i}>{shelf.name}</option>)}
                    </select>
                  </label>
                  {shelfOptions.length>0&&<label className="legacy-select"><span className="sr-only">Choose a book</span>
                    <select aria-label="Choose a book" value={selectedTitle} onChange={e=>{setSelectedTitle(e.target.value);if(e.target.value)scene.current?.open(e.target.value);}}>
                      <option value="">Choose a book</option>{shelfOptions.map(entry=><option key={entry.slug} value={entry.slug}>{entry.title}</option>)}
                    </select>
                  </label>}
                  <button type="button" className="legacy-icon" aria-label="Walk forward" onClick={()=>walk(1)}><ArrowRight size={18}/></button>
                </div>
                <a className="legacy-skip-guide" href="#hall-series">Browse the series <ArrowDown size={15}/></a>
                <div className="legacy-progress" aria-hidden="true"><i style={{transform:'scaleX('+distance/100+')'}} /></div>
              </div>
            )}
            {book && (
              <aside className={'legacy-interaction'+(reading?' legacy-reading':'')+(!revealed?' legacy-revealing':'')} aria-label={reading ? 'Book preview' : 'Selected book'}>
                <div className="legacy-interaction-top">
                  <div className="legacy-line">{activeShelf?.name ?? 'The Brian Spiker collection'}</div>
                  <button type="button" className="legacy-icon" aria-label="Return the book to the shelf" onClick={closeReader}><X size={20}/></button>
                </div>
                {!reading ? (
                  <>
                    <h2 ref={bookHeading} tabIndex={-1}>{book.title}</h2>
                    {revealed && purchase}
                    {revealed && (
                    <div className="legacy-hero-actions">
                      <button type="button" className="legacy-gold" data-track="legacy_open_preview" onClick={()=>void openReader()} disabled={loading}><BookOpen size={19}/>{loading?'Opening…':'Read a sample'}</button>
                      <a className="legacy-glass" href={'/books/'+book.slug}>Book details <ArrowRight size={16}/></a>
                    </div>
                    )}
                    {readError&&<p role="status">The preview did not load. Try Open again or visit the book page.</p>}
                  </>
                ):(
                  <>
                    <div className="legacy-reader-top">
                      <button type="button" className="legacy-chip" aria-expanded={showContents} onClick={()=>setShowContents(!showContents)}>Chapters</button>
                      <span>{current ? 'Preview '+(index+1)+' of '+chapters.length : 'End of preview'}</span>
                    </div>
                    {showContents?(
                      <nav className="legacy-chapters" aria-label="Chapters">
                        {chapters.map(([title],page)=><button key={page} type="button" className="legacy-chapter" onClick={()=>{if(index===page)setShowContents(false);else showPage(page);}}>{title}<ArrowRight size={14}/></button>)}
                      </nav>
                    ):(
                      <div key={index} className="legacy-page-text">
                        <h2 tabIndex={-1} ref={chapterHeading}>{current?.[0]??'Keep reading'}</h2>
                        {current ? current[1].split('\n\n').map((paragraph,n)=><p key={n}>{paragraph}</p>) :
                          <>
                            <p>Continue with {book.title} by Brian Spiker.</p>
                            {purchase ?? <a className="legacy-gold legacy-buy" href={'/books/'+book.slug}>See editions <ArrowRight size={17}/></a>}
                            {activeShelf&&<a className="legacy-series-next" href={'/series/'+activeShelf.slug}>More in {activeShelf.name} <ArrowRight size={15}/></a>}
                          </>}
                      </div>
                    )}
                    <div className="legacy-turn-controls">
                      <button type="button" className="legacy-icon" aria-label="Previous chapter preview" disabled={index<=0} onClick={()=>showPage(index-1)}><ChevronLeft size={22}/></button>
                      <span>Swipe the book or use the arrows</span>
                      <button type="button" className="legacy-icon" aria-label="Next chapter preview" disabled={index>=chapters.length} onClick={()=>showPage(index+1)}><ChevronRight size={22}/></button>
                    </div>
                  </>
                )}
              </aside>
            )}
          </>
        )}
      </div>
      <p className="legacy-stage-status sr-only" role="status">{mode==='loading'?'Opening the 3D library.':fallback?'The library is in still view.':mode==='live'?'3D library open. Select a series or explore the hall.':''}</p>
      <a className="legacy-hall-skip sr-only focus:not-sr-only" href="#hall-series"><Compass size={17}/> Skip 3D and go to a series</a>
    </section>
  );
}
