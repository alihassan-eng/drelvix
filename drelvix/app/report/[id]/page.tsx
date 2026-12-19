import { getAuditRecord } from '@/db';
import { ReportClientView } from '@/components/ReportClientView';

export default async function ReportPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const audit = await getAuditRecord(id);

  if (!audit) {
    return <ReportClientView initialData={null} />;
  }

  // Strip heavy base64 images on initial SSR pass so payload is <4KB and opens in <1s
  let lightScreenshotMeta: string | null = null;
  if (audit.screenshotUrl) {
    try {
      const parsed = JSON.parse(audit.screenshotUrl);
      lightScreenshotMeta = JSON.stringify({
        primary: '',
        viewports: Array.isArray(parsed.viewports)
          ? parsed.viewports.map((v: Record<string, unknown>) => ({ ...v, screenshotBase64: '' }))
          : [],
        scanMode: parsed.scanMode || 'SINGLE',
        pagesAudited: Array.isArray(parsed.pagesAudited) ? parsed.pagesAudited : [],
        enriched: parsed.enriched ?? true,
      });
    } catch {
      lightScreenshotMeta = null;
    }
  }

  const allIssues = Array.isArray(audit.issues) ? audit.issues : [];
  const visibleIssues = audit.isUnlocked
    ? allIssues
    : allIssues.map((iss: Record<string, unknown>) => ({
        id: String(iss.id ?? ''),
        category: (iss.category as 'PERFORMANCE' | 'SECURITY' | 'SEO' | 'UI_UX') ?? 'PERFORMANCE',
        severity: (iss.severity as 'CRITICAL' | 'WARNING') ?? 'WARNING',
        title: String(iss.title ?? ''),
        businessImpact: String(iss.businessImpact ?? ''),
      }));

  return (
    <ReportClientView
      initialData={{
        id: audit.id,
        targetUrl: audit.targetUrl,
        status: audit.status as 'PENDING' | 'SCANNING' | 'COMPLETED' | 'FAILED',
        errorMessage: audit.errorMessage,
        overallScore: audit.overallScore,
        performanceScore: audit.performanceScore,
        securityScore: audit.securityScore,
        seoScore: audit.seoScore,
        loadTimeMs: audit.loadTimeMs,
        screenshotUrl: lightScreenshotMeta,
        isUnlocked: Boolean(audit.isUnlocked),
        issues: visibleIssues,
        lockedIssuesCount: audit.isUnlocked ? 0 : allIssues.length,
      }}
    />
  );
}
