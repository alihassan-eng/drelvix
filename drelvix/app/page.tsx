import Link from 'next/link';
import { HeroScanForm } from '../components/HeroScanForm';
const DrelvixEngineRig = dynamic(() => import('../components/DrelvixEngineRig').then((m) => m.DrelvixEngineRig));
import dynamic from 'next/dynamic';
const SocialTicker = dynamic(() => import('../components/SocialTicker').then((m) => m.SocialTicker));

const DIAGNOSTIC_BAYS = [
  {
    bay: 'BAY 01',
    code: 'DX-UI01',
    title: 'Multi-Viewport Mobile UI',
    desc: 'Full-length rendering across 360px, 390px & 430px screens to catch clipped buttons, horizontal overflow & tiny text.',
  },
  {
    bay: 'BAY 02',
    code: 'DX-FL02',
    title: 'Checkout & Funnel Flows',
    desc: 'Verifies context-aware purchase CTAs, disabled Add-to-Cart buttons, broken forms & dead 404 internal links.',
  },
  {
    bay: 'BAY 03',
    code: 'DX-RT03',
    title: 'Chrome & Network Runtime',
    desc: 'Captures uncaught JavaScript console crashes, failing 4xx/5xx API requests & slow mobile server latency.',
  },
  {
    bay: 'BAY 04',
    code: 'DX-GD04',
    title: 'Security & 24/7 Guard',
    desc: 'Hardens CSP, HSTS, X-Frame-Options & leaked keys—with continuous 24/7 Slack & WhatsApp breakage alerts.',
  },
];

export default function HomePage() {
  return (
    <main
      id="top"
      style={{
        backgroundImage:
          'radial-gradient(circle at 75% 15%, rgba(56, 189, 248, 0.08), transparent 45%), linear-gradient(to right, rgba(148, 163, 184, 0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(148, 163, 184, 0.04) 1px, transparent 1px)',
        backgroundSize: '100% 100%, 48px 48px, 48px 48px',
      }}
      className="min-h-screen overflow-x-hidden bg-[#060B18] text-slate-100 selection:bg-sky-400 selection:text-slate-950"
    >
      <section className="mx-auto max-w-6xl px-4 pt-5 pb-16 sm:px-6 sm:pt-6">
        <div
          style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))', gap: '32px' }}
          className="items-start"
        >
          {/* Left Hero Column */}
          <div>
            <div
              style={{
                backgroundColor: 'rgba(56, 189, 248, 0.08)',
                borderColor: 'rgba(56, 189, 248, 0.35)',
              }}
              className="mt-2 inline-flex max-w-full items-center gap-2.5 rounded-full border px-4 py-2 font-mono text-[9.5px] font-semibold tracking-wider text-sky-400 uppercase shadow-[0_0_20px_rgba(56,189,248,0.12)] sm:text-[11px] sm:tracking-widest"
            >
              <span className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-sky-400 shadow-[0_0_8px_#38BDF8]" />
              <span>DRELVIX RUNTIME WORKS · 24/7 FRONTEND GUARD</span>
            </div>

            <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-white sm:text-5xl sm:leading-[1.08]">
              Your frontend,{' '}
              <span className="text-sky-400">audited like a machine.</span>{' '}
              Guarded 24/7.
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-400">
              Run a 30-second live Chromium diagnostic across 3 mobile viewports, checkout flows, and security posture. Fix issues yourself or let our engineers ship every patch.
            </p>

            <div className="mt-6">
              <HeroScanForm />
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-800 bg-[#0A1124]/90 p-5">
                <div className="flex items-baseline justify-between">
                  <span className="text-sm font-bold text-white">48-Hour Bug Fix</span>
                  <span className="font-mono text-sm font-bold text-sky-400">$499</span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-400">
                  Every frontend, mobile UI, checkout &amp; security bug caught by Drelvix patched directly via clean PR.
                </p>
                <Link prefetch={false} href="/contact?plan=bug-fix-499"
                  style={{ backgroundColor: '#38BDF8', color: '#020617' }}
                  className="mt-4 block w-full rounded-lg py-2.5 text-center text-xs font-extrabold transition hover:opacity-90"
                >
                  Book $499 Fix Sprint →
                </Link>
              </div>

              <div className="rounded-xl border border-slate-800 bg-[#0A1124]/90 p-5">
                <div className="flex items-baseline justify-between">
                  <span className="text-sm font-bold text-white">24/7 Full Guard</span>
                  <span className="font-mono text-sm font-bold text-sky-400">From $799/mo</span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-400">
                  Continuous frontend &amp; checkout watch with Slack/WhatsApp alerts plus ongoing engineering care.
                </p>
                <Link prefetch={false} href="/contact?plan=guard-799"
                  className="mt-4 block w-full rounded-lg border border-sky-500/40 bg-sky-500/10 py-2.5 text-center text-xs font-bold text-sky-300 transition hover:bg-sky-500/20"
                >
                  Start 24/7 Guard →
                </Link>
              </div>
            </div>
          </div>

          {/* Right 3D Machine: Positioned ~3 fingers down to align cleanly with bottom cards */}
          <div className="mt-4 lg:mt-24">
            <DrelvixEngineRig />
          </div>
        </div>
        <div id="features" className="mt-20 scroll-mt-24 border-t border-slate-800/80 pt-14">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="font-mono text-[11px] font-semibold tracking-widest text-sky-400 uppercase">
                SECTION 02 · THE FOUR DIAGNOSTIC BAYS
              </p>
              <h2 className="mt-1.5 text-2xl font-extrabold text-white sm:text-3xl">
                Four engineering bays. One 30-second scan.
              </h2>
            </div>
            <a href="#pricing" className="font-mono text-xs font-semibold text-sky-400 hover:text-sky-300">
              VIEW PLANS →
            </a>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {DIAGNOSTIC_BAYS.map((b) => (
              <div
                key={b.bay}
                className="flex flex-col justify-between rounded-xl border border-slate-800 bg-[#0A1124]/80 p-5 transition hover:border-sky-400/50"
              >
                <div>
                  <div className="flex items-center justify-between font-mono text-[10px]">
                    <span className="font-bold text-sky-400">{b.bay}</span>
                    <span className="text-slate-500">{b.code}</span>
                  </div>
                  <h3 className="mt-3 text-base font-bold text-white">{b.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-400">{b.desc}</p>
                </div>
                <a href="#top" className="mt-5 inline-block font-mono text-[11px] font-semibold text-sky-400 hover:text-sky-300">
                  RUN BAY SCAN →
                </a>
              </div>
            ))}
          </div>
        </div>

        <div id="pricing" className="mt-16 scroll-mt-24 border-t border-slate-800/80 pt-14">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="font-mono text-[11px] font-semibold tracking-widest text-sky-400 uppercase">
                SECTION 03 · ENGINEERING TIERS
              </p>
              <h2 className="mt-1.5 text-2xl font-extrabold text-white sm:text-3xl">
                Fix it with your team, or hand it to ours
              </h2>
            </div>
            <Link prefetch={false} href="/nda" className="font-mono text-xs font-semibold text-sky-400 underline hover:text-sky-300">
              READ MUTUAL NDA →
            </Link>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {/* 01 Self-Serve ($29) */}
            <div style={{ backgroundColor: '#0A1124', borderColor: '#1E293B' }} className="flex flex-col justify-between rounded-xl border p-7">
              <div>
                <div className="flex items-center justify-between font-mono text-[11px]">
                  <span className="font-bold text-slate-300">01 · SELF-SERVE AUDIT</span>
                  <span style={{ backgroundColor: '#0F172A', borderColor: '#334155', color: '#94A3B8' }} className="rounded border px-2 py-0.5 text-[10px]">
                    DEV TEAMS
                  </span>
                </div>
                <div className="mt-4 flex items-baseline gap-1.5">
                  <span className="text-4xl font-extrabold text-white">$29</span>
                  <span className="text-xs text-slate-400">/ one-time report</span>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-slate-400">
                  Unlock all hidden frontend, checkout &amp; security bugs with stack-specific code patches for your internal team.
                </p>
                <ul className="mt-5 space-y-2 border-t border-slate-800 pt-4 text-xs text-slate-300">
                  <li>✓ Full-page 360px, 390px &amp; 430px mobile inspector</li>
                  <li>✓ All visible &amp; security findings unlocked</li>
                  <li>✓ Copy-paste code fixes matched to your stack</li>
                </ul>
              </div>
              <a
                href="#top"
                style={{ backgroundColor: '#0F172A', borderColor: '#334155', color: '#FFFFFF' }}
                className="mt-6 block w-full rounded-lg border py-3 text-center text-xs font-bold transition hover:border-sky-400"
              >
                Run Free Scan to Unlock →
              </a>
            </div>

            {/* 02 Bug Fix Sprint ($499 — RECOMMENDED) */}
            <div
              style={{ backgroundColor: '#0A1329', borderColor: '#38BDF8', boxShadow: '0 0 36px rgba(56, 189, 248, 0.16)' }}
              className="flex flex-col justify-between rounded-xl border-2 p-7"
            >
              <div>
                <div className="flex items-center justify-between font-mono text-[11px]">
                  <span style={{ color: '#7DD3FC' }} className="font-bold">
                    02 · BUG FIX SPRINT
                  </span>
                  <span style={{ backgroundColor: '#38BDF8', color: '#020617' }} className="rounded px-2.5 py-0.5 text-[10px] font-black tracking-wide">
                    RECOMMENDED · 48H
                  </span>
                </div>
                <div className="mt-4 flex items-baseline gap-1.5">
                  <span className="text-4xl font-black text-white">$499</span>
                  <span className="text-xs text-slate-300">/ fixed sprint</span>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-slate-300">
                  Our engineers directly patch every frontend, mobile UI, checkout, speed &amp; security bug caught by Drelvix.
                </p>
                <ul className="mt-5 space-y-2 border-t border-slate-800 pt-4 text-xs text-slate-100">
                  <li>✓ All Drelvix-detected bugs fixed in 48 hours</li>
                  <li>✓ Clean Pull Request + immediate access logout</li>
                  <li>✓ Protected by Mutual NDA &amp; Liability Cap</li>
                </ul>
              </div>
              <Link prefetch={false} href="/contact?plan=bug-fix-499"
                style={{ backgroundColor: '#38BDF8', color: '#020617' }}
                className="mt-6 block w-full rounded-lg py-3 text-center text-xs font-extrabold shadow-lg transition hover:opacity-90"
              >
                Book $499 Fix Sprint →
              </Link>
            </div>

            {/* 03 24/7 Full Guard ($799+/mo) */}
            <div style={{ backgroundColor: '#0A1124', borderColor: '#1E293B' }} className="flex flex-col justify-between rounded-xl border p-7">
              <div>
                <div className="flex items-center justify-between font-mono text-[11px]">
                  <span className="font-bold text-slate-300">03 · 24/7 FULL GUARD</span>
                  <span style={{ backgroundColor: '#0F172A', borderColor: '#334155', color: '#7DD3FC' }} className="rounded border px-2 py-0.5 text-[10px]">
                    SCALED BY SITE
                  </span>
                </div>
                <div className="mt-4 flex items-baseline gap-1.5">
                  <span className="text-4xl font-extrabold text-white">$799+</span>
                  <span className="text-xs text-slate-400">/ month</span>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-slate-400">
                  Continuous 24/7 frontend, browser &amp; checkout monitoring plus ongoing engineering care whenever new bugs appear.
                </p>
                <ul className="mt-5 space-y-2 border-t border-slate-800 pt-4 text-xs text-slate-300">
                  <li>✓ 24/7 automated frontend &amp; checkout guard</li>
                  <li>✓ Instant Slack &amp; WhatsApp breakage alerts</li>
                  <li>✓ Ongoing bug fixes &amp; full frontend maintenance</li>
                </ul>
              </div>
              <Link prefetch={false} href="/contact?plan=guard-799"
                style={{ backgroundColor: '#0F172A', borderColor: '#334155', color: '#FFFFFF' }}
                className="mt-6 block w-full rounded-lg border py-3 text-center text-xs font-bold transition hover:border-sky-400"
              >
                Start 24/7 Guard &amp; Care →
              </Link>
            </div>
          </div>
        </div>
      </section>

      <SocialTicker />
    </main>
  );
}
