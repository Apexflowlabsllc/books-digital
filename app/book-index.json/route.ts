import { NextResponse } from 'next/server';
import { shelves, titles } from '@/lib/library';

export const dynamic = 'force-static';

// One small index so any book on any page can play the reveal scene with its whole series.
export function GET() {
  const books = titles.map((b) => {
    const d = String((b as { description?: string }).description ?? '');
    return { id: b.id, slug: b.slug, title: b.title, subtitle: String((b as { subtitle?: string }).subtitle ?? '').replace(/�/g, '’'), blurb: d.split('\n\nInside this book:')[0].trim(), number: b.number, shelf: b.shelf };
  });
  return NextResponse.json({ shelves: shelves.map((s) => s.name), books });
}
