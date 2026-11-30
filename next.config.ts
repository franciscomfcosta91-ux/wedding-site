import type { NextConfig } from "next";

const supabaseHost = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname
  : undefined;

/**
 * Content Security Policy. Allows only this site, Supabase and the Google
 * advertising/analytics/consent hosts that are loaded when configured.
 * 'unsafe-inline' for scripts is required by statically prerendered Next.js
 * pages (no per-request nonce); this is a documented residual risk mitigated
 * by never rendering stored HTML (see docs/SECURITY.md).
 */
const google = [
  "https://pagead2.googlesyndication.com",
  "https://*.googlesyndication.com",
  "https://*.doubleclick.net",
  "https://*.google.com",
  "https://fundingchoicesmessages.google.com",
  "https://www.googletagmanager.com",
  "https://*.google-analytics.com",
  "https://*.googletagservices.com",
  "https://*.adtrafficquality.google",
];
const supabase = supabaseHost ? [`https://${supabaseHost}`, `wss://${supabaseHost}`] : [];
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' ${google.join(" ")}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: ${supabase.filter((h) => h.startsWith("https")).join(" ")} https://*.googlesyndication.com https://*.doubleclick.net https://*.google.com https://*.gstatic.com https://*.google-analytics.com`,
  "font-src 'self'",
  `connect-src 'self' ${supabase.join(" ")} ${google.join(" ")}`,
  `frame-src https://*.doubleclick.net https://*.googlesyndication.com https://*.google.com https://fundingchoicesmessages.google.com`,
  "frame-ancestors 'self'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
  "upgrade-insecure-requests",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), interest-cohort=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  experimental: {
    // Needed because the app has two root layouts ("/" and "/[lang]").
    globalNotFound: true,
  },
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: supabaseHost
      ? [{ protocol: "https", hostname: supabaseHost, pathname: "/storage/v1/object/public/**" }]
      : [],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
