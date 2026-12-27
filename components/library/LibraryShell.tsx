import network from '@/components/ecosystem/network-directory.json';
import { Ticker } from './Ticker';
import './bookstore.css';
import { ArrowUpRight, Search } from 'lucide-react';
import type { ReactNode } from 'react';
import { christmasCheckoutSet } from '@/lib/christmas-catalog';

export function LibraryHeader({ account }: { account?: ReactNode }) {
  return (
    <>
    <Ticker />
    <header className="af-header">
      <div className="af-wrap af-header-inner">
        <a className="af-brand" href="/">
          <span className="af-brand-mark hall-brand-mark" aria-hidden="true"><img src="/hall-logo.jpg" alt="" width={36} height={36} /></span>
          <span className="af-brand-big">Apex Flow Publishing House</span>
        </a>
        <nav aria-label="Main navigation" className="af-nav">
          <a href="/books"><Search className="af-search-icon" size={17} aria-hidden="true" /> Books</a>
          <a href="/guides">Guides</a>
          <a href="/series">Series</a>
          <a href="/bundles">Bundles</a>
          <a className="af-nav-how" href="/how-it-works">How it works</a>
          {christmasCheckoutSet() && <a className="af-nav-sale" href="/christmas">Sale</a>}
          <a className="af-nav-pulse" href="/pulse">Pulse</a>
          <a className="af-nav-about" href="/about-brian">Author</a>
          {account}
        </nav>
      </div>
    </header>
    </>
  );
}

export function LibraryFooter() {
  return (
    <footer className="af-footer">
      <div className="af-wrap af-footer-inner">
        <div>
          <a className="af-brand" href="/">
            <span className="af-brand-mark hall-brand-mark" aria-hidden="true"><img src="/hall-logo.jpg" alt="" width={36} height={36} /></span>
            <span>Apex Flow<span className="af-brand-sub">Publishing House</span></span>
          </a>
          <p>Independent publishing by Brian Spiker.</p>
        </div>
        <nav aria-label="Footer navigation">
          <a href="/books">All books</a>
          <a href="/guides">2027 topic hubs</a>
          <a href="/books/luke-and-theros">Luke and Theros</a>
          <a href="/series">All series</a>
          <a href="/problems">Find by problem</a>
          <a href="/about-brian">The author</a>
          <a href="/contact">Contact</a>
          <a href="https://www.apexflowlabs.com/legal/privacy">Privacy Policy</a>
          <a href="https://www.apexflowlabs.com/legal/terms">Terms</a>
          <a href="/pulse">Apex Pulse <ArrowUpRight size={15} aria-hidden="true" /></a>
        </nav>
      </div>
      <div className="af-wrap af-network">
        <p className="af-network-title">The Apex Flow network</p>
        <div className="af-network-grid">
          <div>
            <h2>Apex Flow Labs</h2>
            <a href={network.parent.url}>Apex Flow Labs home</a>
            <a href="/pulse">Apex Flow Pulse</a>
            <a href="https://www.youtube.com/channel/UCdH5KNMf2a7YbTSUJTAuK7A" target="_blank" rel="noopener me">Publishing on YouTube</a>
            <a href="https://www.facebook.com/1204899492712789" target="_blank" rel="noopener me">Publishing on Facebook</a>
            <a href="https://www.pinterest.com/apexflowpublishing/" target="_blank" rel="noopener me">Publishing on Pinterest</a>
          </div>
        </div>
        <p className="af-network-copy">© {new Date().getFullYear()} Apex Flow Labs LLC</p>
      </div>
    </footer>
  );
}

export function LibraryShell({ children, storefront = false }: { children: ReactNode; storefront?: boolean }) {
  return (
    <div className={storefront ? 'af-site af-storefront' : 'af-site'}>
      <a className="af-skip" href="#main-content">Skip to content</a>
      <LibraryHeader />
      <main id="main-content" tabIndex={-1}>{children}</main>
      <LibraryFooter />
    </div>
  );
}
