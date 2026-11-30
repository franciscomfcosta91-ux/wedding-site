# Project status

_Last updated: 2026-12-01. Keep this file current at the end of every working session._

## Scope (after the 2026-12-01 scope correction)

A **public, static, bilingual editorial website**. No login of any kind, no database, no admin dashboard, no backend services. Content lives in Markdown/YAML files in the repository; a commit to `main` triggers a Vercel deployment. Monetisation: AdSense, affiliate links (Amazon, Booking.com) and external Gumroad checkout links.

Removed in the correction: Supabase (DB, Auth, Storage), admin panel, MFA, editor, media library, revenue/finance, SEO and backlog dashboards, scheduled-publish cron, proxy, rate limiting. Their useful logic was kept as build-time checks (content validation, redirect rules, SEO link checks).

## Completed functionality

| Area | Status |
| --- | --- |
| Foundation | Next.js 16 (App Router), TypeScript strict, Tailwind 4, design tokens with contrast tests, self-hosted fonts |
| Rendering | Every page statically generated at build time; unknown URLs are real 404s (`dynamicParams = false`); no server code at runtime |
| Content | `content/articles/<key>/{pt,en}.md`, `content/products/<key>/{pt,en}.md`, `authors.yml`, `affiliates.yml`, `redirects.yml`; Markdown + directives converted to an allowlisted document (raw HTML dropped); build fails on invalid content |
| i18n | `/pt` (pt-PT) and `/en`, localized slugs, reciprocal hreflang only for published equivalents, x-default, root language selector |
| Public site | Home, 7 categories (pagination), articles (TOC, sources, FAQ, disclosures, related content/tools/products), tools hub, shop, product pages, authors, 13 static/legal pages, client-side search, 404 |
| Tools (Phase 1) | Budget, cost per guest, drinks, gift, checklist (local storage), day timeline — tested logic, CSV/print/reset, data never leaves the browser |
| Monetisation | AdSense (auto + manual placements, per page type/tool/article/path), Consent Mode v2 defaults + Google CMP hook, privacy-settings link, ads.txt; affiliate library; Gumroad products (publishable only with a checkout URL); all configured in files |
| SEO / AEO / GEO | Per-type sitemaps + index, robots.txt with separate search vs training crawler rules, optional llms.txt, structured data (Article, BreadcrumbList, FAQPage, WebSite, WebApplication, Person, Product/Offer only with real price), canonical, Open Graph, redirects from `redirectFrom` and `redirects.yml` |
| Quality gate | `npm run check` (env, secrets, typecheck, lint, unit, content validation, npm audit, build, bundle secrets, broken internal links, E2E + axe accessibility on fixture content) in GitHub Actions |

## Pending (priority order)

1. **Initial article drafts** (~30 topics × PT/EN) from `docs/BACKLOG.md`, with the owner's real experience; added as `status: draft`.
2. **Phase 2 tools**: guest list, seating planner, cake, buffet, colour palette, vows, hashtag, invitation wording, countdown; budget calculator custom categories and allocated-vs-actual.
3. **Analytics events** (consent-aware, no personal data): tool start/complete/export, affiliate and product outbound clicks, language change.
4. **Pinterest/social**: vertical image variants, pin title/description in front matter, copy-link sharing.
5. Brand name/logo final values; legal page texts reviewed (owner).
6. Inline Markdown images through `next/image` with dimensions (currently `<img loading="lazy">`).

## Architecture decisions

- File-based content instead of a CMS/database: zero runtime cost, Git history = revisions, simple backups.
- Content validated by `scripts/prepare-content.ts` (npm `prebuild`) and by unit tests; published items must be error-free, drafts only warn.
- Static generation without Cache Components: simplest model, real 404 status codes, no runtime rendering.
- Search: static JSON index + client-side matching (no search server).
- Settings (ads, consent, analytics, verification, crawlers, legal identity) in `src/config/settings.ts`, validated by a schema; public values only.
- Drafts preview: `CONTENT_PREVIEW=1` locally (never in production) shows drafts with noindex and a banner.

## Test status (2026-12-01, this environment)

- Unit (Vitest): 86 passed.
- E2E + accessibility (Playwright desktop + Pixel 7, axe WCAG 2.2 AA serious/critical) on fixture content: 80 passed.
- `npm run check -- --e2e`: no critical/high findings; 63 generated pages link-checked.
- Not executed: real Vercel deployment, real AdSense/GA/CMP scripts, Google Rich Results Test, field Core Web Vitals.

## Known limitations

- Official AdSense/Consent Mode and AI-crawler documentation could not be fetched from this environment (network policy): verify ads.txt line, AdSense tag, consent defaults and crawler names before launch.
- Scheduled publication = a future `date`; the article appears at the next deployment after that date (redeploy, or add a Vercel Deploy Hook on a schedule if needed).
- `script-src 'unsafe-inline'` in the CSP is needed for statically generated Next.js pages.
- Auto Ads must also be switched on in the AdSense account.
- Gift ranges and budget templates are editorial starting points that the owner must review.

## Required owner actions

See `docs/DEPLOYMENT.md` step 0.

## Next implementation steps

1. Connect the repository to Vercel and deploy a preview.
2. Write the first articles with the owner (drafts → review → publish).
3. Phase 2 tools, then analytics events.
