import { generateText, Output } from 'ai';
import { google } from '@ai-sdk/google';
import { z } from 'zod';
import type { XrayTelemetry } from './xray-engine';

const AuditReportSchema = z.object({
  overallScore: z.number().min(0).max(100),
  performanceScore: z.number().min(0).max(100),
  securityScore: z.number().min(0).max(100),
  seoScore: z.number().min(0).max(100),
  issues: z
    .array(
      z.object({
        id: z.string(),
        category: z.enum(['UI_UX', 'PERFORMANCE', 'SECURITY', 'SEO']),
        severity: z.enum(['CRITICAL', 'WARNING']),
        title: z.string(),
        businessImpact: z.string(),
        technicalFix: z.string(),
      })
    )
    .min(0)
    .max(12),
});

export type AiAuditReport = z.infer<typeof AuditReportSchema>;
const FALLBACK_MODELS = ['gemini-3.8-flash'] as const;

export async function analyzeTelemetryWithAI(telemetry: XrayTelemetry): Promise<AiAuditReport> {
  const { screenshotBase64: _ignored, ...rest } = telemetry;
  const cleanTelemetry = {
    ...rest,
    viewports: rest.viewports?.map(({ screenshotBase64: _vpShot, ...vpRest }) => vpRest),
  };

  const prompt = `You are a Principal Frontend, Conversion & Web Security Architect at Drelvix auditing a live business website.
Analyze the following mobile telemetry collected across 3 mobile viewports (360px, 390px, 430px) and generate an honest diagnostic report:

${JSON.stringify(cleanTelemetry, null, 2)}

Rules:
1. Prioritize VISIBLE REVENUE & CONVERSION KILLERS FIRST (UI_UX & PERFORMANCE issues like horizontal overflow across 360px/390px/430px, missing above-the-fold CTA, broken checkout/forms, broken 404 links, runtime JS crashes, broken images, slow mobile load > 2.5s) before security headers.
2. Context-Aware CTA Rule: If ctaTypeChecked is "HOME_ACTION", check general action buttons (Shop Now, Order, Book, Sign Up, Get Started). If "DIRECT_PURCHASE", check Add to Cart, Buy, or Checkout buttons.
3. If ANY visible UI breakage, broken checkout/form, JS error, slow mobile load > 2500ms, or missing security header exists, overallScore MUST be between 48 and 72.
4. Only report real issues found in the telemetry. Match "technicalFix" strictly to "detectedStack".`;

  for (const modelId of FALLBACK_MODELS) {
    try {
      const { output } = await generateText({
        model: google(modelId),
        maxRetries: 0,
        abortSignal: AbortSignal.timeout(22000),
        output: Output.object({ schema: AuditReportSchema }),
        prompt,
      });
      return output;
    } catch (err) {
      console.error(`❌ ${modelId} failed:`, err);
    }
  }
  return buildFallbackReport(telemetry);
}

function buildFallbackReport(t: XrayTelemetry): AiAuditReport {
  const issues: AiAuditReport['issues'] = [];
  const stackLabel = Array.isArray(t.detectedStack) ? t.detectedStack.join(', ') || 'Static HTML' : t.detectedStack || 'Static HTML';
  const isNextJs = /next\.?js/i.test(stackLabel);
  const isWordPress = /wordpress/i.test(stackLabel);

  const overflowingViewports = (t.viewports ?? []).filter((v) => v.hasHorizontalOverflow);
  if (overflowingViewports.length > 0 || t.domAndSeo.hasHorizontalOverflow) {
    const vpNames = overflowingViewports.map((v) => `${v.width}px`).join(', ') || `${t.domAndSeo.viewportWidth}px`;
    issues.push({
      id: 'ui-overflow',
      category: 'UI_UX',
      severity: 'CRITICAL',
      title: `Horizontal Screen Clipping on Mobile (${vpNames})`,
      businessImpact: `Page content overflows horizontally on ${vpNames} mobile screens, cutting off buttons and causing immediate ad-click bounces.`,
      technicalFix: `/* Detected Stack: ${stackLabel} */\nhtml, body { max-width: 100%; overflow-x: hidden; }\nimg, video, iframe, table { max-width: 100%; height: auto; }`,
    });
  }

  if (t.siteHealth?.checkoutFlowIssue) {
    issues.push({
      id: 'ui-checkout-flow',
      category: 'UI_UX',
      severity: 'CRITICAL',
      title: 'Checkout / Purchase Flow Friction Detected',
      businessImpact: `${t.siteHealth.checkoutFlowIssue} Visitors ready to pay cannot complete checkout smoothly on mobile.`,
      technicalFix: `<button type="button" class="w-full py-3.5 font-bold rounded-lg">Complete Order / Checkout →</button>`,
    });
  }

  const missingCtaVps = (t.viewports ?? []).filter((v) => !v.hasAboveFoldCta);
  if (missingCtaVps.length > 0) {
    const isDirect = missingCtaVps[0].ctaTypeChecked === 'DIRECT_PURCHASE';
    issues.push({
      id: 'ui-missing-cta',
      category: 'UI_UX',
      severity: 'CRITICAL',
      title: isDirect ? 'No Direct Purchase Button (Buy / Add to Cart) Above the Fold' : 'No Primary Action Button (Get Started / Book / Shop) Above the Fold',
      businessImpact: isDirect
        ? 'Mobile visitors on your product/pricing screen do not see a Buy, Add to Cart, or Checkout button without scrolling.'
        : 'Mobile visitors land on your homepage without seeing a clear primary action button on their initial screen.',
      technicalFix: `<a href="#pricing" class="block w-full text-center py-3 font-semibold rounded-lg">${isDirect ? 'Buy Now / Checkout' : 'Get Started Now'}</a>`,
    });
  }

  if ((t.siteHealth?.brokenSampleLinks?.length ?? 0) > 0) {
    const bad = t.siteHealth.brokenSampleLinks[0];
    issues.push({
      id: 'ui-broken-links',
      category: 'UI_UX',
      severity: 'CRITICAL',
      title: `${t.siteHealth.brokenSampleLinks.length} Broken Internal Link(s) Returning ${bad.status}`,
      businessImpact: `Clicking "${bad.href}" leads mobile users to a dead ${bad.status} error page, killing trust and wasting paid traffic.`,
      technicalFix: `<!-- Fix broken route or redirect ${bad.href} to an active page -->`,
    });
  }

  if ((t.siteHealth?.brokenFormsCount ?? 0) > 0 || t.domAndSeo.brokenImagesCount > 0) {
    issues.push({
      id: 'ui-broken-assets',
      category: 'UI_UX',
      severity: 'CRITICAL',
      title: `Broken Media or Non-Functional Form (${t.domAndSeo.brokenImagesCount} broken images, ${t.siteHealth?.brokenFormsCount ?? 0} broken forms)`,
      businessImpact: 'Broken images or forms without valid input/submit controls stop lead submissions and reduce buyer trust.',
      technicalFix: `<!-- Verify every image URL returns HTTP 200 and every <form> includes <input> + <button type="submit"> -->`,
    });
  }

  if (t.runtimeErrors.pageErrors.length > 0 || t.runtimeErrors.consoleErrors.length > 0) {
    const sampleErr = t.runtimeErrors.pageErrors[0] || t.runtimeErrors.consoleErrors[0] || 'Uncaught runtime exception';
    issues.push({
      id: 'runtime-js-errors',
      category: 'PERFORMANCE',
      severity: 'CRITICAL',
      title: `${t.runtimeErrors.pageErrors.length + t.runtimeErrors.consoleErrors.length} Browser JavaScript Runtime Error(s)`,
      businessImpact: `Unhandled JavaScript errors (${sampleErr.slice(0, 80)}) can freeze mobile menus, popups, and payment buttons.`,
      technicalFix: `try { /* Initialize interactive widget safely */ } catch (err) { console.warn('Safe fallback:', err); }`,
    });
  }

  if (t.timing.loadEventMs > 2500 || t.timing.totalRequests > 60) {
    issues.push({
      id: 'perf-load',
      category: 'PERFORMANCE',
      severity: 'CRITICAL',
      title: `Slow Mobile Load (${(t.timing.loadEventMs / 1000).toFixed(1)}s across ${t.timing.totalRequests} requests)`,
      businessImpact: 'Over 53% of mobile visitors abandon pages taking longer than 2.5 seconds to load, burning your ad spend.',
      technicalFix: isNextJs ? `import Script from 'next/script';\n<Script src="https://example.com" strategy="lazyOnload" />` : `<script src="/assets/analytics.js" defer></script>`,
    });
  }

  const missingCsp = !t.securityHeaders.contentSecurityPolicy;
  const missingXFrame = !t.securityHeaders.xFrameOptions;
  const missingPerm = !t.securityHeaders.permissionsPolicy;
  if (missingCsp || missingXFrame || missingPerm || t.securityHeaders.wildcardCors) {
    const missingList = [missingCsp ? 'Content-Security-Policy' : null, missingXFrame ? 'X-Frame-Options' : null, missingPerm ? 'Permissions-Policy' : null, t.securityHeaders.wildcardCors ? 'Strict CORS' : null].filter(Boolean).join(', ');
    issues.push({
      id: 'sec-headers',
      category: 'SECURITY',
      severity: 'WARNING',
      title: `Missing Security Hardening: ${missingList} [${stackLabel}]`,
      businessImpact: `Missing ${missingList} leaves checkout pages vulnerable to script injection and clickjacking.`,
      technicalFix: isNextJs ? `{ key: 'Content-Security-Policy', value: "default-src 'self' https:; frame-ancestors 'self';" },\n{ key: 'X-Frame-Options', value: 'SAMEORIGIN' }` : `Content-Security-Policy: default-src 'self' https:; frame-ancestors 'self';\nX-Frame-Options: SAMEORIGIN`,
    });
  }

  if (!t.domAndSeo.hasMetaDescription || !t.domAndSeo.hasOgImage || !t.siteHealth?.hasRobotsTxt || !t.siteHealth?.hasSitemapXml) {
    const missingSeo = [!t.domAndSeo.hasMetaDescription ? 'meta description' : null, !t.domAndSeo.hasOgImage ? 'og:image' : null, !t.siteHealth?.hasRobotsTxt ? 'robots.txt' : null, !t.siteHealth?.hasSitemapXml ? 'sitemap.xml' : null].filter(Boolean).join(', ');
    issues.push({
      id: 'seo-meta',
      category: 'SEO',
      severity: 'WARNING',
      title: `Missing Search & Social Indexing Assets: ${missingSeo}`,
      businessImpact: `Missing ${missingSeo} lowers Google Search visibility and causes blank link preview cards.`,
      technicalFix: `<meta name="description" content="Clear summary under 155 characters." />\n<meta property="og:image" content="${t.finalUrl.replace(/\/$/, '')}/og-preview.png" />`,
    });
  }

  const securityScore = t.finalUrl.startsWith('https://') ? Math.max(40, 100 - (missingCsp ? 16 : 0) - (missingXFrame ? 14 : 0) - (t.securityHeaders.strictTransportSecurity ? 0 : 10)) : 35;
  const performanceScore = Math.max(42, Math.min(100, 100 - (t.timing.loadEventMs > 2500 ? 22 : Math.round(t.timing.loadEventMs / 250)) - (t.timing.totalRequests > 65 ? 10 : 0)));
  const seoScore = Math.max(48, 100 - (t.domAndSeo.hasMetaDescription ? 0 : 8) - (t.domAndSeo.hasOgImage ? 0 : 8) - (overflowingViewports.length > 0 ? 15 : 0));
  let overallScore = Math.round(securityScore * 0.35 + performanceScore * 0.4 + seoScore * 0.25);
  if (issues.length > 0 && overallScore > 72) overallScore = Math.max(48, 72 - issues.length * 3);

  return { overallScore, performanceScore, securityScore, seoScore, issues };
}
