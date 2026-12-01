import { inngest } from './client';
import { db, updateAuditRecord } from '@/db';
import { audits, monitoredSites } from '@/db/schema';
import { runXrayScan, type ScanMode } from '@/lib/xray-engine';
import { analyzeTelemetryWithAI } from '@/lib/ai-analyzer';
import { eq } from 'drizzle-orm';

// 1. آن ڈیمانڈ اور ملٹی پیج اسکین ورکر ($29 SINGLE / $499 SMART_5 / $799+ FULL_SITE)
export const runAuditJob = inngest.createFunction(
  {
    id: 'run-drelvix-audit',
    retries: 1,
    concurrency: { limit: 3 }, // ایک وقت میں زیادہ سے زیادہ 3 براؤزر چلیں گے تاکہ سرور کبھی کریش نہ ہو
    triggers: [{ event: 'audit/started' }],
  },
  async ({ event, step }) => {
    const {
      auditId,
      targetUrl,
      scanMode = 'SINGLE',
      monitoredSiteId,
    } = event.data as {
      auditId: string;
      targetUrl: string;
      scanMode?: ScanMode;
      monitoredSiteId?: string;
    };

    try {
      await step.run('mark-processing', async () => {
        await updateAuditRecord(auditId, { status: 'PROCESSING' });
      });

      const telemetry = await step.run('run-playwright-xray', async () => {
        return await runXrayScan(targetUrl, scanMode);
      });

      const report = await step.run('run-ai-synthesis', async () => {
        return await analyzeTelemetryWithAI(telemetry);
      });

      await step.run('save-completed-audit', async () => {
        await updateAuditRecord(auditId, {
          status: 'COMPLETED',
          overallScore: report.overallScore,
          performanceScore: report.performanceScore,
          securityScore: report.securityScore,
          seoScore: report.seoScore,
          screenshotUrl: telemetry.screenshotBase64,
          issues: report.issues,
        });

        // اگر یہ کسی پیڈ کلائنٹ کی مانیٹرڈ سائٹ ہے تو اس کا ڈیش بورڈ ریکارڈ بھی اپ ڈیٹ کریں
        if (monitoredSiteId) {
          const hasCritical = report.issues.some(
            (i) => i.severity === 'CRITICAL',
          );
          await db
            .update(monitoredSites)
            .set({
              lastAuditId: auditId,
              lastScore: report.overallScore,
              lastStatus:
                hasCritical || report.overallScore < 75 ? 'ALERT' : 'READY',
              lastScannedAt: new Date(),
            })
            .where(eq(monitoredSites.id, monitoredSiteId));
        }
      });

      return { auditId, status: 'COMPLETED', scanMode };
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to scan website.';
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
      throw error;
    }
  },
);

// 2. 24/7 خودکار گھڑی (Cron Scheduler) — ہر گھنٹے پیڈ کلائنٹس کا شیڈول چیک کر کے خودکار اسکین چلاتی ہے
export const scheduledGuardCron = inngest.createFunction(
  {
    id: 'drelvix-247-guard-cron',
    triggers: [{ cron: '0 * * * *' }], // ہر گھنٹے کے آغاز پر خودکار چلے گا
  },
  async ({ step }) => {
    const dueSites = await step.run('find-due-monitored-sites', async () => {
      const activeSites = await db
        .select()
        .from(monitoredSites)
        .where(eq(monitoredSites.isActive, true));
      const now = Date.now();

      return activeSites.filter((site) => {
        if (site.intervalHours <= 0) return false; // 0 کا مطلب صرف دستی (Manual) اسکین ہے
        if (!site.lastScannedAt) return true; // اگر ابھی تک ایک بار بھی اسکین نہیں ہوئی تو فوراً چلائیں
        const elapsedMs = now - new Date(site.lastScannedAt).getTime();
        return elapsedMs >= site.intervalHours * 60 * 60 * 1000;
      });
    });

    for (const site of dueSites) {
      await step.run(`trigger-site-${site.id}`, async () => {
        const [newAudit] = await db
          .insert(audits)
          .values({
            targetUrl: site.targetUrl,
            status: 'PENDING',
            isUnlocked: true, // پیڈ کلائنٹ کی رپورٹ ہمیشہ مکمل ان لاک ہوگی
            leadEmail: site.clientEmail,
          })
          .returning();

        await db
          .update(monitoredSites)
          .set({ lastStatus: 'SCANNING' })
          .where(eq(monitoredSites.id, site.id));

        await inngest.send({
          name: 'audit/started',
          data: {
            auditId: newAudit.id,
            targetUrl: site.targetUrl,
            scanMode: (site.scanMode as ScanMode) || 'FULL_SITE',
            monitoredSiteId: site.id,
          },
        });
      });
    }

    return { checkedSites: dueSites.length };
  },
);
