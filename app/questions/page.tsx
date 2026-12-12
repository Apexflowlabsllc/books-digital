
import { LibraryShell } from '@/components/library/LibraryShell';
import { legacyQuestions } from '@/lib/legacyQuestions';
import { buildMetadata } from '@/lib/seo';

export const metadata=buildMetadata({title:'Reader questions',description:'Read answers to common questions about sleep, motivation, pressure, boundaries and starting over. Find Brian Spiker books on each topic.',path:'/questions'});

export default function QuestionsPage(){
  return <LibraryShell><article className="legacy-question">
    <h1>Reader questions</h1>
    <p>Start with what you’re going through.</p>
    <p><a href="/faq">All the questions people ask, answered</a></p>
    <ul>{legacyQuestions.map(topic=><li key={topic.slug}><a href={'/questions/'+topic.slug}>{topic.question}</a></li>)}</ul>
  </article></LibraryShell>;
}
