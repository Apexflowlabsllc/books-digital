'use client';

import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { cn } from '@/lib/utils';

const BooksConcierge = dynamic(() => import('./BooksConcierge').then((module) => module.BooksConcierge));

interface NavProps {
  userEmail?: string | null;
  accountMenu?: React.ReactNode;
}

const LINKS = [
  { href: '/books', label: 'Books' },
  /* Problem-first entry point: most visitors know the sentence, not the term. */
  { href: '/problems', label: 'Problems' },
  { href: '/series', label: 'Series' },
  { href: '/about-brian', label: 'Brian' },
  { href: '/brian-spiker-real-world-proof', label: 'Proof' },
  { href: '/bundles', label: 'Bundles' },
  /* Locked rule: every Apex Flow store carries Pulse. */
  { href: '/pulse', label: 'Pulse' },
];

export function Nav({ userEmail, accountMenu }: NavProps = {}) {
  const drawerRef = useRef<HTMLDialogElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  function openMenu() {
    drawerRef.current?.showModal();
    setMenuOpen(true);
  }

  function closeMenu() {
    drawerRef.current?.close();
  }

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 1024px)');
    const closeOnDesktop = () => {
      if (desktop.matches) drawerRef.current?.close();
    };
    desktop.addEventListener('change', closeOnDesktop);
    return () => desktop.removeEventListener('change', closeOnDesktop);
  }, []);

  return (
    <>
      <header
        className="sticky top-0 z-40 border-b border-[rgba(217,204,140,0.18)] backdrop-blur-xl"
        style={{
          background:
            'linear-gradient(180deg, rgba(0, 20, 40, 0.65) 0%, rgba(8, 6, 4, 0.55) 100%)',
        }}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-px"
          style={{
            background:
              'linear-gradient(90deg, transparent 0%, rgba(217,204,140,0.45) 50%, transparent 100%)',
          }}
        />
        <div className="container-x relative flex h-16 items-center justify-between">
          <Link href="/" prefetch={false} className="group flex items-center gap-2.5">
            <span
              aria-hidden
              className="text-base text-accent transition-transform duration-300 group-hover:rotate-180"
            >
              ▲
            </span>
            <span className="font-display text-[0.95rem] sm:text-[1.05rem] italic font-light text-cream tracking-tight">
              Apex Flow Publishing House
            </span>
          </Link>

          {/* Desktop nav */}
          <nav aria-label="Primary" className="hidden lg:block">
            <ul className="flex items-center gap-5">
              {LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    prefetch={false}
                    className={cn(
                      'group relative inline-flex min-h-11 items-center py-2 font-mono text-xs uppercase tracking-[0.3em] text-ink-dim transition-colors hover:text-accent',
                    )}
                  >
                    {link.label}
                    <span
                      aria-hidden
                      className="absolute -bottom-1.5 left-0 right-0 mx-auto h-px w-0 bg-accent transition-all duration-300 group-hover:w-full"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            {userEmail ? (
              <div className="hidden lg:block">
                {accountMenu}
              </div>
            ) : (
              <div className="hidden lg:flex items-center gap-3">
                <Link
                  href="/sign-in"
                  prefetch={false}
                  className="inline-flex min-h-11 items-center py-2 font-mono text-xs uppercase tracking-[0.3em] text-ink-dim transition-colors hover:text-accent"
                >
                  Sign in
                </Link>
                <Link
                  href="/sign-up"
                  prefetch={false}
                  className="cta-secondary inline-flex"
                  data-cursor-label="Open"
                >
                  <span>Sign up</span>
                </Link>
              </div>
            )}

            <BooksConcierge />
            {/* Hamburger — mobile only */}
            <button
              type="button"
              ref={menuButton}
              onClick={openMenu}
              aria-label="Open menu"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              className="mobile-menu-trigger lg:hidden flex h-11 w-11 items-center justify-center rounded-full border border-[rgba(217,204,140,0.35)] bg-[#001428]/60 backdrop-blur-sm transition-colors hover:border-accent hover:bg-[#4A5C44]/40"
            >
              <Menu className="h-5 w-5 text-accent" strokeWidth={2} />
            </button>
          </div>
        </div>
        <noscript>
          <style>{'.mobile-menu-trigger { display: none }'}</style>
          <details className="container-x lg:hidden">
            <summary className="flex min-h-11 cursor-pointer items-center text-accent">Menu</summary>
            <nav aria-label="Primary mobile">
              <ul className="pb-3">
                {LINKS.map((link) => (
                  <li key={link.href}><a className="flex min-h-11 items-center" href={link.href}>{link.label}</a></li>
                ))}
                <li><a className="flex min-h-11 items-center" href={userEmail ? '/account' : '/sign-in'}>{userEmail ? 'Your account' : 'Sign in'}</a></li>
                {!userEmail && <li><a className="flex min-h-11 items-center" href="/sign-up">Sign up</a></li>}
              </ul>
            </nav>
          </details>
        </noscript>
      </header>

      <dialog
        id="mobile-menu"
        ref={drawerRef}
        aria-label="The library menu"
        onClose={() => {
          setMenuOpen(false);
          if (menuButton.current?.getClientRects().length) menuButton.current.focus();
        }}
        className="mobile-menu lg:hidden"
      >
        <aside className="flex h-full flex-col bg-gradient-to-b from-[#001428] to-[#080604]">
          <div className="flex items-center justify-between border-b border-[rgba(217,204,140,0.2)] px-6 py-5">
            <span className="font-mono text-xs uppercase tracking-[0.4em] text-accent/80">
              The library · Menu
            </span>
            <button
              type="button"
              aria-label="Close menu"
              onClick={closeMenu}
              autoFocus
              className="flex h-11 w-11 items-center justify-center rounded-full border border-[rgba(217,204,140,0.35)] bg-[#001428]/40 transition-colors hover:border-accent hover:bg-[#4A5C44]/40"
            >
              <X className="h-5 w-5 text-accent" strokeWidth={2} />
            </button>
          </div>

          <nav aria-label="Primary mobile" className="flex-1 overflow-y-auto px-6 py-8">
            <ul className="flex flex-col gap-1">
              {LINKS.map((link, i) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    prefetch={false}
                    onClick={closeMenu}
                    className="group flex items-center justify-between border-b border-[rgba(217,204,140,0.08)] py-4 transition-colors hover:border-accent/40"
                  >
                    <span className="flex items-center gap-4">
                      <span className="font-mono text-xs uppercase tracking-[0.35em] text-accent/60">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <span className="font-display text-[1.4rem] font-light text-cream transition-colors group-hover:text-accent">
                        {link.label}
                      </span>
                    </span>
                    <span aria-hidden className="text-accent/40 transition-transform group-hover:translate-x-1 group-hover:text-accent">
                      →
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex flex-col gap-3 border-t border-[rgba(217,204,140,0.2)] px-6 py-6">
            {userEmail ? (
              <>
                <p className="font-mono text-xs uppercase tracking-[0.35em] text-accent/70">
                  Signed in · {userEmail}
                </p>
                <Link
                  href="/account"
                  onClick={closeMenu}
                  className="cta-primary w-full justify-center"
                >
                  <span>Your account</span>
                </Link>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <Link
                  href="/sign-in"
                  prefetch={false}
                  onClick={closeMenu}
                  className="cta-secondary w-full justify-center"
                >
                  <span>Sign in</span>
                </Link>
                <Link
                  href="/sign-up"
                  prefetch={false}
                  onClick={closeMenu}
                  className="cta-primary w-full justify-center"
                >
                  <span>Sign up</span>
                </Link>
              </div>
            )}
          </div>
        </aside>
      </dialog>
    </>
  );
}
