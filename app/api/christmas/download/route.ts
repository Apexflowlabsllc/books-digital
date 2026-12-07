import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { CHRISTMAS_BONUSES } from '@/lib/christmas';
import { signChristmasFile } from '@/lib/christmas-storage';
import { paidChristmasOrder } from '@/lib/christmas-stripe';
import { holidayBundles } from '@/lib/holiday-bundles';

const privateHeaders = {
  'Cache-Control': 'private, no-store',
  'Referrer-Policy': 'no-referrer',
  'X-Robots-Tag': 'noindex, nofollow',
};

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams;
  try {
    const order = await paidChristmasOrder(query.get('session_id') ?? '');
    const file = query.get('file') ?? '';
    if (!order) return new Response('Order not found', { status: 404, headers: privateHeaders });

    const fixed = holidayBundles.find(({ id }) => id === order.offer.id);
    const bonus = fixed ? fixed.giftCard && file === fixed.id + '-gift-card.pdf'
      : CHRISTMAS_BONUSES.some(({ filename }) => filename === file);
    if (bonus) {
      const pdf = await readFile(path.join(process.cwd(), 'assets', 'christmas', file));
      return new Response(new Uint8Array(pdf), {
        headers: {
          ...privateHeaders,
          'Content-Type': 'application/pdf',
          'Content-Disposition': `attachment; filename="${file}"`,
        },
      });
    }

    const match = /^(s\d{2}_b\d{2})\.(epub|pdf|mp3|podcast\.mp3)$/.exec(file);
    if (!match || !order.books.includes(match[1]) || (fixed && match[2] !== 'epub') || (match[2] === 'mp3' && !order.offer.audio)) {
      return new Response('Download not found', { status: 404, headers: privateHeaders });
    }
    const url = await signChristmasFile(file);
    return new Response(null, { status: 302, headers: { ...privateHeaders, Location: url } });
  } catch {
    return new Response('Download temporarily unavailable', { status: 503, headers: privateHeaders });
  }
}
