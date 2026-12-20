import { LibraryShell } from '@/components/library/LibraryShell';
import { JsonLdSchema } from '@/components/JsonLdSchema';
import { buildMetadata } from '@/lib/seo';
import { env } from '@/lib/env';
import data from '@/lib/faq.json';

export const metadata=buildMetadata({title:'Questions people ask about discipline, stress, confidence and relationships',description:'Straight answers in everyday words, with the technical term for each, and Brian Spiker books on the same subject.',path:'/faq'});

export default function FaqPage(){
  const schema={'@context':'https://schema.org','@type':'FAQPage','@id':env.siteUrl+'/faq#faq',
    mainEntity:data.flatMap(s=>s.items.map(i=>({'@type':'Question',name:i.q,url:env.siteUrl+'/faq#'+i.id,acceptedAnswer:{'@type':'Answer',text:i.a}})))};
  return <LibraryShell><article className="legacy-question">
    <JsonLdSchema bundle={null} fallback={[schema]}/>
    <h1>Questions people ask</h1>
    <p>Plain answers, with the technical term for each. This is general information, not medical, legal or financial advice. In a crisis in the US, call or text 988.</p>
    <ul>{data.map(s=><li key={s.id}><a href={'#'+s.id}>{s.title}</a></li>)}</ul>
    {data.map(s=><section key={s.id} id={s.id}>
      <h2>{s.title}</h2>
      {s.items.map(i=><div key={i.id} id={i.id}>
        <h3>{i.q}</h3>
        <p><em>Also called: {i.term}.</em> {i.a}</p>
        {i.books.length>0&&<p>Books: {i.books.map((b,n)=><span key={b.slug}>{n>0&&', '}<a href={'/books/'+b.slug}>{b.title}</a></span>)}</p>}
      </div>)}
    </section>)}
    <p><a href="/encyclopedia">Self-help encyclopedia</a> · <a href="/questions">Reader questions</a> · <a href="/books">All books</a></p>
  </article></LibraryShell>;
}
