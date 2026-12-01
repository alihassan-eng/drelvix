import fs from 'node:fs/promises';
import path from 'node:path';
import { NextResponse } from 'next/server';
import { getAuditRecord, db } from '@/db';
import { audits } from '@/db/schema';
import { eq, and, gt, ne } from 'drizzle-orm';

function buildVagueHint(category: string, severity: string) {
  if (category === 'UI_UX') {
    return {
      title: 'Mobile Layout & Conversion Friction Detected',
      hintText: 'An element in your mobile viewport or primary call-to-action zone is causing layout shift or drop-off.',
    };
  }
  if (category === 'PERFORMANCE') {
    return {
      title: 'Mobile Runtime & Asset Bottleneck Detected',
      hintText: 'Heavy scripts or unoptimized network requests are delaying mobile interactivity.',
    };
  }
  if (category === 'SECURITY') {
    return {
      title: 'Browser Security & Trust Policy Gap Detected',
      hintText: 'A critical HTTP protection policy is missing from your server response headers.',
    };
  }
  return {
    title: 'Search Indexing & Metadata Gap Detected',
    hintText: 'One or more search engine or social preview signals are incomplete.',
  };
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
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const normalizeHost = (u: string) => u.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '').toLowerCase();
    const targetNorm = normalizeHost(audit.targetUrl);

    let weeklyFreeUsed = false;
    if (process.env.NODE_ENV === 'development') {
      try {
        const raw = await fs.readFile(path.join(process.cwd(), '.local-audits.json'), 'utf-8');
        const localRows = JSON.parse(raw) as Array<{ id: string; targetUrl: string; createdAt: string }>;
        weeklyFreeUsed = localRows.some(
          (r) =>
            r.id !== audit.id &&
            normalizeHost(r.targetUrl) === targetNorm &&
            new Date(r.createdAt) > sevenDaysAgo
        );
      } catch {
        weeklyFreeUsed = false;
      }
    } else {
      try {
        const priorScans = await db
          .select({ id: audits.id })
          .from(audits)
          .where(
            and(
              eq(audits.targetUrl, audit.targetUrl),
              ne(audits.id, audit.id),
              gt(audits.createdAt, sevenDaysAgo)
            )
          )
          .limit(1);
        weeklyFreeUsed = priorScans.length > 0;
      } catch {
        weeklyFreeUsed = false;
      }
    }

    if (audit.isUnlocked) {
      return NextResponse.json({
        ...audit,
        issues: allIssues,
        lockedIssuesCount: 0,
        weeklyFreeUsed: false,
      });
    }

    const freeHintLimit = weeklyFreeUsed ? 0 : Math.min(2, allIssues.length);
    const hintIssues = allIssues.slice(0, freeHintLimit).map((item) => {
      const vague = buildVagueHint(item.category, item.severity);
      return {
        id: item.id,
        category: item.category,
        severity: item.severity,
        title: vague.title,
        businessImpact: vague.hintText,
        technicalFix: null,
      };
    });

    return NextResponse.json({
      ...audit,
      performanceScore: null,
      securityScore: null,
      seoScore: null,
      issues: hintIssues,
      lockedIssuesCount: allIssues.length,
      weeklyFreeUsed,
    });
  } catch (err) {
    console.error('GET /api/audits/[id] error:', err);
    return NextResponse.json({ error: 'Failed to fetch audit' }, { status: 500 });
  }
}
