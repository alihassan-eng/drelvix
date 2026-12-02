'use client';

import { useEffect, useRef } from 'react';

const SOCIALS = [
  { name: 'LinkedIn', handle: '@alihassan-eng', href: 'https://://linkedin.com', color: 'text-sky-400' },
  { name: 'X', handle: '@alihassan_eng', href: 'https://://x.com', color: 'text-slate-200' },
  { name: 'GitHub', handle: '@alihassan-eng', href: 'https://://github.com', color: 'text-cyan-400' },
  { name: 'YouTube', handle: '@alihassan_eng', href: 'https://://youtube.com', color: 'text-rose-400' },
  { name: 'Instagram', handle: '@alihassan_eng', href: 'https://://instagram.com', color: 'text-pink-400' },
  { name: 'TikTok', handle: '@alihassan_eng', href: 'https://://tiktok.com', color: 'text-emerald-300' },
  { name: 'Facebook', handle: '@alihassan_eng', href: 'https://://facebook.com', color: 'text-blue-400' },
];

export function SocialTicker() {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);
  const resumeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let rafId: number;
    const step = () => {
      const el = scrollerRef.current;
      if (el && !pausedRef.current) {
        el.scrollLeft += 0.6;
        if (el.scrollLeft >= el.scrollWidth / 2) {
          el.scrollLeft = 0;
        }
      }
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const pauseNow = () => {
    pausedRef.current = true;
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
  };

  const resumeLater = () => {
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    resumeTimerRef.current = setTimeout(() => {
      pausedRef.current = false;
    }, 900);
  };

  return (
    <section aria-label="Official Social Channels" className="border-t border-slate-800/90 bg-[#060B18] py-7">
      <div className="mb-3 text-center">
        <span className="font-mono text-[11px] uppercase tracking-widest text-slate-400">
          Build-in-Public Updates &amp; Live Audits · Swipe or Tap to Pause
        </span>
      </div>
      <div
        ref={scrollerRef}
        onMouseEnter={pauseNow}
        onMouseLeave={resumeLater}
        onTouchStart={pauseNow}
        onTouchEnd={resumeLater}
        onPointerDown={pauseNow}
        onPointerUp={resumeLater}
        className="mx-auto flex max-w-6xl gap-4 overflow-x-auto px-6 py-1.5 select-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {[...SOCIALS, ...SOCIALS].map((item, i) => (
          <a
            key={`${item.name}-${i}`}
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-2.5 rounded-lg border border-slate-800 bg-slate-900/90 px-4 py-2.5 text-xs font-semibold text-slate-200 transition hover:border-sky-400/60 hover:text-white"
          >
            <span className={`h-2 w-2 rounded-full bg-current ${item.color}`} />
            <span>{item.name}</span>
            <span className="font-mono text-[11px] text-slate-400">{item.handle}</span>
          </a>
        ))}
      </div>
    </section>
  );
}
