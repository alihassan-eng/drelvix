'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ViewportModalViewer } from '@/components/ViewportModalViewer';
import { UnlockReportButton } from '@/components/UnlockReportButton';
import { DiagnosticRigPanel } from '@/components/DiagnosticRigPanel';
import { DoneForYouCard } from '@/components/DoneForYouCard';

interface Issue {
  id: string;
  category: 'PERFORMANCE' | 'SECURITY' | 'SEO' | 'UI_UX';
  severity: 'CRITICAL' | 'WARNING';
  title: string;
  businessImpact: string;
  technicalFix?: string;
}

interface SubPageResult {
  url: string;
  title: string;
  httpStatus: number;
  hasHorizontalOverflow: boolean;
  brokenFormsCount: number;
  consoleErrorsCount: number;
  issueSummary: string | null;
}

interface ReportResponse {
  id: string;
  targetUrl: string;
  status: 'PENDING' | 'SCANNING' | 'COMPLETED' | 'FAILED';
  errorMessage?: string | null;
  overallScore?: number | null;
  performanceScore?: number | null;
  securityScore?: number | null;
  seoScore?: number | null;
  screenshotUrl?: string | null;
  isUnlocked: boolean;
  issues: Issue[];
  lockedIssuesCount: number;
}

function parseMultiPageMeta(raw?: string | null) {
  if (!raw) return { scanMode: 'SINGLE', pagesAudited: [] as SubPageResult[] };
  try {
    const parsed = JSON.parse(raw);
    return {
      scanMode:
        typeof parsed.scanMode === 'string' ? parsed.scanMode : 'SINGLE',
      pagesAudited: Array.isArray(parsed.pagesAudited)
        ? (parsed.pagesAudited as SubPageResult[])
        : [],
    };
  } catch {
    return { scanMode: 'SINGLE', pagesAudited: [] as SubPageResult[] };
  }
}
export default function ReportPage() {
  const params = useParams<{ id: string }>();
  const [data, setData] = useState<ReportResponse | null>(null);

  useEffect(() => {
    if (!params?.id) return;
    let active = true;

    async function poll() {
      try {
        const res = await fetch(`/api/audits/${params.id}`, {
          cache: 'no-store',
        });
        if (!res.ok) {
          if (active) setTimeout(poll, 3000);
          return;
        }
        const json: ReportResponse = await res.json();
        if (!active) return;
        setData(json);

        if (json.status === 'PENDING' || json.status === 'SCANNING') {
          setTimeout(poll, 2500);
        }
      } catch {
        if (active) setTimeout(poll, 3000);
      }
    }

    poll();
    return () => {
      active = false;
    };
  }, [params?.id]);

  const multiPageMeta = parseMultiPageMeta(data?.screenshotUrl);

  if (!data || data.status === 'PENDING' || data.status === 'SCANNING') {
    return (
      <DiagnosticRigPanel
        targetUrl={data?.targetUrl}
        status={data?.status === 'SCANNING' ? 'SCANNING' : 'PENDING'}
      />
    );
  }

  if (data.status === 'FAILED') {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-slate-950 px-6 text-center text-white">
        <div className="max-w-lg rounded-2xl border border-rose-500/30 bg-rose-500/10 p-8">
          <h1 className="max-w-full break-all text-base font-bold leading-snug text-rose-400 sm:text-2xl">
            Scan Could Not Complete
          </h1>
          <p className="mt-2 text-sm text-slate-300">
            {data.errorMessage ||
              'The target site blocked automated browsers or timed out.'}
          </p>
          <Link
            href="/"
            className="mt-6 inline-block rounded-xl bg-emerald-500 px-6 py-3 text-sm font-bold text-slate-950"
          >
            Try Another URL
          </Link>
        </div>
      </main>
    );
  }

  const overallScore = Math.min(99, data.overallScore ?? 0);
  const totalIssuesCount = data.issues.length + data.lockedIssuesCount;
  const lockedCount = data.isUnlocked ? 0 : totalIssuesCount;

  const blurredCategories = [
    { label: 'Performance', value: data.performanceScore },
    { label: 'Security', value: data.securityScore },
    { label: 'SEO & UI', value: data.seoScore },
  ];
  return (
    <main className="min-h-screen overflow-x-hidden bg-slate-950 px-4 py-8 text-slate-50 sm:px-6 sm:py-10">
      <div className="mx-auto max-w-5xl">
        {/* Top Nav */}
        <div className="mb-8 flex items-center justify-between">
          <Link
            href="/"
            className="text-sm font-semibold text-slate-400 hover:text-white"
          >
            ← Scan Another Site
          </Link>
          <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
            {data.isUnlocked
              ? `Full Report Unlocked · ${multiPageMeta.scanMode}`
              : 'Executive Preview'}
          </span>
        </div>

        {/* Header + Screenshot */}
        <div className="grid gap-8 overflow-hidden rounded-3xl border border-slate-800 bg-slate-900/70 p-5 sm:p-8 lg:grid-cols-3">
          <div className="min-w-0 lg:col-span-2">
            <p className="text-xs font-semibold tracking-wider text-emerald-400 uppercase">
              Drelvix Diagnostic Report
            </p>
            <h1 className="mt-2 max-w-full break-all text-xl font-bold sm:text-3xl">
              {data.targetUrl}
            </h1>

            <div className="mt-6 grid grid-cols-2 gap-3 sm:mt-8 sm:grid-cols-4 sm:gap-4">
              {/* Overall Score — Always Visible */}
              <div className="rounded-2xl border border-slate-800 bg-slate-950/80 p-4 text-center">
                <div
                  className={`text-3xl font-extrabold ${
                    overallScore >= 80
                      ? 'text-emerald-400'
                      : overallScore >= 55
                        ? 'text-amber-400'
                        : 'text-rose-400'
                  }`}
                >
                  {overallScore}
                </div>
                <div className="mt-1 text-xs font-medium text-slate-400">
                  Overall Index
                </div>
              </div>

              {/* Performance, Security, SEO & UI */}
              {blurredCategories.map((s) => (
                <div
                  key={s.label}
                  className="relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-950/80 p-4 text-center"
                >
                  {data.isUnlocked && typeof s.value === 'number' ? (
                    <div
                      className={`text-3xl font-extrabold ${
                        s.value >= 80
                          ? 'text-emerald-400'
                          : s.value >= 55
                            ? 'text-amber-400'
                            : 'text-rose-400'
                      }`}
                    >
                      {Math.min(99, s.value)}
                    </div>
                  ) : (
                    <div className="flex items-center justify-center gap-1">
                      <span
                        style={{ filter: 'blur(7px)', userSelect: 'none' }}
                        aria-hidden="true"
                      >
                        88
                      </span>
                      <span className="text-xs text-amber-400">🔒</span>
                    </div>
                  )}
                  <div className="mt-1 text-xs font-medium text-slate-400">
                    {s.label}
                  </div>
                </div>
              ))}
            </div>
            <p
              style={{ marginTop: '14px' }}
              className="text-[11px] leading-relaxed text-slate-400"
            >
              <strong className="font-semibold text-slate-300">
                Proprietary Drelvix Standard:
              </strong>{' '}
              Scored independently on real 360px, 390px &amp; 430px mobile
              rendering, checkout flow &amp; security posture.
            </p>

            {/* Weekly Free Preview: 2 High-Level Issue Hints Inside Left Card */}
            <div
              className={`mt-5 rounded-xl border p-4 ${
                totalIssuesCount === 0
                  ? 'border-emerald-500/40 bg-emerald-500/10'
                  : 'border-amber-500/40 bg-amber-500/10'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-extrabold text-white">
                  {totalIssuesCount === 0
                    ? '✅ 0 Mobile & Security Issues Found'
                    : `⚠️ ${totalIssuesCount} Mobile & Security ${totalIssuesCount === 1 ? 'Issue' : 'Issues'} Found`}
                </p>
                {!data.isUnlocked && totalIssuesCount > 0 && (
                  <span className="rounded border border-amber-400/40 bg-slate-950/80 px-2.5 py-0.5 font-mono text-[11px] font-bold text-amber-300">
                    🔒 Full Fixes Locked Below
                  </span>
                )}
              </div>

              {!data.isUnlocked && data.issues.length > 0 ? (
                <div className="mt-3 space-y-2 border-t border-amber-500/20 pt-3">
                  <p className="font-mono text-[10px] font-semibold tracking-wider text-sky-300 uppercase">
                    WEEKLY FREE PREVIEW · 2 ISSUE HINTS
                  </p>
                  {data.issues.map((hint, idx) => (
                    <div
                      key={hint.id}
                      className="rounded-lg border border-slate-800 bg-slate-950/80 p-2.5"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded bg-sky-500/20 px-1.5 py-0.5 font-mono text-[10px] font-bold text-sky-300">
                          HINT #{idx + 1} · {hint.category}
                        </span>
                        <span className="text-xs font-bold text-white">
                          {hint.title}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] text-slate-400">
                        {hint.businessImpact}
                      </p>
                    </div>
                  ))}
                </div>
              ) : !data.isUnlocked && totalIssuesCount > 0 ? (
                <p className="mt-2 font-mono text-[11px] text-amber-300">
                  🔒 Weekly free hint allowance already used for this site.
                  Unlock below for exact details &amp; patches.
                </p>
              ) : null}
            </div>
          </div>

          {data.screenshotUrl && (
            <div className="flex flex-col items-center justify-center">
              <ViewportModalViewer
                primaryScreenshot={data.screenshotUrl}
                targetUrl={data.targetUrl}
              />
            </div>
          )}
        </div>

        {/* Multi-Page Funnel Audit Results (Visible for SMART_5 & FULL_SITE Scans) */}
        {multiPageMeta.pagesAudited.length > 1 && (
          <div className="mt-8 rounded-2xl border border-sky-500/30 bg-[#0A1124] p-6 sm:p-8">
            <div>
              <p className="font-mono text-xs font-bold tracking-wider text-sky-400 uppercase">
                MULTI-PAGE FUNNEL TELEMETRY · {multiPageMeta.scanMode}
              </p>
              <h2 className="mt-1 text-xl font-extrabold text-white">
                Audited Revenue &amp; Core Pages (
                {multiPageMeta.pagesAudited.length} Pages Checked)
              </h2>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {multiPageMeta.pagesAudited.map((pg, idx) => (
                <div
                  key={`${pg.url}-${idx}`}
                  className={`rounded-xl border p-4 ${
                    pg.issueSummary
                      ? 'border-rose-500/40 bg-rose-950/15'
                      : 'border-slate-800 bg-slate-950/70'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate font-mono text-xs font-bold text-white">
                      {pg.url}
                    </span>
                    <span
                      className={`shrink-0 rounded px-2 py-0.5 font-mono text-[10px] font-bold ${
                        pg.issueSummary
                          ? 'bg-rose-500/20 text-rose-300'
                          : 'bg-emerald-500/20 text-emerald-300'
                      }`}
                    >
                      {pg.issueSummary
                        ? 'ISSUE FOUND'
                        : `HTTP ${pg.httpStatus || 200} · OK`}
                    </span>
                  </div>
                  <p className="mt-1 truncate text-xs text-slate-400">
                    {pg.title}
                  </p>
                  {pg.issueSummary && (
                    <p className="mt-2 text-xs font-semibold text-rose-300">
                      ⚠️ {pg.issueSummary}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
        {/* Real-Research Business Impact Analysis (Dynamic based on issues found) */}
        {totalIssuesCount > 0 ? (
          <div className="mt-8 rounded-2xl border border-slate-800 bg-[#0A1124] p-6 sm:p-8">
            <p className="font-mono text-xs font-bold tracking-wider text-sky-400 uppercase">
              EMPIRICAL CONVERSION &amp; REVENUE IMPACT
            </p>
            <h2 className="mt-1 text-xl font-extrabold text-white sm:text-2xl">
              How Mobile Friction &amp; Security Gaps Affect Paid Traffic
            </h2>

            <div className="mt-5 grid gap-5 md:grid-cols-2">
              <div className="rounded-xl border border-rose-500/25 bg-rose-950/15 p-5">
                <h3 className="text-sm font-bold text-rose-300">
                  📉 Current Conversion Drop-Off (Industry Benchmarks)
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-300">
                  According to <strong className="text-white">Google/SOASTA Mobile Speed Research</strong>, 53% of mobile visitors abandon pages that take over 3 seconds to become interactive, while <strong className="text-white">Baymard Institute</strong> checkout usability studies show mobile layout and form friction drive up to 70% cart abandonment. With {totalIssuesCount} active barrier(s) detected, paid ad clicks leave before converting.
                </p>
              </div>

              <div className="rounded-xl border border-emerald-500/25 bg-emerald-950/15 p-5">
                <h3 className="text-sm font-bold text-emerald-300">
                  📈 Measurable Recovery After Remediation
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-300">
                  <strong className="text-white">Deloitte &amp; Google&apos;s Milliseconds Make Millions</strong> study found that improving mobile load responsiveness and removing above-the-fold UI friction lifts retail and lead conversions by <strong className="text-white">8.4% to 10.1%</strong>—generating higher revenue from the exact same ad spend once all {totalIssuesCount} findings are patched.
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-8 rounded-2xl border border-emerald-500/30 bg-emerald-950/15 p-6 sm:p-8">
            <p className="font-mono text-xs font-bold tracking-wider text-emerald-400 uppercase">
              CONVERSION &amp; REVENUE POSTURE · VERIFIED CLEAN
            </p>
            <h2 className="mt-1 text-xl font-extrabold text-white sm:text-2xl">
              Zero Mobile Friction Detected — Paid Traffic Protected
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-300 sm:text-sm">
              Your mobile viewports (360px, 390px &amp; 430px), checkout paths, and security headers passed all Drelvix checks with <strong className="text-white">0 active barriers</strong>. Enable <strong className="text-emerald-300">24/7 Full Guard</strong> to ensure future code deploys or third-party scripts never introduce silent regressions.
            </p>
          </div>
        )}

        {/* Detected Issues */}
        <div className="mt-10">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl font-bold sm:text-2xl">
              Detected Issues ({totalIssuesCount} Found)
            </h2>
            {!data.isUnlocked && totalIssuesCount > 0 && (
              <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-300">
                🔒 Issue Details &amp; Fixes Locked
              </span>
            )}
          </div>

          {totalIssuesCount === 0 ? (
            <div className="mt-5 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-6 text-sm text-emerald-200">
              ✅ Zero critical mobile issues were found on this website.
            </div>
          ) : data.isUnlocked ? (
            <div className="mt-5 space-y-4">
              {data.issues.map((issue) => (
                <div
                  key={issue.id}
                  className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 sm:p-6"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-md px-2.5 py-0.5 text-xs font-bold ${
                        issue.severity === 'CRITICAL'
                          ? 'bg-rose-500/20 text-rose-300'
                          : 'bg-amber-500/20 text-amber-300'
                      }`}
                    >
                      {issue.severity}
                    </span>
                    <span className="rounded-md bg-slate-800 px-2.5 py-0.5 text-xs font-medium text-slate-300">
                      {issue.category}
                    </span>
                    <h3 className="text-base font-bold text-white sm:text-lg">
                      {issue.title}
                    </h3>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-slate-300">
                    <strong className="text-slate-100">Business Impact:</strong>{' '}
                    {issue.businessImpact}
                  </p>

                  {issue.technicalFix && (
                    <pre className="mt-4 overflow-x-auto rounded-xl border border-slate-800 bg-slate-950 p-4 text-xs text-emerald-300">
                      <code>{issue.technicalFix}</code>
                    </pre>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-5 space-y-4">
              {data.issues.map((hint, hIdx) => (
                <div
                  key={hint.id}
                  className="rounded-2xl border border-cyan-500/30 bg-cyan-950/20 p-5 sm:p-6"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-cyan-500/20 px-2.5 py-0.5 font-mono text-xs font-bold text-cyan-300">
                      FREE HINT #{hIdx + 1}
                    </span>
                    <span className="rounded-md bg-slate-800 px-2.5 py-0.5 text-xs font-medium text-slate-300">
                      {hint.category}
                    </span>
                    <h3 className="text-base font-bold text-white">
                      {hint.title}
                    </h3>
                  </div>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                    {hint.businessImpact}
                  </p>
                  <p className="mt-3 font-mono text-xs text-amber-300">
                    🔒 Exact affected elements, file locations &amp; copy-paste
                    patch redacted — unlock full report below.
                  </p>
                </div>
              ))}

              <div className="space-y-4 select-none" aria-hidden="true">
                {Array.from({ length: lockedCount }).map((_, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 sm:p-6"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-md bg-amber-500/15 px-2.5 py-0.5 text-xs font-bold text-amber-300">
                        LOCKED ISSUE #{idx + 1}
                      </span>
                      <span className="text-xs font-medium text-slate-500">
                        🔒 Hidden until unlocked
                      </span>
                    </div>

                    <div className="mt-3 h-5 w-2/3 rounded bg-slate-800 blur-[6px]" />
                    <div className="mt-3 space-y-2">
                      <div className="h-3.5 w-full rounded bg-slate-800/80 blur-[6px]" />
                      <div className="h-3.5 w-5/6 rounded bg-slate-800/80 blur-[6px]" />
                    </div>
                    <div className="mt-4 flex items-center justify-between rounded-xl border border-dashed border-slate-700 bg-slate-950/60 px-4 py-3 text-xs text-slate-400">
                      <span>
                        🔒 Issue diagnosis &amp; exact fix code redacted
                      </span>
                      <span className="font-semibold text-amber-400">
                        Unlock below
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Final 3-Tier Engineering Plans ($29 / $499 / $799+/mo) */}
        {!data.isUnlocked && (
          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {/* 1. $29 Self-Serve */}
            <div
              style={{ backgroundColor: '#0A1124', borderColor: '#1E293B' }}
              className="flex flex-col justify-between rounded-xl border p-6"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-slate-300 uppercase">
                    01 · Self-Serve
                  </span>
                  <span className="rounded bg-slate-800 px-2.5 py-0.5 font-mono text-[10px] text-slate-300">
                    FOR DEV TEAMS
                  </span>
                </div>
                <div className="mt-4 flex items-baseline gap-1">
                  <span className="text-3xl font-black text-white">$29</span>
                  <span className="text-xs text-slate-400">/ one-time</span>
                </div>
                <p className="mt-2.5 text-xs leading-relaxed text-slate-300">
                  Unlock all {totalIssuesCount} hidden issues, exact file
                  locations &amp; copy-paste code patches for your team.
                </p>
              </div>
              <div className="mt-6">
                <UnlockReportButton
                  auditId={data.id}
                  lockedCount={lockedCount}
                />
              </div>
            </div>

            {/* 2. $499 Done-For-You Sprint (RECOMMENDED) */}
            <div
              style={{
                backgroundColor: '#0A1329',
                borderColor: '#38BDF8',
                boxShadow: '0 0 36px rgba(56, 189, 248, 0.16)',
              }}
              className="flex flex-col justify-between rounded-xl border-2 p-6"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    style={{ color: '#7DD3FC' }}
                    className="font-mono text-xs font-bold uppercase"
                  >
                    02 · Bug Fix Sprint
                  </span>
                  <span
                    style={{ backgroundColor: '#38BDF8', color: '#020617' }}
                    className="rounded px-2.5 py-0.5 font-mono text-[10px] font-black tracking-wide"
                  >
                    RECOMMENDED · 48H
                  </span>
                </div>
                <div className="mt-4 flex items-baseline gap-1">
                  <span className="text-3xl font-black text-white">$499</span>
                  <span className="text-xs text-slate-300">/ fixed sprint</span>
                </div>
                <p className="mt-2.5 text-xs leading-relaxed text-slate-300">
                  Our engineers directly patch every frontend, mobile UI,
                  checkout &amp; security bug caught in this scan.
                </p>
              </div>
              <a
                href="#done-for-you"
                style={{ backgroundColor: '#38BDF8', color: '#020617' }}
                className="mt-6 block w-full rounded-lg py-3 text-center text-xs font-extrabold shadow-lg transition hover:opacity-90"
              >
                Book $499 Fix Sprint →
              </a>
            </div>

            {/* 3. $799+/mo 24/7 Guard & Maintenance */}
            <div
              style={{ backgroundColor: '#0A1124', borderColor: '#1E293B' }}
              className="flex flex-col justify-between rounded-xl border p-6"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-slate-300 uppercase">
                    03 · 24/7 Full Guard
                  </span>
                  <span className="rounded border border-slate-700 bg-slate-900 px-2.5 py-0.5 font-mono text-[10px] text-sky-300">
                    SCALED BY SITE
                  </span>
                </div>
                <div className="mt-4 flex items-baseline gap-1">
                  <span className="text-3xl font-black text-white">$799+</span>
                  <span className="text-xs text-slate-400">/ month</span>
                </div>
                <p className="mt-2.5 text-xs leading-relaxed text-slate-300">
                  24/7 continuous frontend &amp; checkout guard with instant
                  Slack/WhatsApp alerts + ongoing maintenance.
                </p>
              </div>
              <a
                href="/contact?plan=guard-799"
                style={{
                  backgroundColor: '#0F172A',
                  borderColor: '#334155',
                  color: '#FFFFFF',
                }}
                className="mt-6 block w-full rounded-lg border py-3 text-center text-xs font-bold transition hover:border-sky-400"
              >
                Start 24/7 Guard &amp; Care →
              </a>
            </div>
          </div>
        )}

        {totalIssuesCount > 0 && (
          <div id="done-for-you" className="mt-10">
            <DoneForYouCard auditId={data.id} targetUrl={data.targetUrl} />
          </div>
        )}
      </div>
    </main>
  );
}
