'use client';

import { useState } from 'react';
import Link from 'next/link';

export function TopHeader() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-slate-800/80 bg-[#060B18]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/"
          onClick={() => setMenuOpen(false)}
          className="flex items-center gap-2.5 text-white transition hover:opacity-90"
        >
          <span
            style={{ backgroundColor: '#38BDF8', color: '#020617' }}
            className="flex h-8 w-8 items-center justify-center rounded-lg font-mono text-sm font-black"
          >
            DX
          </span>
          <span className="text-lg font-extrabold tracking-tight">Drelvix</span>
        </Link>

        <nav className="hidden items-center gap-4 text-xs font-semibold sm:flex lg:gap-6">
          <Link href="/#features" className="dx-top-link whitespace-nowrap">
            4-Layer Engine
          </Link>
          <Link href="/#pricing" className="dx-top-link whitespace-nowrap">
            Pricing ($29 / $499 / $799+)
          </Link>
          <Link href="/nda" className="dx-top-link whitespace-nowrap">
            Mutual NDA
          </Link>
          <Link href="/contact" className="dx-top-link whitespace-nowrap">
            Contact
          </Link>
        </nav>

        <div className="flex items-center gap-2.5">
          <Link
            href="/#top"
            onClick={() => setMenuOpen(false)}
            style={{ backgroundColor: '#38BDF8', color: '#020617' }}
            className="whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-extrabold transition hover:opacity-90 sm:px-4"
          >
            Free 30s Scan →
          </Link>

          <button
            type="button"
            aria-label="Toggle Menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
            style={{ backgroundColor: '#0F172A', borderColor: '#334155' }}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border text-slate-200 transition hover:border-sky-400 sm:hidden"
          >
            {menuOpen ? (
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div
          style={{ backgroundColor: '#070E1E', borderColor: '#1E293B' }}
          className="border-t px-4 pt-3 pb-5 shadow-2xl sm:hidden"
        >
          <nav className="flex flex-col space-y-2.5 text-sm font-semibold text-slate-200">
            <Link
              href="/#features"
              onClick={() => setMenuOpen(false)}
              className="rounded-lg border border-slate-800/80 bg-slate-950/60 px-3.5 py-2.5 hover:border-sky-400 hover:text-sky-300"
            >
              4-Layer Engine
            </Link>
            <Link
              href="/#pricing"
              onClick={() => setMenuOpen(false)}
              className="rounded-lg border border-slate-800/80 bg-slate-950/60 px-3.5 py-2.5 hover:border-sky-400 hover:text-sky-300"
            >
              Pricing ($29 / $499 / $799+)
            </Link>
            <Link
              href="/nda"
              onClick={() => setMenuOpen(false)}
              className="rounded-lg border border-slate-800/80 bg-slate-950/60 px-3.5 py-2.5 hover:border-sky-400 hover:text-sky-300"
            >
              Mutual NDA
            </Link>
            <Link
              href="/contact"
              onClick={() => setMenuOpen(false)}
              className="rounded-lg border border-slate-800/80 bg-slate-950/60 px-3.5 py-2.5 hover:border-sky-400 hover:text-sky-300"
            >
              Contact
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
