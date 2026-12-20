import { redirect } from 'next/navigation';
import { findTitle } from '@/lib/library';
import { filmsFor } from '@/lib/dailyReading';
export default async function PodcastEpisodePage({params}:{params:Promise<{slug:string}>}):Promise<never> {
  const {slug} = await params;
  const book = findTitle(slug);
  if (!book) redirect('/podcast');
  redirect('/books/'+book.slug+(filmsFor(book.id).some(m=>m.kind==='podcast')?'#podcast':''));
}
