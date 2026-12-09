import { NextResponse } from 'next/server';
import { getAuditRecord } from '@/db';

function buildDistinctHint(category: string, index: number, usedTitles: Set<string>) {
  const variants: Record<string, Array<{ title: string; hintText: string }>> = {
    UI_UX: [
      {
        title: 'Mobile Viewport & Layout Friction Detected',
        hintText: 'An element in your mobile viewport is causing layout shift or horizontal overflow.',
      },
      {
        title: 'Mobile Conversion & Tap-Target Bottleneck',
        hintText: 'Primary call-to-action spacing or mobile viewport framing is reducing user interaction.',
      },
    ],
    PERFORMANCE: [
      {
        title: 'Mobile Script & Runtime Bottleneck Detected',
        hintText: 'Render-blocking scripts or heavy execution tasks are delaying mobile interactivity.',
      },
      {
        title: 'Unoptimized Asset & Network Payload Detected',
        hintText: 'Heavy images or excessive network requests are slowing down initial mobile load speed.',
      },
    ],
    SECURITY: [
      {
        title: 'Browser Protection Header Gap Detected',
        hintText: 'A critical HTTP security policy header is missing from your server response.',
      },
      {
        title: 'Transport & Frame-Guard Policy Gap Detected',
        hintText: 'Clickjacking or transport hardening headers are not enforced on the live response.',
      },
    ],
    SEO: [
      {
        title: 'Search Engine Indexing Signal Gap Detected',
        hintText: 'Core on-page search metadata or heading hierarchy signals are incomplete.',
      },
      {
        title: 'Social Share & Link Preview Metadata Gap',
        hintText: 'Open Graph preview tags are missing or incomplete when shared on LinkedIn and X.',
      },
    ],
  };

  const pool = variants[category] || variants.SEO;
  for (let i = 0; i < pool.length; i++) {
    const candidate = pool[(index + i) % pool.length];
    if (!usedTitles.has(candidate.title)) {
      usedTitles.add(candidate.title);
      return candidate;
    }
  }

  const fallback = {
    title: `${pool[0].title} (#${index + 1})`,
    hintText: pool[0].hintText,
  };
  usedTitles.add(fallback.title);
  return fallback;
}


function extractLoadTimeMs(audit: any): number | null {
  try {
    if (audit?.multiPageMeta) {
      const meta = typeof audit.multiPageMeta === "string" ? JSON.parse(audit.multiPageMeta) : audit.multiPageMeta;
      if (typeof meta?.loadEventMs === "number" && meta.loadEventMs > 0) return meta.loadEventMs;
    }
    const issues = Array.isArray(audit?.issues) ? audit.issues : [];
    for (const iss of issues) {
      const m = String(iss?.title || "").match(/(\d+(?:\.\d+)?)s\s+across/i);
      if (m) return Math.round(parseFloat(m[1]) * 1000);
    }
    return null;
  } catch {
    return null;
  }
}

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const audit = await getAuditRecord(id);

    if (!audit) {
      return NextResponse.json({ error: 'Audit not found' }, { status: 404 });
    }

    const allIssues = Array.isArray(audit.issues) ? audit.issues : [];

    if (audit.isUnlocked) {
      return NextResponse.json({
        ...audit,
        issues: allIssues,
        hints: [],
        lockedIssuesCount: 0,
        loadTimeMs: extractLoadTimeMs(audit),
        weeklyFreeUsed: false,
      });
    }

    const usedTitles = new Set<string>();
    const topTwoHints = allIssues.slice(0, 2).map((item, idx) => {
      const distinct = buildDistinctHint(item.category, idx, usedTitles);
      return {
        id: `hint-${item.id || idx}`,
        category: item.category,
        severity: item.severity,
        title: distinct.title,
        businessImpact: distinct.hintText,
      };
    });

    const visibleIssuesWithRedactedFix = allIssues.map((item) => ({
      id: item.id,
      category: item.category,
      severity: item.severity,
      title: item.title,
      businessImpact: item.businessImpact,
      technicalFix: null,
    }));

    return NextResponse.json({
      ...audit,
      issues: visibleIssuesWithRedactedFix,
      hints: topTwoHints,
      lockedIssuesCount: allIssues.length,
      loadTimeMs: extractLoadTimeMs(audit),
      weeklyFreeUsed: false,
    });
  } catch (err) {
    console.error('GET /api/audits/[id] error:', err);
    return NextResponse.json(
      { error: 'Failed to load audit report.' },
      { status: 500 }
    );
  }
}
