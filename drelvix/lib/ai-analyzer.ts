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
const FALLBACK_MODELS = ['gemini-2.5-flash'] as const;

export async function analyzeTelemetryWithAI(telemetry: XrayTelemetry): Promise<AiAuditReport> {
  const cleanTelemetry = {
    scanMode: telemetry.scanMode,
    targetUrl: telemetry.targetUrl,
    finalUrl: telemetry.finalUrl,
    httpStatus: telemetry.httpStatus,
    detectedStack: telemetry.detectedStack,
    timing: telemetry.timing,
    securityHeaders: telemetry.securityHeaders,
    siteHealth: telemetry.siteHealth,
    runtimeErrors: telemetry.runtimeErrors,
    domAndSeo: telemetry.domAndSeo,
    pagesAudited: telemetry.pagesAudited,
    viewports: telemetry.viewports?.map((vp) => ({
      label: vp.label,
      width: vp.width,
      height: vp.height,
      hasHorizontalOverflow: vp.hasHorizontalOverflow,
      scrollWidth: vp.scrollWidth,
      crampedTapTargets: vp.crampedTapTargets,
      tinyTextNodes: vp.tinyTextNodes,
      hasAboveFoldCta: vp.hasAboveFoldCta,
      ctaTypeChecked: vp.ctaTypeChecked,
    })),
  };

  const prompt = `You are a Principal Frontend, Backend API & Web Security Architect at Drelvix performing an enterprise-grade audit.
Analyze the following mobile telemetry collected across 3 mobile viewports (360px, 390px, 430px) and audited funnel pages:

${JSON.stringify(cleanTelemetry, null, 2)}

Rules:
1. Prioritize CRITICAL REVENUE, BACKEND API & CONVERSION KILLERS FIRST (exposed API secrets, HTTP 5xx backend failures, horizontal overflow across 360px/390px/430px, missing above-the-fold CTA, broken checkout/forms, inner page failures in pagesAudited, runtime JS crashes, slow mobile load > 2.5s) before security headers.
2. Context-Aware CTA Rule: If ctaTypeChecked is "HOME_ACTION", check general action buttons (Shop Now, Order, Book, Sign Up, Get Started). If "DIRECT_PURCHASE", check Add to Cart, Buy, or Checkout buttons.
3. Deduct real points from each category based on EVERY issue found in that category:
   - Each CRITICAL issue deducts 20-26 points from its category (PERFORMANCE -> performanceScore, SECURITY -> securityScore, SEO or UI_UX -> seoScore).
   - Each WARNING issue deducts 9-14 points from its category.
   - Never leave a category at 98-99 if it has CRITICAL or multiple WARNING issues!
   - Calculate overallScore strictly as Math.round(performanceScore * 0.4 + securityScore * 0.35 + seoScore * 0.25).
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
      if (Array.isArray(output.issues) && output.issues.length > 0) {
        (output.issues[0] as any).loadTimeMs = telemetry.timing?.loadEventMs ?? null;
      }
      return output;
    } catch (err) {
      console.error(`❌ ${modelId} failed:`, err);
    }
  }
  return buildFallbackReport(telemetry);
}
function buildFallbackReport(t: XrayTelemetry): AiAuditReport {
  const issues: AiAuditReport['issues'] = [];
  const stackLabel = Array.isArray(t.detectedStack)
    ? t.detectedStack.join(', ') || 'Static HTML'
    : t.detectedStack || 'Static HTML';
  const isNextJs = /next\.?js/i.test(stackLabel);

  // 1. Critical Security: Exposed Live API Keys in Frontend Bundle
  if ((t.siteHealth?.exposedSecretsCount ?? 0) > 0) {
    const firstSecret = t.siteHealth.exposedSecretHints.at(0) ?? 'Private API Secret';
    issues.push({
      id: 'sec-exposed-secrets',
      category: 'SECURITY',
      severity: 'CRITICAL',
      title: `Exposed Secret Key in Public Code (${firstSecret})`,
      businessImpact: `A private key (${firstSecret}) is visible in your public HTML/JS bundle, allowing attackers to hijack billing or cloud accounts.`,
      technicalFix: `/* Move ${firstSecret} strictly to server-side .env variables and rotate the compromised key immediately */`,
    });
  }

  // 2. Backend & API Server Failures (HTTP 500/502/503/4xx)
  const failedApis = (t.runtimeErrors?.failedNetworkRequests ?? []).filter((r) => r.isFirstParty && r.status >= 400);
  if (failedApis.length > 0) {
    const firstApi = failedApis.at(0)!;
    issues.push({
      id: 'backend-api-failure',
      category: 'PERFORMANCE',
      severity: 'CRITICAL',
      title: `Backend API / Endpoint Failing (HTTP ${firstApi.status})`,
      businessImpact: `First-party endpoint "${firstApi.url}" returned HTTP ${firstApi.status}, breaking dynamic data, login, or checkout submission.`,
      technicalFix: `/* Inspect server logs for ${firstApi.url} and add proper database/API error handling */`,
    });
  }

  // 3. Mobile Horizontal Screen Clipping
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

  // 4. Checkout & Purchase Flow Friction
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

  // 5. Inner Revenue Funnel Pages Failing (SMART_5 / FULL_SITE)
  const failingSubPages = (t.pagesAudited ?? []).slice(1).filter((p) => Boolean(p.issueSummary));
  if (failingSubPages.length > 0) {
    const firstBad = failingSubPages.at(0)!;
    issues.push({
      id: 'ui-multipage-funnel',
      category: 'UI_UX',
      severity: 'CRITICAL',
      title: `${failingSubPages.length} Inner Funnel Page(s) Failing on Mobile`,
      businessImpact: `Critical inner page "${firstBad.url}" reported: ${firstBad.issueSummary}. Buyers drop off before completing conversion.`,
      technicalFix: `/* Audit & patch mobile layout/routing on ${firstBad.url} */`,
    });
  }

  // 6. Missing Above-the-Fold Action / Purchase Button
  const missingCtaVps = (t.viewports ?? []).filter((v) => !v.hasAboveFoldCta);
  if (missingCtaVps.length > 0) {
    const isDirect = missingCtaVps.at(0)?.ctaTypeChecked === 'DIRECT_PURCHASE';
    issues.push({
      id: 'ui-missing-cta',
      category: 'UI_UX',
      severity: 'CRITICAL',
      title: isDirect
        ? 'No Direct Purchase Button (Buy / Add to Cart) Above the Fold'
        : 'No Primary Action Button (Get Started / Book / Shop) Above the Fold',
      businessImpact: isDirect
        ? 'Mobile visitors on your product/pricing screen do not see a Buy, Add to Cart, or Checkout button without scrolling.'
        : 'Mobile visitors land on your homepage without seeing a clear primary action button on their initial screen.',
      technicalFix: `<a href="#pricing" class="block w-full text-center py-3 font-semibold rounded-lg">${isDirect ? 'Buy Now / Checkout' : 'Get Started Now'}</a>`,
    });
  }
  // 7. Broken Internal Routes (404 / 500)
  if ((t.siteHealth?.brokenSampleLinks?.length ?? 0) > 0) {
    const bad = t.siteHealth.brokenSampleLinks.at(0)!;
    issues.push({
      id: 'ui-broken-links',
      category: 'UI_UX',
      severity: 'CRITICAL',
      title: `${t.siteHealth.brokenSampleLinks.length} Broken Internal Link(s) Returning ${bad.status}`,
      businessImpact: `Clicking "${bad.href}" leads mobile users to a dead ${bad.status} error page, killing trust and wasting paid traffic.`,
      technicalFix: `<!-- Fix broken route or redirect ${bad.href} to an active page -->`,
    });
  }

  // 8. Broken Images or Non-Functional Lead Forms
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

  // 9. Browser JavaScript Runtime Crashes
  if (t.runtimeErrors.pageErrors.length > 0 || t.runtimeErrors.consoleErrors.length > 0) {
    const sampleErr = t.runtimeErrors.pageErrors.at(0) || t.runtimeErrors.consoleErrors.at(0) || 'Uncaught runtime exception';
    issues.push({
      id: 'runtime-js-errors',
      category: 'PERFORMANCE',
      severity: 'CRITICAL',
      title: `${t.runtimeErrors.pageErrors.length + t.runtimeErrors.consoleErrors.length} Browser JavaScript Runtime Error(s)`,
      businessImpact: `Unhandled JavaScript errors (${sampleErr.slice(0, 80)}) can freeze mobile menus, popups, and payment buttons.`,
      technicalFix: `try { /* Initialize interactive widget safely */ } catch (err) { console.warn('Safe fallback:', err); }`,
    });
  }

  // 10. Slow Mobile Load Speed & Heavy Uncompressed Images
  if (t.timing.loadEventMs > 2500  || (t.domAndSeo.largeImages?.length ?? 0) > 0) {
    const heavyImg = t.domAndSeo.largeImages?.at(0);
    issues.push({
      id: 'perf-load',
      category: 'PERFORMANCE',
      severity: 'CRITICAL',
      title: heavyImg
        ? `Slow Mobile Load & Oversized Image (${heavyImg.sizeKb} KB)`
        : `Slow Mobile Load (${(t.timing.loadEventMs / 1000).toFixed(1)}s across ${t.timing.totalRequests} requests)`,
      businessImpact: 'Over 53% of mobile visitors abandon pages taking longer than 2.5 seconds to load, burning your ad spend.',
      technicalFix: isNextJs
        ? `import Image from 'next/image';\n/* Convert oversized assets to WebP/AVIF and defer third-party scripts */`
        : `<img src="/optimized.webp" loading="lazy" alt="Optimized visual" />`,
    });
  }

  // 11. Security Headers Hardening
  const missingCsp = !t.securityHeaders.contentSecurityPolicy;
  const missingXFrame = !t.securityHeaders.xFrameOptions;
  const missingPerm = !t.securityHeaders.permissionsPolicy;
  if (missingCsp || missingXFrame || missingPerm || t.securityHeaders.wildcardCors) {
    const missingList = [
      missingCsp ? 'Content-Security-Policy' : null,
      missingXFrame ? 'X-Frame-Options' : null,
      missingPerm ? 'Permissions-Policy' : null,
      t.securityHeaders.wildcardCors ? 'Strict CORS' : null,
    ]
      .filter(Boolean)
      .join(', ');
    issues.push({
      id: 'sec-headers',
      category: 'SECURITY',
      severity: 'WARNING',
      title: `Missing Security Hardening: ${missingList} [${stackLabel}]`,
      businessImpact: `Missing ${missingList} leaves checkout pages vulnerable to script injection and clickjacking.`,
      technicalFix: isNextJs
        ? `{ key: 'Content-Security-Policy', value: "default-src 'self' https:; frame-ancestors 'self';" },\n{ key: 'X-Frame-Options', value: 'SAMEORIGIN' }`
        : `Content-Security-Policy: default-src 'self' https:; frame-ancestors 'self';\nX-Frame-Options: SAMEORIGIN`,
    });
  }

  // 12. Search & Social Indexing Metadata
  if (!t.domAndSeo.hasMetaDescription || !t.domAndSeo.hasOgImage || !t.siteHealth?.hasRobotsTxt || !t.siteHealth?.hasSitemapXml) {
    const missingSeo = [
      !t.domAndSeo.hasMetaDescription ? 'meta description' : null,
      !t.domAndSeo.hasOgImage ? 'og:image' : null,
      !t.siteHealth?.hasRobotsTxt ? 'robots.txt' : null,
      !t.siteHealth?.hasSitemapXml ? 'sitemap.xml' : null,
    ]
      .filter(Boolean)
      .join(', ');
    issues.push({
      id: 'seo-meta',
      category: 'SEO',
      severity: 'WARNING',
      title: `Missing Search & Social Indexing Assets: ${missingSeo}`,
      businessImpact: `Missing ${missingSeo} lowers Google Search visibility and causes blank link preview cards.`,
      technicalFix: `<meta name="description" content="Clear summary under 155 characters." />\n<meta property="og:image" content="${t.finalUrl.replace(/\/$/, '')}/og-preview.png" />`,
    });
  }

  // 13. Weak CSP Directives (unsafe-eval / open connect-src)
  const weakCsp = t.securityHeaders.weakCspDirectives || [];
  if (weakCsp.length > 0) {
    issues.push({
      id: 'weak-csp-directives',
      category: 'SECURITY',
      severity: 'CRITICAL',
      title: `Permissive CSP Directives Detected: ${weakCsp.join(', ')}`,
      businessImpact: 'Overly broad Content-Security-Policy rules allow injected third-party scripts to exfiltrate customer checkout data.',
      technicalFix: isNextJs
        ? `// Restrict connect-src & remove unsafe-eval in next.config.ts:\nContent-Security-Policy: default-src 'self'; script-src 'self' https://trusted-cdn.com; connect-src 'self' https://yourdomain.com;`
        : `Content-Security-Policy: default-src 'self'; script-src 'self'; connect-src 'self' https://yourdomain.com;`,
    });
  }

  // 14. Missing Subresource Integrity (SRI) on External Scripts
  if ((t.siteHealth?.missingSriScriptsCount || 0) > 0) {
    issues.push({
      id: 'missing-sri',
      category: 'SECURITY',
      severity: 'WARNING',
      title: `Zero Subresource Integrity (SRI) on ${t.siteHealth.missingSriScriptsCount} External Script(s)`,
      businessImpact: 'External CDN scripts lack cryptographic integrity hashes, exposing your storefront to supply-chain script tampering.',
      technicalFix: `<script src="https://example.com" integrity="sha384-REPLACE_WITH_SHA384_HASH" crossorigin="anonymous"></script>`,
    });
  }

  // 15. Forms Missing Explicit CSRF Token Input
  if ((t.siteHealth?.formsWithoutCsrfCount || 0) > 0) {
    issues.push({
      id: 'missing-csrf-token',
      category: 'SECURITY',
      severity: 'WARNING',
      title: `Missing CSRF Token Input on ${t.siteHealth.formsWithoutCsrfCount} Form(s)`,
      businessImpact: 'Forms without anti-CSRF tokens or strict SameSite/Origin validation can be triggered silently from malicious third-party sites.',
      technicalFix: `<form method="POST">\n  <input type="hidden" name="csrf_token" value="{{ serverGeneratedCsrfToken }}" />\n  <!-- form fields -->\n</form>`,
    });
  }

  // 16. Brand Trust: Bare Social Links & Personal Support Email
  const bareSocials = t.siteHealth?.bareSocialLinks || [];
  if (bareSocials.length > 0 || t.siteHealth?.hasPersonalSupportEmail) {
    const trustIssues = [
      bareSocials.length > 0 ? `${bareSocials.length} bare social link(s) resolving to platform homepage` : null,
      t.siteHealth?.hasPersonalSupportEmail ? 'personal free webmail used for business support' : null,
    ]
      .filter(Boolean)
      .join(' & ');
    issues.push({
      id: 'brand-trust-links',
      category: 'SEO',
      severity: 'WARNING',
      title: `Brand Trust Gap: ${trustIssues}`,
      businessImpact: 'Broken social profile links and generic free email addresses lower buyer trust during high-ticket checkout.',
      technicalFix: `<a href="https://www.linkedin.com/in/alihassan-eng/">LinkedIn</a>\n<a href="mailto:support@yourdomain.com">support@yourdomain.com</a>`,
    });
  }

  let perfPenalty = 0;
  let secPenalty = 0;
  let seoPenalty = 0;
  for (const iss of issues) {
    const pts = iss.severity === "CRITICAL" ? 22 : 11;
    if (iss.category === "PERFORMANCE") perfPenalty += pts;
    else if (iss.category === "SECURITY") secPenalty += pts;
    else seoPenalty += pts;
  }

  const securityScore = t.finalUrl.startsWith("https://")
    ? Math.max(35, Math.min(100, 100 - secPenalty))
    : 30;
  const performanceScore = Math.max(
    35,
    Math.min(100, 100 - perfPenalty - (t.timing.loadEventMs > 2500 ? 8 : Math.round(t.timing.loadEventMs / 400)))
  );
  const seoScore = Math.max(
    40,
    Math.min(100, 100 - seoPenalty)
  );
  const overallScore = Math.round(securityScore * 0.35 + performanceScore * 0.4 + seoScore * 0.25);

  return { overallScore, performanceScore, securityScore, seoScore, issues };
}
