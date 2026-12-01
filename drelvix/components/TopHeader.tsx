import Link from 'next/link';

export function TopHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#060B18]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        {/* بائیں طرف لوگو */}
        <Link href="/" className="flex items-center gap-2.5 text-white transition hover:opacity-90">
          <span
            style={{ backgroundColor: '#38BDF8', color: '#020617' }}
            className="flex h-8 w-8 items-center justify-center rounded-lg font-mono text-sm font-black"
          >
            DX
          </span>
          <span className="text-lg font-extrabold tracking-tight">Drelvix</span>
        </Link>

        {/* درمیان میں چاروں مینیو آپشنز — کھلے فاصلے کے ساتھ */}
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

        {/* دائیں طرف اسکین بٹن */}
        <Link
          href="/#top"
          style={{ backgroundColor: '#38BDF8', color: '#020617' }}
          className="whitespace-nowrap rounded-lg px-4 py-2 text-xs font-extrabold transition hover:opacity-90"
        >
          Free 30s Scan →
        </Link>
      </div>
    </header>
  );
}
