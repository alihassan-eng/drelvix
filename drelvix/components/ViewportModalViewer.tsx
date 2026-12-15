'use client';

import { useState } from 'react';

export interface MobileViewportShot {
  label: string;
  width: number;
  height: number;
  screenshotBase64: string;
}

export function ViewportModalViewer({
  primaryScreenshot,
  viewports,
  targetUrl,
  isEnriching = false,
}: {
  primaryScreenshot: string | null;
  viewports?: MobileViewportShot[];
  targetUrl: string;
  isEnriching?: boolean;
}) {
  let parsedSlides: MobileViewportShot[] = viewports ?? [];
  if (parsedSlides.length === 0 && primaryScreenshot) {
    if (primaryScreenshot.trim().startsWith('{')) {
      try {
        const parsed = JSON.parse(primaryScreenshot);
        if (Array.isArray(parsed.viewports) && parsed.viewports.length > 0) {
          parsedSlides = parsed.viewports;
        } else if (parsed.primary) {
          parsedSlides = [{ label: 'iPhone 14 / 15 (390×844)', width: 390, height: 844, screenshotBase64: parsed.primary }];
        }
      } catch {}
    }
    if (parsedSlides.length === 0) {
      parsedSlides = [{ label: 'iPhone 14 / 15 (390×844)', width: 390, height: 844, screenshotBase64: primaryScreenshot }];
    }
  }

  const [activeIndex, setActiveIndex] = useState(0);
  const [isOpen, setIsOpen] = useState(false);

  if (parsedSlides.length === 0) return null;
  const firstReadyIdx = parsedSlides.findIndex((s) => Boolean(s.screenshotBase64));
  const resolvedIndex =
    parsedSlides[activeIndex]?.screenshotBase64
      ? activeIndex
      : firstReadyIdx !== -1
        ? firstReadyIdx
        : activeIndex;
  const current = parsedSlides[resolvedIndex] ?? parsedSlides.at(0)!;
  const prevSlide = () => setActiveIndex((prev) => (prev === 0 ? parsedSlides.length - 1 : prev - 1));
  const nextSlide = () => setActiveIndex((prev) => (prev === parsedSlides.length - 1 ? 0 : prev + 1));

  return (
    <>
      <div className="space-y-3">
      {isEnriching && (
        <div className="flex items-center gap-2 rounded-lg border border-sky-500/30 bg-sky-500/10 px-3 py-1.5 text-[11px] font-mono text-sky-300">
          <span className="h-2 w-2 animate-ping rounded-full bg-sky-400" />
          <span>Syncing full-height mobile viewports in background...</span>
        </div>
      )}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {parsedSlides.map((s, idx) => (
              <button
                key={s.label}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`cursor-pointer rounded-md border px-2.5 py-1 text-[11px] font-mono transition ${
                  idx === resolvedIndex
                    ? 'border-sky-400 bg-sky-500/20 text-sky-200 font-bold'
                    : 'border-slate-800 bg-slate-900/70 text-slate-400 hover:text-slate-200'
                }`}
              >
                {s.width}px
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            className="cursor-pointer rounded-md border border-sky-400/40 bg-sky-500/15 px-3 py-1 text-[11px] font-semibold text-sky-300 hover:bg-sky-500/25"
          >
            Inspect ({parsedSlides.length} Views) ↗
          </button>
        </div>

        <div className="mx-auto w-full max-w-[260px] overflow-hidden rounded-[2rem] border-4 border-slate-800 bg-slate-950 shadow-2xl">
          <div className="flex items-center justify-between bg-slate-900 px-4 py-1.5 text-[10px] font-mono text-slate-400">
            <span>{current.label}</span>
            <span className="text-sky-400">SCROLL ↓</span>
          </div>
          <div style={{ height: '380px', overflowY: 'scroll' }} className="w-full bg-slate-950">
            {current.screenshotBase64 ? (
              <img src={current.screenshotBase64} alt={`${targetUrl} on ${current.label}`} className="block w-full h-auto" />
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
                {isEnriching ? (
                  <>
                    <div className="h-7 w-7 animate-spin rounded-full border-2 border-sky-400 border-t-transparent" />
                    <p className="font-mono text-xs font-semibold text-sky-300">Rendering {current.label}...</p>
                    <p className="text-[11px] text-slate-400">Capturing full-height mobile layout in background. Will appear automatically.</p>
                  </>
                ) : (
                  <>
                    <div className="rounded-full border border-amber-500/40 bg-amber-500/10 px-3 py-1 font-mono text-[10px] font-bold text-amber-300">
                      FIREWALL / BOT-SHIELDED EDGE
                    </div>
                    <p className="font-mono text-xs font-semibold text-slate-200">{current.label}</p>
                    <p className="text-[11px] text-slate-400">Target site restricted automated visual capture; telemetry & security checks completed above.</p>
                  </>
                )}
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            style={{ backgroundColor: '#38BDF8', color: '#020617' }}
            className="block w-full cursor-pointer py-2.5 text-center text-[11px] font-extrabold transition hover:opacity-90"
          >
            Open Full Viewport ({parsedSlides.length} Screens) ↗
          </button>
        </div>
      </div>

      {isOpen && (
        <div
          style={{ position: 'fixed', inset: 0, zIndex: 9999, backgroundColor: 'rgba(2, 6, 23, 0.92)' }}
          className="flex items-center justify-center p-3 backdrop-blur-md"
          onClick={() => setIsOpen(false)}
        >
          <div
            style={{ maxWidth: '760px', width: '100%' }}
            className="flex flex-col rounded-2xl border border-slate-700 bg-[#0A1124] p-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
              <div>
                <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-sky-400">
                  VIEWPORT {resolvedIndex + 1} OF {parsedSlides.length} · {current.label}
                </p>
                <p className="text-xs text-slate-400">Use side scrollbar or ◀ ▶ buttons to inspect full page</p>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {parsedSlides.map((s, idx) => (
                  <button
                    key={s.width}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    style={
                      idx === resolvedIndex
                        ? { backgroundColor: '#38BDF8', color: '#020617' }
                        : { backgroundColor: '#0F172A', color: '#94A3B8' }
                    }
                    className="cursor-pointer rounded-md border border-slate-700 px-2.5 py-1 font-mono text-xs font-extrabold"
                  >
                    {s.width}px
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  style={{ backgroundColor: '#1E293B', color: '#FFFFFF' }}
                  className="ml-1 cursor-pointer rounded-md border border-slate-600 px-3 py-1 text-xs font-bold hover:bg-slate-700"
                >
                  ✕ Close
                </button>
              </div>
            </div>

            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={prevSlide}
                style={{ backgroundColor: '#1E293B', color: '#FFFFFF', minWidth: '44px', minHeight: '44px' }}
                className="flex cursor-pointer items-center justify-center rounded-xl border border-slate-600 text-base font-black shadow-lg hover:border-sky-400"
              >
                ◀
              </button>

              <div
                style={{ width: '390px', maxWidth: '75vw' }}
                className="overflow-hidden rounded-[2rem] border-[6px] border-slate-700 bg-slate-950 shadow-2xl"
              >
                <div
                  style={{
                    height: '66vh',
                    overflowY: 'scroll',
                    scrollbarWidth: 'auto',
                    scrollbarColor: '#38BDF8 #0F172A',
                  }}
                  className="w-full bg-slate-950"
                >
                  {current.screenshotBase64 ? (
                  <img
                    src={current.screenshotBase64}
                    alt={current.label}
                    style={{ width: '100%', height: 'auto', display: 'block' }}
                  />
                ) : (
                  <div className="flex h-full min-h-[360px] flex-col items-center justify-center gap-3 p-8 text-center">
                    <div className="h-8 w-8 animate-spin rounded-full border-2 border-sky-400 border-t-transparent" />
                    <p className="font-mono text-xs font-semibold text-sky-300">Capturing {current.label} Full Page...</p>
                    <p className="text-xs text-slate-400">Loading all lazy-loaded images & footer sections automatically.</p>
                  </div>
                )}
                </div>
              </div>

              <button
                type="button"
                onClick={nextSlide}
                style={{ backgroundColor: '#1E293B', color: '#FFFFFF', minWidth: '44px', minHeight: '44px' }}
                className="flex cursor-pointer items-center justify-center rounded-xl border border-slate-600 text-base font-black shadow-lg hover:border-sky-400"
              >
                ▶
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
