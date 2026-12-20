
import { notFound } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { JsonLdSchema } from '@/components/JsonLdSchema';
import { LibraryShell } from '@/components/library/LibraryShell';
import { legacyQuestions } from '@/lib/legacyQuestions';
import { editionBook,findTitle } from '@/lib/library';
import { bookEditions } from '@/lib/bookEditions';
import { buildMetadata } from '@/lib/seo';
import { env } from '@/lib/env';

type Props={params:Promise<{slug:string}>};
export function generateStaticParams(){return legacyQuestions.map(({slug})=>({slug}));}
export async function generateMetadata({params}:Props){
  const {slug}=await params;
  const topic=legacyQuestions.find(question=>question.slug===slug);
  if(!topic)return {};
  return buildMetadata({title:topic.question,description:topic.answer,path:'/questions/'+topic.slug});
}
export default async function QuestionPage({params}:Props){
  const {slug}=await params;
  const topic=legacyQuestions.find(question=>question.slug===slug);
  if(!topic)notFound();
  const hits=topic.books.flatMap(item=>{const book=findTitle(item.slug);return book?[{...item,book}]:[];});
  const schema={
    '@context':'https://schema.org','@type':'FAQPage','@id':env.siteUrl+'/questions/'+slug+'#question',
    mainEntity:[[topic.question,topic.answer],[topic.followup,topic.followupAnswer]].map(([name,text])=>({
      '@type':'Question',name,acceptedAnswer:{'@type':'Answer',text},
    })),
    mentions:hits.map(({book})=>({'@type':'Book','@id':env.siteUrl+'/books/'+book.slug+'#book',name:book.title,url:env.siteUrl+'/books/'+book.slug,
      author:{'@type':'Person',name:'Brian Spiker'},
      workExample:bookEditions(editionBook(book)).filter(({isbn})=>isbn).map(({isbn,schemaFormat})=>({
        '@type':'Book',isbn,bookFormat:'https://schema.org/'+schemaFormat,
      })),
    })),
  };
  return <LibraryShell><article className="legacy-question">
    <JsonLdSchema bundle={null} fallback={[schema]}/>
    <a href="/questions">All reader questions</a>
    <h1>{topic.question}</h1>
    <p>{topic.answer}</p>
    <p><a href={topic.sourceUrl}>{topic.sourceName} <span aria-hidden="true">↗</span></a></p>
    <h2>Try these books</h2>
    <ul>{hits.map(({slug,book,why})=><li key={slug}><a href={'/books/'+slug}>{book.title}</a><br/>{why}</li>)}</ul>
    <details><summary>{topic.followup}</summary><p>{topic.followupAnswer}</p></details>
    <p style={{marginTop:20}}><a href="/#reading-guide">Find a book for your situation <ArrowRight size={15} aria-hidden="true" style={{display:'inline'}}/></a></p>
  </article></LibraryShell>;
}
