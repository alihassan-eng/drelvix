import { chromium, type BrowserContext, type Page } from 'playwright-core';

export type ScanMode = 'SINGLE' | 'SMART_5' | 'FULL_SITE';

export interface ViewportAuditResult {
  label: string;
  width: number;
  height: number;
  hasHorizontalOverflow: boolean;
  scrollWidth: number;
  crampedTapTargets: number;
  tinyTextNodes: number;
  hasAboveFoldCta: boolean;
  ctaTypeChecked: 'HOME_ACTION' | 'DIRECT_PURCHASE';
  screenshotBase64: string;
}

export interface SubPageAuditResult {
  url: string;
  title: string;
  httpStatus: number;
  hasHorizontalOverflow: boolean;
  brokenFormsCount: number;
  consoleErrorsCount: number;
  issueSummary: string | null;
}

export interface XrayTelemetry {
  scanMode: ScanMode;
  targetUrl: string;
  finalUrl: string;
  httpStatus: number;
  detectedStack: string[];
  timing: { ttfbMs: number; domContentLoadedMs: number; loadEventMs: number; totalRequests: number };
  securityHeaders: {
    strictTransportSecurity: boolean;
    contentSecurityPolicy: boolean;
    metaContentSecurityPolicy: boolean;
    xFrameOptions: boolean;
    xContentTypeOptions: boolean;
    permissionsPolicy: boolean;
    wildcardCors: boolean;
    weakCspDirectives: string[];
  };
  siteHealth: {
    hasRobotsTxt: boolean;
    hasSitemapXml: boolean;
    exposedSecretsCount: number;
    exposedSecretHints: string[];
    brokenSampleLinks: Array<{ href: string; status: number }>;
    brokenFormsCount: number;
    checkoutFlowIssue: string | null;
    missingSriScriptsCount: number;
    formsWithoutCsrfCount: number;
    bareSocialLinks: string[];
    hasPersonalSupportEmail: boolean;
  };
  runtimeErrors: {
    pageErrors: string[];
    consoleErrors: string[];
    failedNetworkRequests: Array<{ url: string; status: number; isFirstParty: boolean }>;
  };
  domAndSeo: {
    title: string;
    hasMetaDescription: boolean;
    metaDescriptionLength: number;
    h1Count: number;
    hasOgImage: boolean;
    hasFavicon: boolean;
    totalImages: number;
    brokenImagesCount: number;
    imagesMissingAlt: number;
    missingAltImageUrls: string[];
    largeImages: Array<{ src: string; sizeKb: number }>;
    hasHorizontalOverflow: boolean;
    scrollWidth: number;
    viewportWidth: number;
  };
  viewports: ViewportAuditResult[];
  pagesAudited: SubPageAuditResult[];
  screenshotBase64: string;
}

function rankBusinessPages(urls: string[], originUrl: string): string[] {
  const highIntentRegex = /(checkout|cart|pricing|plans|shop|store|product|buy|book|order|signup|login|contact|service)/i;
  const unique = Array.from(
    new Set(
      urls
        .map((u) => u.split('#')[0].replace(/\/$/, ''))
        .filter((u) => u.startsWith(originUrl) && u !== originUrl && !/\.(pdf|jpg|png|svg|zip|xml)$/i.test(u))
    )
  );

  return unique.sort((a, b) => {
    const aScore = highIntentRegex.test(a) ? 10 : 1;
    const bScore = highIntentRegex.test(b) ? 10 : 1;
    return bScore - aScore;
  });
}
export async function runXrayScan(rawUrl: string, mode: ScanMode = 'SINGLE', fastPreviewOnly = false): Promise<XrayTelemetry> {
  const scanStartTime = Date.now();
  const targetUrl = rawUrl.startsWith('http') ? rawUrl : `https://${rawUrl}`;
  const parsedUrl = new URL(targetUrl);
  const originUrl = parsedUrl.origin;
  const targetHost = parsedUrl.hostname.replace(/^www\./, '');

  const cleanEnv = { ...process.env };
  delete cleanEnv.LD_PRELOAD;
  delete cleanEnv.LD_LIBRARY_PATH;
  delete cleanEnv.NODE_OPTIONS;

  const rawBrowserless = process.env.BROWSERLESS_URL?.trim();
  const browserlessEndpoint = rawBrowserless
    ? rawBrowserless.startsWith('ws')
      ? rawBrowserless
      : `wss://production-sfo.browserless.io?token=${rawBrowserless}`
    : undefined;

  const browser = browserlessEndpoint
    ? await chromium.connectOverCDP(browserlessEndpoint)
    : await chromium.launch({ headless: true, env: cleanEnv, args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--disable-gpu'] });

  let context: BrowserContext | null = null;
  let page: Page | null = null;

  try {
    context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
      userAgent:
        'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
    });

    page = await context.newPage();
    const rawEvaluate = page.evaluate.bind(page);
    (page as unknown as { evaluate: typeof rawEvaluate }).evaluate = (async (...args: Parameters<typeof rawEvaluate>) => {
      try {
        return await rawEvaluate(...args);
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : String(err);
        if (msg.includes("Execution context was destroyed") || msg.includes("navigation")) {
          await page!.waitForLoadState("domcontentloaded", { timeout: 4500 }).catch(() => {});
          await page!.waitForTimeout(700);
          return await rawEvaluate(...args);
        }
        throw err;
      }
    }) as typeof rawEvaluate;
    const pageErrors: string[] = [];
    const consoleErrors: string[] = [];
    const failedNetworkRequests: Array<{ url: string; status: number; isFirstParty: boolean }> = [];
    const largeImages: Array<{ src: string; sizeKb: number }> = [];
    let totalRequests = 0;

    page.on('pageerror', (err) => pageErrors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('request', () => {
      totalRequests++;
    });
    page.on('response', async (response) => {
      try {
        const status = response.status();
        if (status >= 400 && failedNetworkRequests.length < 15) {
          let isFirstParty = false;
          try {
            const reqHost = new URL(response.url()).hostname.replace(/^www\./, '');
            isFirstParty = reqHost === targetHost || reqHost.endsWith(`.${targetHost}`);
          } catch {}
          failedNetworkRequests.push({ url: response.url().slice(0, 120), status, isFirstParty });
        }
        if (response.request().resourceType() === 'image') {
          const contentLength = Number(response.headers()['content-length'] || 0);
          if (contentLength > 500 * 1024) {
            largeImages.push({ src: response.url().slice(0, 120), sizeKb: Math.round(contentLength / 1024) });
          }
        }
      } catch {}
    });

    // Apply Google Lighthouse / PageSpeed standard Mobile 4G throttling (1.6 Mbps down, 750 Kbps up, 150ms RTT) + 4x Mobile CPU slowdown
  try {
    const cdp = await context.newCDPSession(page);
    await cdp.send("Network.enable");
    await cdp.send("Network.emulateNetworkConditions", {
      offline: false,
      latency: 150,
      downloadThroughput: (1.6 * 1024 * 1024) / 8,
      uploadThroughput: (0.75 * 1024 * 1024) / 8,
      connectionType: "cellular4g",
    });
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  } catch (e) {
    console.warn("CDP 4G throttling skipped:", e);
  }

  const navStart = Date.now();
  await page!.route("**/*", (route) => {
      const type = route.request().resourceType();
      if (type === "media" || type === "websocket") return route.abort();
      return route.continue();
    });
    const navLoadTimeout = fastPreviewOnly ? 6500 : 14000;
    const navCommitTimeout = fastPreviewOnly ? 2500 : 8000;
    const mainResponse = await page!.goto(targetUrl, { waitUntil: "load", timeout: navLoadTimeout }).catch(async () => {
      const res = await page!.goto(targetUrl, { waitUntil: "commit", timeout: navCommitTimeout }).catch(() => null);
      await page!.waitForLoadState("domcontentloaded", { timeout: 4500 }).catch(() => {});
      await page!.waitForTimeout(fastPreviewOnly ? 500 : 1200);
      return res;
    });
    
  const measuredMobileLoadMs = Math.max(0, Date.now() - navStart);
    await page.waitForTimeout(600);
    const headers = mainResponse ? mainResponse.headers() : {};

    const rawTiming = await page!.evaluate(() => {
    const entries = performance.getEntriesByType("navigation");
    const nav = entries.length > 0 ? (entries[0] as PerformanceNavigationTiming) : undefined;
    if (!nav) return { ttfbMs: 0, domContentLoadedMs: 0, loadEventMs: 0 };
    return {
      ttfbMs: Math.max(0, Math.round(nav.responseStart - nav.requestStart)),
      domContentLoadedMs: Math.max(0, Math.round(nav.domContentLoadedEventEnd - nav.startTime)),
      loadEventMs: Math.max(0, Math.round(nav.loadEventEnd - nav.startTime)),
    };
  });
  const timing = {
    ttfbMs: rawTiming.ttfbMs,
    domContentLoadedMs: rawTiming.domContentLoadedMs,
    loadEventMs: Math.max(measuredMobileLoadMs, rawTiming.loadEventMs),
  };

    const domData = await page.evaluate(() => {
      const html = document.documentElement.innerHTML;
      const stack: string[] = [];
      if (document.getElementById('__NEXT_DATA__') || html.includes('/_next/')) stack.push('Next.js');
      if (html.includes('wp-content') || html.includes('wp-includes')) stack.push('WordPress');
      if (html.includes('shopify')) stack.push('Shopify');
      if (html.includes('webflow')) stack.push('Webflow');
      if (stack.length === 0) stack.push('Custom HTML / React');

      const metaCsp = Boolean(document.querySelector('meta[http-equiv="Content-Security-Policy"]'));
      const secretPatterns = [
        { label: 'Stripe Secret Key (sk_live)', regex: /sk_live_[0-9a-zA-Z]{16,}/ },
        { label: 'OpenAI API Key (sk-)', regex: /sk-[a-zA-Z0-9]{20,}/ },
        { label: 'AWS Access Key (AKIA)', regex: /AKIA[0-9A-Z]{16}/ },
      ];
      const exposedSecretHints = secretPatterns.filter((sp) => sp.regex.test(html)).map((sp) => sp.label);

      const title = document.title || '';
      const metaDesc = document.querySelector('meta[name="description"]')?.getAttribute('content') || '';
      const h1Count = document.querySelectorAll('h1').length;
      const ogImage = document.querySelector('meta[property="og:image"]')?.getAttribute('content');
      const favicon = document.querySelector('link[rel*="icon"]')?.getAttribute('href');

      const imgs = Array.from(document.querySelectorAll('img'));
      const brokenImagesCount = imgs.filter(
        (img) => img.complete && img.naturalWidth === 0 && Boolean(img.getAttribute('src'))
      ).length;
      const missingAltImgs = imgs.filter((img) => !img.hasAttribute('alt') || img.alt.trim() === '');
      const missingAltImageUrls = missingAltImgs
        .map((img) => img.getAttribute('src') || img.currentSrc || '')
        .filter(Boolean)
        .slice(0, 5)
        .map((src) => src.slice(0, 120));

      const forms = Array.from(document.querySelectorAll('form'));
      const brokenFormsCount = forms.filter(
        (f) => f.querySelectorAll('input, textarea, select').length === 0 || !f.querySelector('button, input[type="submit"]')
      ).length;

      const allInternalLinks = Array.from(document.querySelectorAll('a[href]'))
        .map((a) => (a as HTMLAnchorElement).href)
        .filter((href) => href.startsWith(window.location.origin) && !href.includes('#'));

      const missingSriScriptsCount = Array.from(document.querySelectorAll('script[src]')).filter((sc) => {
        const src = sc.getAttribute('src') || '';
        return /^https?:\/\//i.test(src) && !src.startsWith(window.location.origin) && !sc.hasAttribute('integrity');
      }).length;

      const formsWithoutCsrfCount = forms.filter((f) => {
        const inputs = Array.from(f.querySelectorAll('input'));
        if (inputs.length === 0) return false;
        const hasCsrf = inputs.some((inp) =>
          /csrf|xsrf|_token|authenticity_token|nonce/i.test(`${inp.name} ${inp.id}`)
        );
        return !hasCsrf;
      }).length;

      const bareSocialLinks = Array.from(document.querySelectorAll('a[href]'))
        .map((a) => (a as HTMLAnchorElement).href)
        .filter((href) => {
          try {
            const u = new URL(href);
            const isSocial = /(linkedin|twitter|x|facebook|instagram|github)\.com$/i.test(u.hostname.replace(/^www\./, ''));
            return isSocial && (u.pathname === '/' || u.pathname === '');
          } catch {
            return false;
          }
        })
        .slice(0, 5);

      const hasPersonalSupportEmail = Array.from(document.querySelectorAll('a[href^="mailto:"]')).some((a) =>
        /@(gmail|yahoo|hotmail|outlook)\.com/i.test(a.getAttribute('href') || '')
      );

      const isProductOrPricingPage = /\/(product|products|shop|store|pricing|plans|book|checkout|cart|service)/i.test(
        window.location.pathname
      );
      let checkoutFlowIssue: string | null = null;
      const purchaseButtons = Array.from(document.querySelectorAll('button, a')).filter((el) =>
        /(add to cart|buy now|checkout|order now)/i.test((el.textContent || '').trim())
      );
      if (isProductOrPricingPage && purchaseButtons.length === 0) {
        checkoutFlowIssue = 'Product/Pricing page lacks a clear Add to Cart, Buy, or Checkout button.';
      } else if (purchaseButtons.length > 0) {
        const disabledBtn = purchaseButtons.find(
          (b) => (b as HTMLButtonElement).disabled || b.getAttribute('aria-disabled') === 'true'
        );
        if (disabledBtn) {
          checkoutFlowIssue = `Primary purchase button ("${(disabledBtn.textContent || '').trim()}") is disabled on mobile.`;
        }
      }

      return {
        missingSriScriptsCount,
        formsWithoutCsrfCount,
        bareSocialLinks,
        hasPersonalSupportEmail,
        detectedStack: stack,
        metaCsp,
        exposedSecretHints,
        title,
        hasMetaDescription: metaDesc.trim().length > 0,
        metaDescriptionLength: metaDesc.trim().length,
        h1Count,
        hasOgImage: Boolean(ogImage && ogImage.trim().length > 0),
        hasFavicon: Boolean(favicon && favicon.trim().length > 0),
        totalImages: imgs.length,
        brokenImagesCount,
        imagesMissingAlt: missingAltImgs.length,
        missingAltImageUrls,
        brokenFormsCount,
        allInternalLinks: Array.from(new Set(allInternalLinks)),
        checkoutFlowIssue,
      };
    });

    const checkHead = async (url: string) => {
      try {
        const res = await fetch(url, { method: 'GET', signal: AbortSignal.timeout(3500) });
        return res.status;
      } catch {
        return 0;
      }
    };

    const sampleLinks = domData.allInternalLinks.slice(0, 4);
    const [robotsStatus, sitemapStatus, ...linkStatuses] = await Promise.all([
      checkHead(`${originUrl}/robots.txt`),
      checkHead(`${originUrl}/sitemap.xml`),
      ...sampleLinks.map((href) => checkHead(href)),
    ]);

    const brokenSampleLinks = sampleLinks
      .map((href, i) => ({ href, status: linkStatuses[i] ?? 200 }))
      .filter((item) => item.status === 404 || item.status >= 500);
    const viewportConfigs = [
      { label: 'iPhone Pro Max (430×932)', width: 430, height: 932 },
      { label: 'iPhone 14 / 15 (390×844)', width: 390, height: 844 },
      { label: 'Compact Android (360×800)', width: 360, height: 800 },
    ];

    const viewports: ViewportAuditResult[] = [];
    for (const vp of viewportConfigs) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.waitForTimeout(80);
      const vpMetrics = await page.evaluate(() => {
        const scrollWidth = document.documentElement.scrollWidth;
        const viewportWidth = window.innerWidth;
        const viewportHeight = window.innerHeight;
        const interactive = Array.from(document.querySelectorAll('a, button, input[type="submit"]')).filter((el) => {
          const rect = el.getBoundingClientRect();
          return rect.width > 0 && rect.height > 0 && rect.top < viewportHeight * 1.5;
        });
        let crampedTapTargets = 0;
        for (let i = 0; i < Math.min(interactive.length, 30); i++) {
          const r1 = interactive[i].getBoundingClientRect();
          if (r1.height < 32 && r1.width < 40) crampedTapTargets++;
        }
        const textNodes = Array.from(document.querySelectorAll('p, span, a, button, li')).slice(0, 60);
        let tinyTextNodes = 0;
        for (const node of textNodes) {
          const fontSize = parseFloat(window.getComputedStyle(node).fontSize || '14');
          if (fontSize < 11.5 && (node.textContent || '').trim().length > 3) tinyTextNodes++;
        }
        const isProductOrPricingPage = /\/(product|products|shop|store|pricing|plans|book|checkout|cart|service)/i.test(
          window.location.pathname
        );
        const aboveFoldActions = interactive.filter((el) => {
          const rect = el.getBoundingClientRect();
          if (rect.top < 0 || rect.top > viewportHeight) return false;
          const txt = (el.textContent || '').trim();
          if (isProductOrPricingPage) return /(add to cart|buy|checkout|book|order|subscribe)/i.test(txt);
          return /(shop now|order|book|sign up|get started|start|try|buy|explore|view|demo|contact|audit)/i.test(txt);
        });
        return {
          hasHorizontalOverflow: scrollWidth > viewportWidth + 2,
          scrollWidth,
          crampedTapTargets,
          tinyTextNodes,
          hasAboveFoldCta: aboveFoldActions.length > 0,
          ctaTypeChecked: isProductOrPricingPage ? ('DIRECT_PURCHASE' as const) : ('HOME_ACTION' as const),
        };
      });

      await page.waitForTimeout(200);
      await page.evaluate((h) => {
        document.querySelectorAll('*').forEach((el) => {
          const st = window.getComputedStyle(el);
          if (st.minHeight && st.minHeight.includes('px') && parseFloat(st.minHeight) > h) {
            (el as HTMLElement).style.minHeight = h + 'px';
          }
        });
      }, vp.height);

      let shotBase64 = '';
      if (fastPreviewOnly) {
        if (viewports.length === 0) {
          try {
            if (Date.now() - scanStartTime < 10000) await page.waitForTimeout(1400);
            const shot = await page.screenshot({
              type: 'jpeg',
              quality: 60,
              fullPage: false,
              animations: 'disabled',
              timeout: 3000,
            });
            shotBase64 = `data:image/jpeg;base64,${shot.toString('base64')}`;
          } catch {
            shotBase64 = '';
          }
        }
      } else {
        try {
          if (viewports.length === 0) {
            await page.waitForTimeout(1800);
          }
          await page.evaluate(async () => {
            document.querySelectorAll('svg').forEach((svg) => {
              try { (svg as SVGSVGElement).pauseAnimations?.(); } catch {}
            });
            document.querySelectorAll('img').forEach((img) => {
              img.setAttribute('loading', 'eager');
              const lazySrc =
                img.getAttribute('data-src') ||
                img.getAttribute('data-lazy-src') ||
                img.getAttribute('data-original');
              if (lazySrc && (!img.getAttribute('src') || img.getAttribute('src')!.startsWith('data:'))) {
                img.setAttribute('src', lazySrc);
              }
            });
            const getMaxH = () => Math.max(
              document.documentElement.scrollHeight,
              document.body?.scrollHeight || 0,
              document.querySelector('main')?.scrollHeight || 0
            );
            const h1 = Math.min(getMaxH(), 7500);
            for (let y = 0; y <= h1; y += 850) {
              window.scrollTo(0, y);
              await new Promise((r) => setTimeout(r, 110));
            }
            window.scrollTo(0, 0);
            await Promise.all(
              Array.from(document.querySelectorAll('img')).slice(0, 45).map((img) =>
                img.complete
                  ? Promise.resolve()
                  : new Promise((r) => {
                      img.onload = r;
                      img.onerror = r;
                      setTimeout(r, 1000);
                    })
              )
            );
          });

          const shot = await page.screenshot({
            type: 'jpeg',
            quality: 50,
            fullPage: true,
            animations: 'disabled',
            timeout: 9000,
          });
          shotBase64 = `data:image/jpeg;base64,${shot.toString('base64')}`;
        } catch {
          try {
            const fallbackShot = await page.screenshot({
              type: 'jpeg',
              quality: 58,
              fullPage: false,
              animations: 'disabled',
              timeout: 2500,
            });
            shotBase64 = `data:image/jpeg;base64,${fallbackShot.toString('base64')}`;
          } catch {
            shotBase64 = '';
          }
        }
      }

      viewports.push({
        label: vp.label,
        width: vp.width,
        height: vp.height,
        ...vpMetrics,
        screenshotBase64: shotBase64,
      });
    }

    const primaryHttpStatus = mainResponse ? mainResponse.status() : 0;
    const primaryVp = viewports[1] ?? viewports[0];

    const pagesAudited: SubPageAuditResult[] = [
      {
        url: page.url(),
        title: domData.title || 'Primary Landing Page',
        httpStatus: primaryHttpStatus,
        hasHorizontalOverflow: primaryVp.hasHorizontalOverflow,
        brokenFormsCount: domData.brokenFormsCount,
        consoleErrorsCount: consoleErrors.length + pageErrors.length,
        issueSummary: domData.checkoutFlowIssue,
      },
    ];

    if (mode !== 'SINGLE') {
      const rankedLinks = rankBusinessPages(domData.allInternalLinks, originUrl);
      const maxSecondaryPages = mode === 'SMART_5' ? 4 : 10;
      const targetSubPages = rankedLinks.slice(0, maxSecondaryPages);

      await page.setViewportSize({ width: 390, height: 844 });

      for (const subUrl of targetSubPages) {
        if (Date.now() - scanStartTime > 22000) break;
        let subConsoleErrors = 0;
        const onSubErr = () => {
          subConsoleErrors++;
        };
        page.on('pageerror', onSubErr);

        try {
          const subRes = await page.goto(subUrl, { waitUntil: 'domcontentloaded', timeout: 6000 });
          await page.waitForTimeout(200);

          const subAudit = await page.evaluate(() => {
            const overflow = document.documentElement.scrollWidth > window.innerWidth + 2;
            const forms = Array.from(document.querySelectorAll('form'));
            const brokenForms = forms.filter(
              (f) =>
                f.querySelectorAll('input, textarea, select').length === 0 || !f.querySelector('button, input[type="submit"]')
            ).length;
            return {
              title: document.title || window.location.pathname,
              overflow,
              brokenForms,
            };
          });

          const subStatus = subRes ? subRes.status() : 0;
          pagesAudited.push({
            url: subUrl,
            title: subAudit.title,
            httpStatus: subStatus,
            hasHorizontalOverflow: subAudit.overflow,
            brokenFormsCount: subAudit.brokenForms,
            consoleErrorsCount: subConsoleErrors,
            issueSummary:
              subStatus >= 400
                ? `HTTP ${subStatus} error on critical page`
                : subAudit.overflow
                  ? 'Mobile horizontal overflow detected'
                  : subAudit.brokenForms > 0
                    ? `${subAudit.brokenForms} broken form(s) detected`
                    : null,
          });
        } catch {
          pagesAudited.push({
            url: subUrl,
            title: subUrl,
            httpStatus: 0,
            hasHorizontalOverflow: false,
            brokenFormsCount: 0,
            consoleErrorsCount: 1,
            issueSummary: 'Page timed out or crashed during mobile load.',
          });
        } finally {
          page.off('pageerror', onSubErr);
        }
      }
    }

    return {
      scanMode: mode,
      targetUrl,
      finalUrl: page.url(),
      httpStatus: primaryHttpStatus,
      detectedStack: domData.detectedStack,
      timing: { ...timing, totalRequests },
      securityHeaders: {
        strictTransportSecurity: Boolean(headers['strict-transport-security']),
        contentSecurityPolicy: Boolean(headers['content-security-policy']),
        metaContentSecurityPolicy: domData.metaCsp,
        xFrameOptions: Boolean(headers['x-frame-options']),
        xContentTypeOptions: Boolean(headers['x-content-type-options']),
        permissionsPolicy: Boolean(headers['permissions-policy']),
        wildcardCors: headers['access-control-allow-origin'] === '*',
        weakCspDirectives: (() => {
          const csp = (headers['content-security-policy'] || '').toLowerCase();
          if (!csp) return [];
          const flags: string[] = [];
          if (csp.includes("'unsafe-eval'")) flags.push("script-src 'unsafe-eval'");
          if (/connect-src[^;]*\shttps:(?!\/\/)/.test(csp)) flags.push('open connect-src https:');
          if (/default-src[^;]*\*/.test(csp)) flags.push('wildcard default-src *');
          return flags;
        })(),
      },
      siteHealth: {
        hasRobotsTxt: robotsStatus === 200,
        hasSitemapXml: sitemapStatus === 200,
        exposedSecretsCount: domData.exposedSecretHints.length,
        exposedSecretHints: domData.exposedSecretHints,
        brokenSampleLinks,
        brokenFormsCount: domData.brokenFormsCount,
        checkoutFlowIssue: domData.checkoutFlowIssue,
        missingSriScriptsCount: domData.missingSriScriptsCount,
        formsWithoutCsrfCount: domData.formsWithoutCsrfCount,
        bareSocialLinks: domData.bareSocialLinks,
        hasPersonalSupportEmail: domData.hasPersonalSupportEmail,
      },
      runtimeErrors: {
        pageErrors: pageErrors.slice(0, 10),
        consoleErrors: consoleErrors.slice(0, 10),
        failedNetworkRequests,
      },
      domAndSeo: {
        title: domData.title,
        hasMetaDescription: domData.hasMetaDescription,
        metaDescriptionLength: domData.metaDescriptionLength,
        h1Count: domData.h1Count,
        hasOgImage: domData.hasOgImage,
        hasFavicon: domData.hasFavicon,
        totalImages: domData.totalImages,
        brokenImagesCount: domData.brokenImagesCount,
        imagesMissingAlt: domData.imagesMissingAlt,
        missingAltImageUrls: domData.missingAltImageUrls,
        largeImages,
        hasHorizontalOverflow: primaryVp.hasHorizontalOverflow,
        scrollWidth: primaryVp.scrollWidth,
        viewportWidth: primaryVp.width,
      },
      viewports,
      pagesAudited,
      screenshotBase64: JSON.stringify({ primary: viewports[0]?.screenshotBase64 || primaryVp.screenshotBase64, viewports, scanMode: mode, pagesAudited, enriched: !fastPreviewOnly }),
    };
  } finally {
    if (page) {
      try {
        await page.close();
      } catch {}
    }
    if (context) {
      try {
        await context.close();
      } catch {}
    }
    try {
      await browser.close();
    } catch {}
  }
}
