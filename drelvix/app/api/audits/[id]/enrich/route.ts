import { NextResponse } from 'next/server';
import { getAuditRecord, updateAuditRecord } from '@/db';
import { runXrayScan } from '@/lib/xray-engine';

export const maxDuration = 60;

export async function POST(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const audit = await getAuditRecord(id);
    if (!audit || audit.status !== 'COMPLETED') {
      return NextResponse.json({ ok: false }, { status: 200 });
    }

    let existingMeta: Record<string, unknown> = {};
    try {
      if (audit.screenshotUrl) existingMeta = JSON.parse(audit.screenshotUrl);
    } catch {}

    if (existingMeta.enriched === true) {
      return NextResponse.json({ ok: true, alreadyEnriched: true });
    }

    const fullTelemetry = await runXrayScan(audit.targetUrl, 'SINGLE', false);
    const mergedPayload = JSON.stringify({
      primary: fullTelemetry.viewports[0]?.screenshotBase64 || existingMeta.primary || '',
      viewports: fullTelemetry.viewports,
      scanMode: existingMeta.scanMode || 'SINGLE',
      pagesAudited: existingMeta.pagesAudited || fullTelemetry.pagesAudited,
      enriched: true,
    });

    await updateAuditRecord(id, { screenshotUrl: mergedPayload });
    return NextResponse.json({ ok: true, enriched: true });
  } catch (err) {
    console.error('Background viewport enrichment error:', err);
    return NextResponse.json({ ok: false }, { status: 200 });
  }
}
