import type { NextConfig } from "next";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { legacyCategoryRedirects } from "./src/i18n/routes";

/**
 * Content Security Policy. Allows only this site and the Google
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
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' ${google.join(" ")}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: https://*.googlesyndication.com https://*.doubleclick.net https://*.google.com https://*.gstatic.com https://*.google-analytics.com`,
  "font-src 'self'",
  `connect-src 'self' ${google.join(" ")}`,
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
  // Evaluation environment (before launch): keep every URL, including images,
  // feeds and text files, out of search indexes. See siteConfig.indexable.
  ...(process.env.NEXT_PUBLIC_SITE_INDEXABLE?.trim() === "true"
    ? []
    : [{ key: "X-Robots-Tag", value: "noindex, nofollow" }]),
];

const nextConfig: NextConfig = {
  // Separate output folder for the E2E fixture build (see playwright.config.ts).
  distDir: process.env.NEXT_DIST_DIR || ".next",
  poweredByHeader: false,
  experimental: {
    // Needed because the app has two root layouts ("/" and "/[lang]").
    globalNotFound: true,
  },
  images: {
    // Local images in public/images, optimised and served in modern formats.
    formats: ["image/avif", "image/webp"],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  /** Permanent redirects from content/redirects.yml and articles' `redirectFrom`. */
  async redirects() {
    // Generated and validated by scripts/prepare-content.ts (npm prebuild).
    const file = join(process.cwd(), ".generated", `${process.env.NEXT_DIST_DIR || ".next"}-redirects.json`.replace(/^\./, ""));
    const list: Array<{ from: string; to: string }> = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : [];
    return [
      ...list.map((r) => ({ source: r.from, destination: r.to, permanent: true })),
      // Old category URLs (section pages and the articles inside them).
      ...legacyCategoryRedirects.flatMap((r) => [
        { source: r.from, destination: r.to, permanent: true },
        { source: `${r.from}/:slug`, destination: `${r.to}/:slug`, permanent: true },
      ]),
    ];
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
