import { retailOffer, titles, usd } from '@/lib/library';
import retailers from '@/lib/hall-retailers.json';

export const dynamic = 'force-static';

export function GET() {
  const offers = Object.fromEntries(titles.flatMap(book => {
    const apple = retailOffer(book);
    const stores = [
      ...(apple ? [{ name: apple.name, url: apple.url }] : []),
      ...(retailers[book.id as keyof typeof retailers] ?? []),
    ];
    return stores.length ? [[book.slug, { stores, price: usd.format(apple?.price ?? 6.99) }]] : [];
  }));
  return Response.json(offers);
}
