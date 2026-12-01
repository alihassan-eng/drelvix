'use client';

import { useEffect, useState } from 'react';

const STAGES = [
  {
    code: 'CH-01 · MOBILE UI',
    status: '360 / 390 / 430PX RACK',
    summary: 'Full-length mobile viewports inspected for clipped buttons & horizontal overflow.',
  },
  {
    code: 'CH-02 · FLOW ENGINE',
    status: 'CART & FORM TELEMETRY',
    summary: 'Testing above-the-fold purchase CTAs, active forms & dead 404 internal routes.',
  },
  {
    code: 'CH-03 · 24/7 GUARD',
    status: 'LIVE DISPATCH ACTIVE',
    summary: 'Continuous JS runtime, API latency & security watch with Slack/WhatsApp alerts.',
  },
];

export function DrelvixEngineRig() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActive((prev) => (prev + 1) % STAGES.length);
    }, 2400);
    return () => clearInterval(timer);
  }, []);

  const current = STAGES[active] || STAGES[0];

  return (
    <div style={{ backgroundColor: '#070E1E', borderColor: '#1E293B' }} className="rounded-xl border p-5 shadow-2xl">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3 font-mono text-[10px] tracking-wider uppercase">
        <span className="text-slate-400">FIG. 01 · DRELVIX SWITCHYARD ENGINE</span>
        <span style={{ color: '#38bdf8' }} className="inline-flex items-center gap-1.5 font-bold">
          <span style={{ backgroundColor: '#38bdf8' }} className="h-1.5 w-1.5 animate-ping rounded-full" />
          {current.status}
        </span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '6px' }} className="mt-3">
        {STAGES.map((tab, idx) => {
          const isSelected = idx === active;
          return (
            <button
              key={tab.code}
              type="button"
              onClick={() => setActive(idx)}
              style={{
                backgroundColor: isSelected ? 'rgba(56, 189, 248, 0.16)' : '#0B1326',
                borderColor: isSelected ? '#38bdf8' : '#1E293B',
                color: isSelected ? '#7DD3FC' : '#64748B',
              }}
              className="cursor-pointer rounded border px-2 py-1.5 text-center font-mono text-[10px] font-bold transition-all"
            >
              {tab.code}
            </button>
          );
        })}
      </div>

      <div style={{ backgroundColor: '#040812', borderColor: '#1E293B' }} className="relative mt-4 overflow-hidden rounded-lg border p-2">
        <svg viewBox="0 0 460 270" className="h-auto w-full">
          <defs>
            <pattern id="origGrid" width="18" height="18" patternUnits="userSpaceOnUse">
              <path d="M 18 0 L 0 0 0 18" fill="none" stroke="rgba(56,189,248,0.08)" strokeWidth="0.8" />
            </pattern>
            <linearGradient id="origBeam" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="rgba(56,189,248,0)" />
              <stop offset="50%" stopColor="rgba(56,189,248,0.22)" />
              <stop offset="100%" stopColor="rgba(56,189,248,0)" />
            </linearGradient>
          </defs>

          <rect width="460" height="270" fill="url(#origGrid)" />

          <polygon points="230,28 430,135 230,242 30,135" fill="rgba(15,23,42,0.55)" stroke="#1E3A5F" strokeWidth="1" />
          <polygon points="230,42 406,135 230,228 54,135" fill="none" stroke="rgba(56,189,248,0.18)" strokeWidth="0.8" strokeDasharray="3 3" />

          <rect x="-90" y="0" width="90" height="270" fill="url(#origBeam)">
            <animate attributeName="x" from="-90" to="460" dur="3.6s" repeatCount="indefinite" />
          </rect>

          <path d="M 125 135 L 185 102 L 230 126 L 275 102 L 335 135" fill="none" stroke="#1D4ED8" strokeWidth="3" />
          <path d="M 125 135 L 185 102 L 230 126 L 275 102 L 335 135" fill="none" stroke="#38BDF8" strokeWidth="1" strokeDasharray="4 4" />
          <path d="M 125 145 L 185 178 L 230 154 L 275 178 L 335 145" fill="none" stroke="#065F46" strokeWidth="3" />
          <path d="M 125 145 L 185 178 L 230 154 L 275 178 L 335 145" fill="none" stroke="#34D399" strokeWidth="1" strokeDasharray="4 4" />

          <circle r="3.5" fill="#38BDF8">
            <animateMotion dur="2.2s" repeatCount="indefinite" path="M 125 135 L 185 102 L 230 126 L 275 102 L 335 135" />
          </circle>
          <circle r="3.5" fill="#34D399">
            <animateMotion dur="2.2s" repeatCount="indefinite" path="M 125 145 L 185 178 L 230 154 L 275 178 L 335 145" />
          </circle>

          <g transform="translate(55, 92)">
            <polygon points="0,46 45,68 45,78 0,56" fill="#0B192C" stroke="#334155" strokeWidth="1" />
            <polygon points="90,46 45,68 45,78 90,56" fill="#071120" stroke="#334155" strokeWidth="1" />
            <polygon points="45,24 90,46 45,68 0,46" fill="#0F233D" stroke="#38BDF8" strokeWidth="1" />
            <polygon points="0,31 45,53 45,62 0,40" fill="#0B192C" stroke="#334155" strokeWidth="1" />
            <polygon points="90,31 45,53 45,62 90,40" fill="#071120" stroke="#334155" strokeWidth="1" />
            <polygon points="45,9 90,31 45,53 0,31" fill="#132D4E" stroke="#38BDF8" strokeWidth="1.2" />
            <polygon points="0,16 45,38 45,46 0,24" fill="#0E223D" stroke="#38BDF8" strokeWidth="1" />
            <polygon points="90,16 45,38 45,46 90,24" fill="#09172B" stroke="#38BDF8" strokeWidth="1" />
            <polygon points="45,-6 90,16 45,38 0,16" fill={active === 0 ? 'rgba(56,189,248,0.32)' : '#16355C'} stroke="#7DD3FC" strokeWidth="1.5" />
            <text x="45" y="15" textAnchor="middle" fill="#F8FAFC" fontSize="8" fontFamily="monospace" fontWeight="bold">360·390·430</text>
            <text x="45" y="25" textAnchor="middle" fill="#7DD3FC" fontSize="6.5" fontFamily="monospace">VIEWPORT RACK</text>
          </g>

          <g transform="translate(178, 78)">
            <polygon points="0,58 52,84 52,102 0,76" fill="#0A1628" stroke="#334155" strokeWidth="1" />
            <polygon points="104,58 52,84 52,102 104,76" fill="#060E1A" stroke="#334155" strokeWidth="1" />
            <polygon points="52,32 104,58 52,84 0,58" fill="#0F233D" stroke="#38BDF8" strokeWidth="1.2" />
            <polygon points="16,38 52,56 52,72 16,54" fill="#0D2542" stroke="#38BDF8" strokeWidth="1" />
            <polygon points="88,38 52,56 52,72 88,54" fill="#08182C" stroke="#38BDF8" strokeWidth="1" />
            <polygon points="52,20 88,38 52,56 16,38" fill={active === 1 ? 'rgba(56,189,248,0.35)' : '#143359'} stroke="#38BDF8" strokeWidth="1.5" />
            <ellipse cx="52" cy="38" rx="22" ry="11" fill="none" stroke="#7DD3FC" strokeWidth="1" strokeDasharray="6 4">
              <animateTransform attributeName="transform" type="rotate" from="0 52 38" to="360 52 38" dur="8s" repeatCount="indefinite" />
            </ellipse>
            <text x="52" y="37" textAnchor="middle" fill="#FFFFFF" fontSize="8" fontFamily="monospace" fontWeight="bold">CORE ENGINE</text>
            <text x="52" y="46" textAnchor="middle" fill="#38BDF8" fontSize="6.5" fontFamily="monospace">DOM · JS · FLOW</text>
          </g>

          <g transform="translate(315, 92)">
            <polygon points="0,42 45,64 45,82 0,60" fill="#052E24" stroke="#059669" strokeWidth="1" />
            <polygon points="90,42 45,64 45,82 90,60" fill="#04211A" stroke="#059669" strokeWidth="1" />
            <polygon points="45,20 90,42 45,64 0,42" fill="#063B2E" stroke="#10B981" strokeWidth="1.2" />
            <polygon points="15,24 45,39 45,50 15,35" fill="#064E3B" stroke="#34D399" strokeWidth="1" />
            <polygon points="75,24 45,39 45,50 75,35" fill="#043729" stroke="#34D399" strokeWidth="1" />
            <polygon points="45,9 75,24 45,39 15,24" fill={active === 2 ? 'rgba(52,211,153,0.38)' : '#065F46'} stroke="#6EE7B7" strokeWidth="1.5" />
            <text x="45" y="23" textAnchor="middle" fill="#ECFDF5" fontSize="8" fontFamily="monospace" fontWeight="bold">24/7 GUARD</text>
            <text x="45" y="32" textAnchor="middle" fill="#6EE7B7" fontSize="6.5" fontFamily="monospace">SLACK · WA</text>
          </g>
        </svg>
      </div>

      <div style={{ backgroundColor: '#050A17', borderColor: '#1E293B' }} className="mt-3 flex items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-xs text-slate-300">
        <span>{current.summary}</span>
        <span style={{ backgroundColor: 'rgba(16, 185, 129, 0.14)', borderColor: 'rgba(52, 211, 153, 0.4)', color: '#6EE7B7' }} className="shrink-0 rounded border px-2 py-0.5 font-mono text-[10px] font-bold">
          ● LIVE
        </span>
      </div>
    </div>
  );
}
