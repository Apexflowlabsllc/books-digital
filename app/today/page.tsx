import { redirect } from 'next/navigation';
import { dailyReading } from '@/lib/dailyReading';
export const dynamic = 'force-dynamic';
export default function Today(): never {
  redirect('/books/' + dailyReading().book.slug);
}
