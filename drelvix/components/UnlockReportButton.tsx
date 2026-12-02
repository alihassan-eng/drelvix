'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { initializePaddle, Paddle } from '@paddle/paddle-js';
import { submitFixLead } from '@/app/actions/lead';

export function UnlockReportButton({
  auditId,
}: {
  auditId: string;
  lockedCount?: number;
}) {
  const [paddle, setPaddle] = useState<Paddle>();
  const [agreed, setAgreed] = useState(false);
  const [showFallbackForm, setShowFallbackForm] = useState(false);
  const [status, setStatus] = useState<'IDLE' | 'LOADING' | 'SUCCESS' | 'ERROR'>('IDLE');
  const [isOpening, setIsOpening] = useState(false);

  useEffect(() => {
    const token = process.env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN;
    if (!token) return;

    initializePaddle({
      environment: token.startsWith('test_') ? 'sandbox' : 'production',
      token,
      eventCallback(data) {
        if (data.name === 'checkout.loaded' || data.name === 'checkout.closed') setIsOpening(false);
        if (data.name === 'checkout.completed') {
          setTimeout(() => window.location.reload(), 1500);
        }
      },
    })
      .then((paddleInstance) => {
        if (paddleInstance) setPaddle(paddleInstance);
      })
      .catch(() => {});
  }, []);

  const handleCheckout = () => {
    if (!agreed) return;
    const priceId = process.env.NEXT_PUBLIC_PADDLE_PRICE_ID;

    if (paddle && priceId) {
      try {
        setIsOpening(true);
        setTimeout(() => setIsOpening(false), 4000);
        paddle.Checkout.open({
          settings: { displayMode: 'overlay', theme: 'light', locale: 'en' },
          items: [{ priceId, quantity: 1 }],
          customData: { auditId },
        });
        return;
      } catch {}
    }

    setShowFallbackForm(true);
  };

  async function handleFallbackSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!agreed) return;
    setStatus('LOADING');
    const formData = new FormData(e.currentTarget);
    formData.append('auditId', auditId);
    formData.append('targetUrl', `[$29 REPORT REQUEST | NDA ACCEPTED] Audit ID: ${auditId}`);

    const res = await submitFixLead(formData);
    setStatus(res.success ? 'SUCCESS' : 'ERROR');
  }

  if (status === 'SUCCESS') {
    return (
      <div className="rounded-xl border border-amber-400/40 bg-amber-400/10 p-4 text-center text-xs font-medium text-amber-200">
        ✅ Request received! We are sending your unlocked full report &amp; payment link to your email within 15 minutes.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-slate-800 bg-slate-950/70 p-2.5 text-[11px] leading-relaxed text-slate-300">
        <input
          type="checkbox"
          checked={agreed}
          onChange={(e) => setAgreed(e.target.checked)}
          className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-amber-400"
        />
        <span>
          I accept the{' '}
          <Link href="/nda" target="_blank" className="font-semibold text-sky-400 underline">
            Mutual NDA &amp; Liability Cap
          </Link>{' '}
          and{' '}
          <Link href="/terms" target="_blank" className="font-semibold text-sky-400 underline">
            Terms of Service
          </Link>
          .
        </span>
      </label>

      {showFallbackForm ? (
        <form onSubmit={handleFallbackSubmit} className="space-y-2.5 rounded-xl border border-amber-400/30 bg-slate-950/90 p-3.5">
          <input type="hidden" name="csrf_token" value="dx-verified-session" />
          <p className="text-xs text-slate-300">
            Enter your email to receive the unlocked full report &amp; instant invoice ($29):
          </p>
          <input
            type="email"
            name="email"
            required
            placeholder="you@company.com"
            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-amber-400 focus:outline-none"
          />
          <button
            type="submit"
            disabled={!agreed || status === 'LOADING'}
            className="w-full cursor-pointer rounded-lg bg-amber-400 py-2.5 text-xs font-bold text-slate-950 transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {status === 'LOADING' ? 'Sending...' : 'Send Full Report & Invoice ($29) →'}
          </button>
        </form>
      ) : (
        <button
          type="button"
          disabled={!agreed}
          onClick={handleCheckout}
          className="w-full cursor-pointer rounded-xl bg-amber-400 px-4 py-3 leading-snug text-center text-xs font-bold text-slate-950 transition hover:bg-amber-300 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
        >
          {isOpening ? 'Opening Secure Checkout...' : 'Unlock Full Report + 7-Day Pass ($29) →'}
        </button>
      )}
    </div>
  );
}
