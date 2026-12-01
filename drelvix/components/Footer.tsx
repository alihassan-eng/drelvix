import Link from 'next/link';

export function Footer() {
  return (
    <footer className="border-t border-slate-800/80 bg-[#05080F] px-4 py-10 text-xs text-slate-400 sm:px-6">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 sm:flex-row">
        <div className="flex items-center gap-2">
          <span className="font-bold text-slate-200">Drelvix</span>
          <span>• 24/7 Frontend, Mobile &amp; Runtime Guard</span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-5">
          <Link href="/nda" className="text-cyan-300 transition hover:text-cyan-200">
            Mutual NDA &amp; Liability Cap
          </Link>
          <Link href="/privacy" className="transition hover:text-slate-200">
            Privacy Policy
          </Link>
          <Link href="/terms" className="transition hover:text-slate-200">
            Terms of Service
          </Link>
          <Link href="/refund" className="transition hover:text-slate-200">
            Refund Policy
          </Link>
          <Link href="/contact" className="transition hover:text-slate-200">
            Contact
          </Link>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
