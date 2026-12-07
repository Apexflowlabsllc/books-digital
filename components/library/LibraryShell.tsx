import { ArrowUpRight, BookOpen, Search } from 'lucide-react';
import type { ReactNode } from 'react';

export function LibraryHeader({ account }: { account?: ReactNode }) {
  return (
    <header className="af-header">
      <div className="af-wrap af-header-inner">
        <a className="af-brand" href="/" aria-label="Apex Flow Publishing House home">
          <span className="af-brand-mark"><BookOpen size={22} strokeWidth={2} aria-hidden="true" /></span>
          <span>Apex Flow<span className="af-brand-sub">Publishing House</span></span>
        </a>
        <nav aria-label="Main navigation" className="af-nav">
          <a href="/books"><Search className="af-search-icon" size={17} aria-hidden="true" /> Books</a>
          <a href="/series">Series</a>
          <a className="af-nav-about" href="/about-brian">Author</a>
          {account}
        </nav>
      </div>
    </header>
  );
}

export function LibraryFooter() {
  return (
    <footer className="af-footer">
      <div className="af-wrap af-footer-inner">
        <div>
          <a className="af-brand" href="/">
            <span className="af-brand-mark"><BookOpen size={22} strokeWidth={2} aria-hidden="true" /></span>
            <span>Apex Flow<span className="af-brand-sub">Publishing House</span></span>
          </a>
          <p>Independent publishing by Brian Spiker.</p>
        </div>
        <nav aria-label="Footer navigation">
          <a href="/books">All books</a>
          <a href="/series">All series</a>
          <a href="/problems">Find by problem</a>
          <a href="/about-brian">The author</a>
          <a href="/contact">Contact</a>
          <a href="/pulse">Apex Pulse <ArrowUpRight size={15} aria-hidden="true" /></a>
        </nav>
      </div>
    </footer>
  );
}

export function LibraryShell({ children }: { children: ReactNode }) {
  return (
    <div className="af-site">
      <a className="af-skip" href="#main-content">Skip to content</a>
      <LibraryHeader />
      <main id="main-content" tabIndex={-1}>{children}</main>
      <LibraryFooter />
    </div>
  );
}
