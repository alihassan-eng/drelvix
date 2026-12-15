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

export function DiagnosticRigPanel({
  targetUrl,
}: {
  targetUrl?: string;
  status?: string;
}) {
  const [step, setStep] = useState(0);
  const [seconds, setSeconds] = useState(1);

  useEffect(() => {
    const t1 = setInterval(() => {
      setStep((prev) => (prev < SCAN_STEPS.length - 1 ? prev + 1 : prev));
    }, 3600);
    const t2 = setInterval(() => {
      setSeconds((prev) => (prev < 56 ? prev + 1 : 56));
    }, 1000);
    return () => {
      clearInterval(t1);
      clearInterval(t2);
    };
  }, []);

  const isHeavySite = seconds > 28;
  const progressPct = isHeavySite
    ? Math.min(98, 92 + Math.round(((seconds - 28) / 28) * 6))
    : Math.min(92, Math.round((seconds / 28) * 92));

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '24px',
        }}
        className="items-stretch"
      >
        {/* LEFT COLUMN (1): Step-by-Step Diagnostic Checklist */}
        <div className="flex h-full flex-col justify-between rounded-2xl border border-slate-800 bg-[#0A1124] p-6 shadow-2xl">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 font-mono text-xs font-bold tracking-wider text-sky-400 uppercase">
                <span className="h-2 w-2 animate-pulse rounded-full bg-sky-400" />
                LIVE DIAGNOSTIC QUEUE
              </span>
              <span className="rounded-full border border-slate-700 bg-slate-900 px-3 py-1 font-mono text-xs text-slate-300">
                ~{Math.max(2, 30 - seconds)}s remaining
              </span>
            </div>

            <h2 className="mt-2.5 truncate text-xl font-extrabold text-white sm:text-2xl">
              Inspecting {targetUrl || 'Target Website'}...
            </h2>
            {isHeavySite && (
              <div className="mt-2.5 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-xs font-medium text-amber-300">
                Heavy website detected — running extended deep diagnostics (may take 45–55s). Please wait...
              </div>
            )}

            <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-slate-900">
              <div
                style={{ width: `${progressPct}%`, backgroundColor: '#38BDF8' }}
                className="h-full shadow-[0_0_12px_#38BDF8] transition-all duration-700"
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

          <div className="mt-6 flex items-center justify-between border-t border-slate-800/80 pt-3.5 font-mono text-[10px] text-slate-400 uppercase">
            <span>SANDBOX · ISOLATED CHROMIUM</span>
            <span className="font-bold text-sky-400">
              {progressPct}% COMPLETE
            </span>
          </div>
        </div>
        {/* RIGHT COLUMN (2): Architectural Isometric Pneumatic Dispatch Terminal */}
        <div
          style={{ backgroundColor: '#070D1D', borderColor: '#1E293B' }}
          className="flex h-full flex-col justify-between overflow-hidden rounded-2xl border p-6 shadow-2xl"
        >
          {/* Architectural Header */}
          <div className="flex items-start justify-between border-b border-slate-800/80 pb-3 font-mono text-[10px] tracking-widest uppercase">
            <div>
              <div className="font-semibold text-slate-300">
                FIG. 02 · PNEUMATIC DIAGNOSTIC TERMINAL (DX-DT02)
              </div>
              <div className="mt-1 font-bold text-sky-400">
                INSPECTION-BAYS · {Math.min(4, Math.floor(step / 1.5) + 1)} OF 4
                LOCKED
              </div>
            </div>
            <span className="rounded border border-slate-700/80 bg-slate-900/90 px-2 py-0.5 text-[9px] text-slate-400">
              {progressPct}%
            </span>
          </div>

          {/* Fine CAD Isometric Illustration Canvas */}
          <div
            style={{
              backgroundColor: '#050A17',
              backgroundImage:
                'radial-gradient(circle at 52% 48%, rgba(56, 189, 248, 0.09), transparent 68%)',
            }}
            className="relative my-4 flex flex-1 items-center justify-center overflow-hidden rounded-xl border border-slate-800/80 p-2"
          >
            <svg viewBox="0 0 460 300" className="h-full max-h-[290px] w-full">
              <defs>
                <linearGradient id="cadDeck" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#0D1930" />
                  <stop offset="100%" stopColor="#081122" />
                </linearGradient>
                <linearGradient id="glassTube" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="rgba(56, 189, 248, 0.14)" />
                  <stop offset="50%" stopColor="rgba(186, 230, 253, 0.04)" />
                  <stop offset="100%" stopColor="rgba(56, 189, 248, 0.16)" />
                </linearGradient>
              </defs>

              {/* Subtle Architectural Orbit Rings */}
              <ellipse
                cx="235"
                cy="168"
                rx="195"
                ry="96"
                fill="none"
                stroke="#1E293B"
                strokeWidth="0.8"
                strokeDasharray="3 4"
              />
              <ellipse
                cx="235"
                cy="168"
                rx="158"
                ry="76"
                fill="none"
                stroke="#1E3A5F"
                strokeWidth="0.6"
                opacity="0.5"
              />

              {/* Chamfered Isometric Base Slab */}
              <polygon
                points="235,88 395,168 235,252 75,168"
                fill="url(#cadDeck)"
                stroke="#334155"
                strokeWidth="1.1"
              />
              {/* 3D Slab Thickness Extrusion */}
              <polygon
                points="75,168 235,252 235,264 75,180"
                fill="#060D1C"
                stroke="#1E293B"
                strokeWidth="1"
              />
              <polygon
                points="395,168 235,252 235,264 395,180"
                fill="#040914"
                stroke="#1E293B"
                strokeWidth="1"
              />

              {/* Fine Isometric Circuit Traces on Deck */}
              <g stroke="#38BDF8" strokeWidth="0.7" opacity="0.35" fill="none">
                <polyline points="145,152 195,126 245,152" />
                <polyline points="175,172 225,146 285,176" />
                <polyline points="210,196 260,170 315,198" />
              </g>

              {/* Left 3 Isometric Viewport Intake Trays (360px, 390px, 430px) */}
              {[
                { x: 112, y: 168, label: '360 PX', active: step >= 0 },
                { x: 146, y: 186, label: '390 PX', active: step >= 1 },
                { x: 180, y: 204, label: '430 PX', active: step >= 2 },
              ].map((tray) => (
                <g
                  key={tray.label}
                  transform={`translate(${tray.x}, ${tray.y})`}
                >
                  <polygon
                    points="0,0 26,-13 46,-3 20,10"
                    fill={tray.active ? '#102647' : '#0A1529'}
                    stroke={tray.active ? '#38BDF8' : '#334155'}
                    strokeWidth="1"
                  />
                  <polygon
                    points="0,0 20,10 20,15 0,5"
                    fill="#071020"
                    stroke="#1E293B"
                    strokeWidth="0.8"
                  />
                  <polygon
                    points="46,-3 20,10 20,15 46,2"
                    fill="#050B17"
                    stroke="#1E293B"
                    strokeWidth="0.8"
                  />
                  <text
                    x="23"
                    y="1"
                    textAnchor="middle"
                    fill={tray.active ? '#FBBF24' : '#64748B'}
                    fontSize="5.5"
                    fontFamily="monospace"
                    fontWeight="bold"
                  >
                    {tray.label}
                  </text>
                </g>
              ))}

              {/* Right Isometric Output Console Block */}
              <g transform="translate(268, 174)">
                <polygon
                  points="0,12 42,-10 74,6 32,28"
                  fill="#0F2342"
                  stroke="#38BDF8"
                  strokeWidth="1.1"
                />
                <polygon
                  points="0,12 32,28 32,42 0,26"
                  fill="#081428"
                  stroke="#1E3A5F"
                  strokeWidth="1"
                />
                <polygon
                  points="74,6 32,28 32,42 74,20"
                  fill="#060F1F"
                  stroke="#1E3A5F"
                  strokeWidth="1"
                />
                {/* Glowing Status LEDs on Output Block */}
                <circle cx="38" cy="10" r="2.2" fill="#34D399" />
                <circle cx="48" cy="5" r="2.2" fill="#38BDF8" />
                <text
                  x="36"
                  y="18"
                  textAnchor="middle"
                  fill="#BAE6FD"
                  fontSize="6"
                  fontFamily="monospace"
                  fontWeight="bold"
                >
                  PATCH SYNTH
                </text>
              </g>

              {/* Overhead Pneumatic Archway Connecting Tower 1 & Tower 2 */}
              <path
                id="pneumaticArch"
                d="M 192 92 L 192 54 C 192 40, 206 34, 222 42 L 266 64 C 280 71, 286 82, 286 96 L 286 132"
                fill="none"
                stroke="#334155"
                strokeWidth="7"
                strokeLinecap="round"
              />
              <path
                d="M 192 92 L 192 54 C 192 40, 206 34, 222 42 L 266 64 C 280 71, 286 82, 286 96 L 286 132"
                fill="none"
                stroke="#38BDF8"
                strokeWidth="1.2"
                strokeDasharray="3 3"
              />

              {/* Moving Telemetry Capsule Traveling Through Overhead Tube */}
              <circle r="3.5" fill="#FBBF24">
                <animateMotion dur="2.4s" repeatCount="indefinite">
                  <mpath href="#pneumaticArch" />
                </animateMotion>
              </circle>

              {/* Pneumatic Glass Cylinder 1 (Left Intake Chamber) */}
              <g transform="translate(174, 86)">
                <ellipse
                  cx="18"
                  cy="58"
                  rx="18"
                  ry="8"
                  fill="#0B192E"
                  stroke="#38BDF8"
                  strokeWidth="1.1"
                />
                <rect
                  x="0"
                  y="6"
                  width="36"
                  height="52"
                  fill="url(#glassTube)"
                  stroke="#38BDF8"
                  strokeWidth="0.9"
                />
                <ellipse
                  cx="18"
                  cy="6"
                  rx="18"
                  ry="8"
                  fill="#0F294A"
                  stroke="#7DD3FC"
                  strokeWidth="1.1"
                />
                {/* Animated Amber Pneumatic Ring Collar */}
                <ellipse
                  cx="18"
                  cy="34"
                  rx="18.5"
                  ry="8"
                  fill="none"
                  stroke="#F59E0B"
                  strokeWidth="2.2"
                >
                  <animate
                    attributeName="cy"
                    values="48;16;48"
                    dur="2.2s"
                    repeatCount="indefinite"
                  />
                </ellipse>
              </g>

              {/* Pneumatic Glass Cylinder 2 (Right Dispatch Chamber) */}
              <g transform="translate(268, 118)">
                <ellipse
                  cx="18"
                  cy="56"
                  rx="18"
                  ry="8"
                  fill="#0B192E"
                  stroke="#38BDF8"
                  strokeWidth="1.1"
                />
                <rect
                  x="0"
                  y="6"
                  width="36"
                  height="50"
                  fill="url(#glassTube)"
                  stroke="#38BDF8"
                  strokeWidth="0.9"
                />
                <ellipse
                  cx="18"
                  cy="6"
                  rx="18"
                  ry="8"
                  fill="#0F294A"
                  stroke="#7DD3FC"
                  strokeWidth="1.1"
                />
                {/* Animated Cyan Pneumatic Ring Collar */}
                <ellipse
                  cx="18"
                  cy="28"
                  rx="18.5"
                  ry="8"
                  fill="none"
                  stroke="#38BDF8"
                  strokeWidth="2.2"
                >
                  <animate
                    attributeName="cy"
                    values="16;46;16"
                    dur="2.2s"
                    repeatCount="indefinite"
                  />
                </ellipse>
              </g>
            </svg>
          </div>

          {/* Bottom 3 Clean Telemetry Cards (Matching Agency Grid) */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "8px" }} className="font-mono text-[10px]">
            <div className="rounded-lg border border-slate-800 bg-[#0A1326] px-2.5 py-2">
              <div className="text-[9px] text-slate-500">VIEWPORTS</div>
              <div className="mt-0.5 font-bold text-slate-200">360·390·430</div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#0A1326] px-2.5 py-2">
              <div className="text-[9px] text-slate-500">SANDBOX</div>
              <div className="mt-0.5 font-bold text-sky-400">CHROMIUM H2</div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#0A1326] px-2.5 py-2">
              <div className="text-[9px] text-slate-500">TELEMETRY</div>
              <div className="mt-0.5 flex items-center gap-1 font-bold text-emerald-400">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                STREAMING
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
