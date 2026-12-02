import type { NextConfig } from 'next';

const securityHeaders = [
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=63072000; includeSubDomains; preload',
  },
  {
    key: 'X-Frame-Options',
    value: 'SAMEORIGIN',
  },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), browsing-topics=()' },
          { key: 'Access-Control-Allow-Origin', value: 'https://vercel.app' },
  {
    key: 'X-Content-Type-Options',
    value: 'nosniff',
  },
  {
    key: 'Referrer-Policy',
    value: 'strict-origin-when-cross-origin',
  },
  {
    key: 'Content-Security-Policy',
    value:
      "default-src 'self'; script-src 'self' ${process.env.NODE_ENV !== 'production' ? "'unsafe-eval'" : ''} 'unsafe-inline' https://*.paddle.com https://paddle.com https://*.paddle.com https://profitwell.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https:; font-src 'self' data:; connect-src 'self' https://*.paddle.com https://profitwell.com https://*.vercel-insights.com ws: wss:; frame-src 'self' https://*.paddle.com https://paddle.com https://*.paddle.com https://profitwell.com https://*.paddle.com https://paddle.com https://*.paddle.com https://profitwell.com;",
  },
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  outputFileTracingIncludes: {
    '/api/inngest': ['./node_modules/playwright-core/**/*', './node_modules/.pnpm/playwright-core*/**/*'],
    '/api/audits': ['./node_modules/playwright-core/**/*', './node_modules/.pnpm/playwright-core*/**/*'],
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: securityHeaders,
      },
      {
        source: '/_next/static/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
    ];
  },
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
};

export default nextConfig;
