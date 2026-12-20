import { ArrowRight } from 'lucide-react';
import { LibraryShell } from '@/components/library/LibraryShell';

export default function NotFound() {
  return (
    <LibraryShell>
      <section className="af-wrap af-index-hero">
        <h1>Page not found</h1>
        <p>Search the catalog or browse all series to find your book.</p>
        <a href="/books" className="af-text-link">Browse all books <ArrowRight size={19} aria-hidden="true" /></a>
      </section>
    </LibraryShell>
  );
}

