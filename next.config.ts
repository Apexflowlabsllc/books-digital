import type { NextConfig } from 'next';

const config: NextConfig = {
  reactStrictMode: true,
  outputFileTracingIncludes: { '/api/christmas/download': ['./assets/christmas/*.pdf'] },
  images: {
    /* 2026-05-18 INCIDENT: Next/Image optimization on Vercel double-bills
     * when fetching from remote sources. Set unoptimized=true to bypass
     * the optimization service entirely. Images render as plain <img>
     * equivalents at their source resolution. */
    unoptimized: true,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'www.apexflowlabs.com',
        pathname: '/api/shop/image/**',
      },
      {
        protocol: 'https',
        hostname: 'apexflowlabs.com',
        pathname: '/api/shop/image/**',
      },
    ],
  },
  // Memberships were withdrawn from every Apex site (2026-09-25). Temporary redirect: a membership may come back in another form.
  async redirects() {
    return [{ source: '/membership', destination: '/', permanent: false }];
  },
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          // `https:` already permits every HTTPS origin. The named hosts are the
          // deferred growth kit (af-growth.js → GA4 + Clarity) and the beacons it opens.
          { key: 'Content-Security-Policy', value: "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' blob: https://www.apexflowlabs.com https://www.googletagmanager.com https://*.googletagmanager.com https://www.google-analytics.com https://*.google-analytics.com https://*.clarity.ms https://c.bing.com https:; style-src 'self' 'unsafe-inline' https:; img-src 'self' data: blob: https://*.google-analytics.com https://*.googletagmanager.com https://*.clarity.ms https://c.bing.com https://stats.g.doubleclick.net https:; font-src 'self' data: https:; connect-src 'self' data: blob: https://www.apexflowlabs.com https://*.google-analytics.com https://*.analytics.google.com https://analytics.google.com https://*.googletagmanager.com https://*.clarity.ms https://c.bing.com https://stats.g.doubleclick.net https: wss:; media-src 'self' data: blob: https:; frame-src 'self' https:; worker-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'self' https:; frame-ancestors 'self' https://www.apexflowlabs.com https://apexflowlabs.com; upgrade-insecure-requests" },
        ],
      },
    ];
  },
  experimental: {
    inlineCss: true,
    optimizePackageImports: ['lucide-react', 'framer-motion'],
  },
};

export default config;
