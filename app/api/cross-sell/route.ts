import { getCatalog } from '@/lib/api';
import { pickShelfStarters } from '@/lib/relatedBooks';

export const revalidate = 300;

export async function GET() {
  const catalog = await getCatalog();
  const picks = pickShelfStarters(catalog?.books ?? [], 4).map((pick) => ({
    slug: pick.book.slug,
    title: pick.book.title,
    seriesName: pick.book.series_name,
    reason: pick.reason,
  }));
  return Response.json({ picks });
}
