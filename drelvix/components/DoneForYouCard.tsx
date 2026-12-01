'use client';

import { useState } from 'react';
import Link from 'next/link';
import { submitFixLead } from '@/app/actions/lead';

interface DoneForYouCardProps {
  auditId: string;
  targetUrl: string;
}

export function DoneForYouCard({ auditId, targetUrl }: DoneForYouCardProps) {
  const [status, setStatus] = useState<'IDLE' | 'LOADING' | 'SUCCESS' | 'ERROR'>('IDLE');
  const [errorMsg, setErrorMsg] = useState('');

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus('LOADING');
    setErrorMsg('');

    const formData = new FormData(e.currentTarget);
    formData.append('auditId', auditId);
    formData.append('targetUrl', targetUrl);

    const res = await submitFixLead(formData);

    if (res.success) {
      setStatus('SUCCESS');
    } else {
      setStatus('ERROR');
      setErrorMsg(res.error || 'Failed to submit. Please try again.');
    }
  }

  return (
    <div
      style={{ backgroundColor: '#0A1124', borderColor: '#1E293B' }}
      className="rounded-xl border p-6 shadow-xl sm:p-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-4">
        <div>
          <span className="font-mono text-[11px] font-bold tracking-widest text-sky-400 uppercase">
            DISPATCH · DONE-FOR-YOU ENGINEERING SPRINT
          </span>
          <h3 className="mt-1.5 text-xl font-extrabold text-white">
            Want Our Engineers to Fix Everything in 48 Hours?
          </h3>
        </div>
        <Link
          href="/nda"
          className="rounded border border-slate-700 bg-slate-900 px-3 py-1 font-mono text-[11px] text-sky-300 transition hover:border-sky-400"
        >
          MUTUAL NDA PROTECTED →
        </Link>
      </div>

      <p className="mt-3 text-sm leading-relaxed text-slate-400">
        No developer? Our frontend engineers directly patch every mobile layout, checkout flow, speed, and security bug caught in this report via isolated Pull Request ($499 fixed sprint).
      </p>

      {status === 'SUCCESS' ? (
        <div className="mt-6 rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-4 font-mono text-xs text-emerald-300">
          ✓ REQUEST LOGGED · Our lead engineer will email your fixed-price sprint plan within 4 hours.
        </div>
      ) : (
        <form onSubmit={handleSubmit} autoComplete="off" className="mt-5 flex flex-col gap-3 sm:flex-row">
          <input
            type="email"
            name="email"
            required
            autoComplete="off"
            disabled={status === 'LOADING'}
            placeholder="Enter your work email..."
            className="flex-1 rounded-lg border border-slate-700 bg-[#060B18] px-4 py-3 text-sm text-white placeholder-slate-500 focus:border-sky-400 focus:outline-none disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={status === 'LOADING'}
            style={{ backgroundColor: '#38BDF8', color: '#020617' }}
            className="cursor-pointer rounded-lg px-6 py-3 text-xs font-extrabold tracking-wide uppercase transition hover:opacity-90 disabled:opacity-50"
          >
            {status === 'LOADING' ? 'Dispatching...' : 'Book $499 Fix Sprint →'}
          </button>
        </form>
      )}
      {status === 'ERROR' && <p className="mt-2 text-xs text-rose-400">{errorMsg}</p>}
    </div>
  );
}
