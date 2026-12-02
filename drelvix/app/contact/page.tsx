'use client';

import { useState } from 'react';
import Link from 'next/link';
import { SITE_CONFIG } from '@/lib/site-config';
import { submitFixLead } from '@/app/actions/lead';

export default function ContactPage() {
  const [agreed, setAgreed] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<'$499 Bug Fix Sprint' | '$799+/mo 24/7 Full Guard'>('$499 Bug Fix Sprint');
  const [status, setStatus] = useState<'IDLE' | 'LOADING' | 'SUCCESS' | 'ERROR'>('IDLE');

  const cleanPhone = SITE_CONFIG.whatsappNumber.replace(/\D/g, '');
  const whatsappText = encodeURIComponent(
    `Hi Drelvix team! I accept your Mutual NDA & Terms and want to start the ${selectedPlan}.`
  );

  async function handlePlanSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!agreed) return;
    setStatus('LOADING');
    const formData = new FormData(e.currentTarget);
    const site = String(formData.get('website') || '');
    formData.append('auditId', 'contact-dispatch');
    formData.append('targetUrl', `[${selectedPlan} | NDA ACCEPTED] ${site}`);

    const res = await submitFixLead(formData);
    setStatus(res.success ? 'SUCCESS' : 'ERROR');
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-12 text-slate-300 sm:px-6 sm:py-16">
      <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
        Engineering Dispatch &amp; Onboarding
      </span>
      <h1 className="mt-4 text-3xl font-extrabold text-white sm:text-4xl">
        Book Fix Sprint ($499) or 24/7 Guard ($799+/mo)
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-slate-400 sm:text-base">
        Select your engineering plan, accept our Mutual NDA &amp; Liability Cap below, and submit your website or message us directly on WhatsApp.
      </p>

      {/* Plan Selector */}
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {(['$499 Bug Fix Sprint', '$799+/mo 24/7 Full Guard'] as const).map((plan) => (
          <button
            key={plan}
            type="button"
            onClick={() => setSelectedPlan(plan)}
            className={`cursor-pointer rounded-xl border p-4 text-left transition ${
              selectedPlan === plan
                ? 'border-sky-400 bg-sky-500/10 text-white'
                : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:border-slate-700'
            }`}
          >
            <div className="font-mono text-xs font-bold text-sky-400">
              {plan === '$499 Bug Fix Sprint' ? 'ONE-TIME · 48 HOURS' : 'MONTHLY · CONTINUOUS WATCH'}
            </div>
            <div className="mt-1 text-base font-extrabold text-white">{plan}</div>
          </button>
        ))}
      </div>

      {/* Mandatory Mutual NDA & Terms Checkbox */}
      <label className="mt-6 flex cursor-pointer items-start gap-3 rounded-xl border border-slate-800 bg-[#0A1124] p-4 text-xs leading-relaxed text-slate-300">
        <input
          type="checkbox"
          checked={agreed}
          onChange={(e) => setAgreed(e.target.checked)}
          className="mt-0.5 h-4 w-4 shrink-0 accent-sky-400"
        />
        <span>
          I have read and accept Drelvix&apos;s{' '}
          <Link href="/nda" target="_blank" className="font-semibold text-sky-400 underline">
            Mutual NDA &amp; Liability Cap
          </Link>
          ,{' '}
          <Link href="/terms" target="_blank" className="font-semibold text-sky-400 underline">
            Terms of Service
          </Link>
          , and{' '}
          <Link href="/refund" target="_blank" className="font-semibold text-sky-400 underline">
            Refund Policy
          </Link>
          .
        </span>
      </label>

      {/* Direct Onboarding Form */}
      {status === 'SUCCESS' ? (
        <div className="mt-6 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-5 text-sm font-semibold text-emerald-300">
          ✅ Request received for {selectedPlan}! Our lead engineer will email your onboarding &amp; payment link within 2 hours.
        </div>
      ) : (
        <form onSubmit={handlePlanSubmit} className="mt-6 space-y-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              type="email"
              name="email"
              required
              placeholder="Your work email..."
              className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white placeholder-slate-500 focus:border-sky-400 focus:outline-none"
            />
            <input
              type="text"
              name="website"
              required
              placeholder="Website URL (e.g. yourstore.com)"
              className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white placeholder-slate-500 focus:border-sky-400 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={!agreed || status === 'LOADING'}
            style={{ backgroundColor: '#38BDF8', color: '#020617' }}
            className="w-full cursor-pointer rounded-xl py-3.5 text-sm font-extrabold transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {status === 'LOADING' ? 'Submitting...' : `Confirm & Request ${selectedPlan} →`}
          </button>
        </form>
      )}

      {/* WhatsApp & Direct Email (Enabled after NDA checkbox) */}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <a
          href={agreed ? `https://wa.me{cleanPhone}?text=${whatsappText}` : undefined}
          onClick={(e) => {
            if (!agreed) e.preventDefault();
          }}
          target="_blank"
          rel="noopener noreferrer"
          aria-disabled={!agreed}
          className={`inline-flex flex-1 items-center justify-center rounded-xl px-6 py-3.5 text-sm font-bold transition ${
            agreed
              ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
              : 'cursor-not-allowed bg-emerald-500/30 text-slate-400'
          }`}
        >
          Chat on WhatsApp
        </a>

        <a
          href={agreed ? `mailto:${SITE_CONFIG.supportEmail}?subject=${encodeURIComponent(selectedPlan)}` : undefined}
          onClick={(e) => {
            if (!agreed) e.preventDefault();
          }}
          aria-disabled={!agreed}
          className={`inline-flex flex-1 items-center justify-center rounded-xl border px-6 py-3.5 text-sm font-bold transition ${
            agreed
              ? 'border-slate-700 bg-slate-900 text-white hover:border-slate-500 hover:bg-slate-800'
              : 'cursor-not-allowed border-slate-800 bg-slate-900/40 text-slate-500'
          }`}
        >
          Email: {SITE_CONFIG.supportEmail}
        </a>
      </div>

      <div className="mt-8 space-y-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-6 text-sm">
        <p><strong className="text-white">Response Time:</strong> Under 2 hours (WhatsApp) / Under 4 hours (Email)</p>
        <p><strong className="text-white">Services:</strong> Automated Mobile Diagnostics ($29), Fix Sprint ($499) &amp; 24/7 Guard ($799+/mo)</p>
        <p><strong className="text-white">Hours:</strong> Monday – Saturday, Global Engineering Support — Overlapping US &amp; EU Business Hours</p>
      </div>
    </main>
  );
}
