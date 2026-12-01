import Link from 'next/link';

export const metadata = {
  title: 'Mutual NDA & Liability Agreement — Drelvix',
  description:
    'Binding confidentiality, scoped frontend remediation, immediate access revocation, and mutual liability cap agreement.',
};

const CLAUSES = [
  {
    num: 'CLAUSE 01 · STRICT CONFIDENTIALITY',
    title: 'Complete Code & Data Privacy',
    desc: 'We never share, publish, resell, or disclose your source code, API credentials, analytics, or customer records to any third party, nor use your proprietary logic for our own benefit.',
  },
  {
    num: 'CLAUSE 02 · SCOPED REMEDIATION',
    title: 'Limited Frontend Remediation Access Only',
    desc: 'Repository or staging access is strictly limited to resolving the verified frontend, mobile UI/UX, performance, and security findings identified in your Drelvix diagnostic report.',
  },
  {
    num: 'CLAUSE 03 · ZERO LINGERING ACCESS',
    title: 'Immediate Access Revocation & Logout',
    desc: 'Immediately upon completion of your $499 sprint—or upon cancellation of your $799+/mo maintenance retainer—Drelvix deletes local clones, revokes tokens, and logs out of all environments.',
  },
  {
    num: 'CLAUSE 04 · LIABILITY CAP',
    title: 'Clear Mutual Liability Cap',
    desc: 'Drelvix’s total cumulative liability for any claim arising out of services performed is strictly capped at the exact fee paid by the client during the applicable billing period.',
  },
  {
    num: 'CLAUSE 05 · STAGING & BACKUP SAFETY',
    title: 'Pull Request Review & Client Backups',
    desc: 'All code patches are submitted via isolated pull requests or staging previews for client approval prior to production merge, and the client maintains standard repository backups.',
  },
  {
    num: 'CLAUSE 06 · THIRD-PARTY INFRASTRUCTURE',
    title: 'Exclusions for External Platform Outages',
    desc: 'Drelvix guarantees workmanship on delivered frontend patches but is not liable for downtime or billing changes caused by third-party hosts, payment gateways, or external APIs.',
  },
];

export default function NdaPage() {
  return (
    <main className="min-h-screen bg-[#060B18] px-4 py-14 text-slate-200 sm:px-6">
      <div className="mx-auto max-w-3xl space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-6">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 font-mono text-[11px] font-semibold text-emerald-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              <span>ACTIVE LEGAL STANDARD · MUTUAL NDA</span>
            </div>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-white">
              Mutual NDA &amp; Engineering Access Agreement
            </h1>
            <p className="mt-2 text-sm text-slate-400">
              Standard legal protection governing all $499 Fix Sprints and $799+/mo 24/7 Guard engagements.
            </p>
          </div>
          <Link
            href="/"
            className="rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-300 transition hover:border-sky-400 hover:text-white"
          >
            ← Back to Drelvix
          </Link>
        </div>

        <div className="grid gap-4">
          {CLAUSES.map((item) => (
            <div key={item.num} className="rounded-xl border border-slate-800 bg-[#0A1124] p-6">
              <p className="font-mono text-xs font-semibold text-sky-400">{item.num}</p>
              <h2 className="mt-1.5 text-lg font-bold text-white">{item.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
