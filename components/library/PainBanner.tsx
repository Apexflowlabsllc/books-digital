
'use client';
import { useEffect,useState } from 'react';
import { ArrowUpRight,ChevronLeft,ChevronRight,Pause,Play } from 'lucide-react';
import { legacyQuestions } from '@/lib/legacyQuestions';

export function PainBanner(){
  const [item,setItem]=useState(0);
  const [paused,setPaused]=useState(false);
  const [engaged,setEngaged]=useState(false);
  const [announcement,setAnnouncement]=useState('');
  const question=legacyQuestions[item];
  useEffect(()=>{
    if(paused||engaged)return;
    const media=matchMedia('(prefers-reduced-motion: reduce)');
    if(media.matches)return;
    const change=()=>{if(media.matches)setPaused(true)};
    media.addEventListener('change',change);
    const id=window.setInterval(()=>setItem(i=>(i+1)%legacyQuestions.length),10500);
    return ()=>{clearInterval(id);media.removeEventListener('change',change);};
  },[paused,engaged]);
  const step=(delta:number)=>{
    const next=(item+delta+legacyQuestions.length)%legacyQuestions.length;
    setItem(next);setPaused(true);setAnnouncement(legacyQuestions[next].question);
  };
  return <aside className="legacy-banner" aria-label="Find books by what you’re going through" onPointerEnter={()=>setEngaged(true)} onPointerLeave={()=>setEngaged(false)} onFocus={()=>setEngaged(true)} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setEngaged(false)}}>
    <button type="button" aria-label="Previous question" onClick={()=>step(-1)}><ChevronLeft size={17}/></button>
    <a href={'/questions/'+question.slug} data-track="legacy_question_banner">{question.question} <ArrowUpRight size={15} style={{display:'inline'}} aria-hidden="true"/></a>
    <button type="button" aria-label="Next question" onClick={()=>step(1)}><ChevronRight size={17}/></button>
    <button type="button" aria-label={paused?'Play question rotation':'Pause question rotation'} onClick={()=>setPaused(!paused)}>{paused?<Play size={14}/>:<Pause size={14}/>}</button>
    <span className="sr-only" aria-live="polite">{announcement}</span>
  </aside>;
}
