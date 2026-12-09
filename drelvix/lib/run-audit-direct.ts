import { db, updateAuditRecord } from '@/db';
import { monitoredSites } from '@/db/schema';
import { runXrayScan, type ScanMode } from '@/lib/xray-engine';
import { analyzeTelemetryWithAI } from '@/lib/ai-analyzer';
import { eq } from 'drizzle-orm';

export async function runAuditDirect(params: {
  auditId: string;
  targetUrl: string;
  scanMode?: ScanMode;
  monitoredSiteId?: string;
}) {
  const { auditId, targetUrl, scanMode = 'SINGLE', monitoredSiteId } = params;

  try {
    console.log('🚀 [DRELVIX SCAN] Starting local scan for:', targetUrl);
    await updateAuditRecord(auditId, { status: 'PROCESSING' });

    const telemetry = await runXrayScan(targetUrl, scanMode);
    const report = await analyzeTelemetryWithAI(telemetry);

    await updateAuditRecord(auditId, {
      status: 'COMPLETED',
      overallScore: report.overallScore,
      performanceScore: report.performanceScore,
      securityScore: report.securityScore,
      seoScore: report.seoScore,
      loadTimeMs: telemetry.timing?.loadEventMs ?? null,
      screenshotUrl: telemetry.screenshotBase64,
      issues: report.issues,
    });

    if (monitoredSiteId) {
      const hasCritical = report.issues.some((i) => i.severity === 'CRITICAL');
      await db
        .update(monitoredSites)
        .set({
          lastAuditId: auditId,
          lastScore: report.overallScore,
          lastStatus: hasCritical || report.overallScore < 75 ? 'ALERT' : 'READY',
          lastScannedAt: new Date(),
        })
        .where(eq(monitoredSites.id, monitoredSiteId));
    }
  } catch (error) {
    console.error('❌ [DRELVIX SCAN] Failed:', error);
    const message = error instanceof Error ? error.message : 'Failed to scan website.';
    await updateAuditRecord(auditId, {
      status: 'FAILED',
      errorMessage: message,
    });
    if (monitoredSiteId) {
      await db
        .update(monitoredSites)
        .set({ lastStatus: 'ALERT', lastScannedAt: new Date() })
        .where(eq(monitoredSites.id, monitoredSiteId));
    }
  }
}
