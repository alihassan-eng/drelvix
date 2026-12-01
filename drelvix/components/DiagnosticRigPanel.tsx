'use client';

import { useEffect, useState } from 'react';

const SCAN_STEPS = [
  'Mounting 360px, 390px & 430px mobile viewports',
  'Measuring server TTFB & API network waterfall',
  'Auditing SSL, HSTS, CSP & clickjacking headers',
  'Scanning mobile overflow, forms & dead 404 routes',
  'Checking SEO meta tags, OpenGraph & image alt attributes',
  'Compiling prioritized engineering remediation patches',
];

export function DiagnosticRigPanel({ targetUrl }: { targetUrl?: string; status?: string }) {
  const [step, setStep] = useState(0);
  const [seconds, setSeconds] = useState(1);

  useEffect(() => {
    const t1 = setInterval(() => {
      setStep((prev) => (prev < SCAN_STEPS.length - 1 ? prev + 1 : prev));
    }, 3600);
    const t2 = setInterval(() => {
      setSeconds((prev) => (prev < 29 ? prev + 1 : 29));
    }, 1000);
    return () => {
      clearInterval(t1);
      clearInterval(t2);
    };
  }, []);

  const progressPct = Math.min(96, Math.round((seconds / 30) * 100));

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div
        style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}
        className="items-stretch"
      >
        {/* LEFT COLUMN (1): Step-by-Step Diagnostic Checklist */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-[#0A1124] p-6 shadow-xl">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs font-bold tracking-wider text-sky-400 uppercase">
                LIVE DIAGNOSTIC QUEUE
              </span>
              <span className="rounded-full border border-slate-700 bg-slate-900 px-3 py-1 font-mono text-xs text-slate-300">
                ~{Math.max(2, 30 - seconds)}s remaining
              </span>
            </div>

            <h2 className="mt-2 truncate text-xl font-extrabold text-white sm:text-2xl">
              Inspecting {targetUrl || 'Target Website'}...
            </h2>

            <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-slate-900">
              <div
                style={{ width: `${progressPct}%`, backgroundColor: '#38BDF8' }}
                className="h-full transition-all duration-700"
              />
            </div>

            <div className="mt-5 space-y-2.5">
              {SCAN_STEPS.map((label, idx) => {
                const isDone = idx < step;
                const isActive = idx === step;
                return (
                  <div
                    key={label}
                    className={`flex items-center gap-3 rounded-xl border px-3.5 py-2.5 text-xs transition ${
                      isActive
                        ? 'border-sky-400/50 bg-sky-500/10 font-semibold text-white'
                        : isDone
                          ? 'border-slate-800/80 bg-slate-950/60 text-slate-300'
                          : 'border-slate-800/40 bg-slate-950/30 text-slate-500'
                    }`}
                  >
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full font-mono text-[10px] font-bold ${
                        isDone
                          ? 'bg-emerald-500/20 text-emerald-400'
                          : isActive
                            ? 'animate-spin border-2 border-sky-400 border-t-transparent text-sky-400'
                            : 'bg-slate-800 text-slate-500'
                      }`}
                    >
                      {isDone ? '✓' : isActive ? '' : idx + 1}
                    </span>
                    <span>{label}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN (2): 3D Mechanical Engineering Rig */}
        <div className="flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-800 bg-[#0A1124] p-6 shadow-2xl">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3 font-mono text-[10px] tracking-wider uppercase">
            <span className="text-slate-400">ASSEMBLY 02 · MECHANICAL TELEMETRY RIG</span>
            <span style={{ color: '#38BDF8' }} className="font-bold">
              ● RPM 4,200 · {progressPct}%
            </span>
          </div>

          <div className="relative my-auto mt-4 flex items-center justify-center overflow-hidden rounded-xl border border-slate-800 bg-[#040711]">
            <svg viewBox="0 0 460 270" className="h-auto w-full">
              <defs>
                <pattern id="diagRigGrid" width="16" height="16" patternUnits="userSpaceOnUse">
                  <path d="M 16 0 L 0 0 0 16" fill="none" stroke="rgba(56,189,248,0.08)" strokeWidth="0.8" />
                </pattern>
              </defs>
              <rect width="460" height="270" fill="url(#diagRigGrid)" />

              <polygon points="85,68 375,68 432,188 28,188" fill="#081122" stroke="#1E3A5F" strokeWidth="1.2" />
              <polygon points="28,188 432,188 432,204 28,204" fill="#050B17" stroke="#1E293B" strokeWidth="1" />
              <line x1="85" y1="68" x2="375" y2="68" stroke="#38BDF8" strokeWidth="1.2" strokeOpacity="0.45" />

              <path d="M 105 130 L 175 102 L 230 126 L 285 102 L 355 130" fill="none" stroke="#1E40AF" strokeWidth="3.5" />
              <path d="M 105 130 L 175 102 L 230 126 L 285 102 L 355 130" fill="none" stroke="#38BDF8" strokeWidth="1.2" strokeDasharray="5 4" />
              <path d="M 105 148 L 230 174 L 355 148" fill="none" stroke="#065F46" strokeWidth="3" />
              <path d="M 105 148 L 230 174 L 355 148" fill="none" stroke="#34D399" strokeWidth="1.2" strokeDasharray="4 4" />

              <circle r="4" fill="#38BDF8">
                <animateMotion dur="1.8s" repeatCount="indefinite" path="M 105 130 L 175 102 L 230 126 L 285 102 L 355 130" />
              </circle>
              <circle r="4" fill="#34D399">
                <animateMotion dur="2.1s" repeatCount="indefinite" path="M 105 148 L 230 174 L 355 148" />
              </circle>

              <g transform="translate(105, 118)">
                <ellipse cx="0" cy="14" rx="38" ry="18" fill="#0B192E" stroke="#38BDF8" strokeWidth="1.2" />
                <g>
                  <animateTransform attributeName="transform" type="rotate" from="0 0 0" to="360 0 0" dur="6s" repeatCount="indefinite" />
                  <circle cx="0" cy="0" r="22" fill="none" stroke="#38BDF8" strokeWidth="3.5" strokeDasharray="6 4" />
                  <circle cx="0" cy="0" r="11" fill="#0F294A" stroke="#7DD3FC" strokeWidth="1.4" />
                  <line x1="-20" y1="0" x2="20" y2="0" stroke="#7DD3FC" strokeWidth="1.4" />
                  <line x1="0" y1="-20" x2="0" y2="20" stroke="#7DD3FC" strokeWidth="1.4" />
                </g>
                <text x="0" y="46" textAnchor="middle" fill="#93C5FD" fontSize="7.5" fontFamily="monospace" fontWeight="bold">
                  DOM CLUTCH
                </text>
              </g>

              <g transform="translate(188, 74)">
                <polygon points="0,36 42,54 42,86 0,68" fill="#0B1D36" stroke="#38BDF8" strokeWidth="1" />
                <polygon points="84,36 42,54 42,86 84,68" fill="#071324" stroke="#38BDF8" strokeWidth="1" />
                <polygon points="42,18 84,36 42,54 0,36" fill="#133159" stroke="#7DD3FC" strokeWidth="1.4" />
                <g>
                  <animateTransform attributeName="transform" type="translate" values="0,2; 0,-4; 0,2" dur="1.5s" repeatCount="indefinite" />
                  <rect x="33" y="10" width="18" height="20" rx="3" fill="#1D4ED8" stroke="#93C5FD" strokeWidth="1.2" />
                  <ellipse cx="42" cy="10" rx="9" ry="4.5" fill="#38BDF8" />
                </g>
                <circle cx="42" cy="58" r="9.5" fill="#064E3B" stroke="#34D399" strokeWidth="1.5">
                  <animateTransform attributeName="transform" type="rotate" from="360 42 58" to="0 42 58" dur="4s" repeatCount="indefinite" />
                </circle>
                <text x="42" y="102" textAnchor="middle" fill="#FFFFFF" fontSize="7.5" fontFamily="monospace" fontWeight="bold">
                  VALVE MANIFOLD
                </text>
              </g>

              <g transform="translate(355, 118)">
                <polygon points="-34,14 0,28 0,44 -34,30" fill="#062E24" stroke="#10B981" strokeWidth="1" />
                <polygon points="34,14 0,28 0,44 34,30" fill="#041F18" stroke="#10B981" strokeWidth="1" />
                <polygon points="0,0 34,14 0,28 -34,14" fill="#064E3B" stroke="#34D399" strokeWidth="1.4" />
                <g>
                  <animateTransform attributeName="transform" type="rotate" from="360 0 0" to="0 0 0" dur="5s" repeatCount="indefinite" />
                  <circle cx="0" cy="0" r="19" fill="none" stroke="#34D399" strokeWidth="3.5" strokeDasharray="5 3" />
                  <circle cx="0" cy="0" r="8" fill="#10B981" />
                </g>
                <text x="0" y="56" textAnchor="middle" fill="#6EE7B7" fontSize="7.5" fontFamily="monospace" fontWeight="bold">
                  AUDIT TURBINE
                </text>
              </g>
            </svg>
          </div>

          <div className="mt-4 flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950/90 px-3.5 py-2.5 font-mono text-[11px] text-slate-300">
            <span>PRESSURE: NOMINAL · 3 VIEWPORTS LOCKED</span>
            <span className="text-emerald-400">● STREAMING</span>
          </div>
        </div>
      </div>
    </div>
  );
}
