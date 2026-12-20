import { titles } from '@/lib/library';
import { ebookStores } from '@/lib/ebookStores';

export const dynamic = 'force-static';

export function GET() {
  const offers = Object.fromEntries(titles.flatMap(book => {
    const offer = ebookStores(book);
    return offer.stores.length ? [[book.slug, offer]] : [];
  }));
  return Response.json(offers);
}
