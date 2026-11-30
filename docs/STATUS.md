# Project status

_Last updated: 2026-11-30. Keep this file current at the end of every working session._

## Current phase

Phases 1–4 implemented; Phase 5 (SEO/AI discoverability) largely implemented; Phase 6 (AI assistant, analytics events) and parts of Phase 3 (Phase 2 tools) and Phase 7 (integration tests against a real Supabase) pending. **Not yet deployed** — no Supabase project, Vercel project or domain has been connected from this environment.

## Completed functionality

| Area | Status |
| --- | --- |
| Foundation | Next.js 16 (App Router, Cache Components), TypeScript strict, Tailwind 4, design tokens with contrast tests, self-hosted fonts |
| i18n | `/pt` (pt-PT) and `/en`, localized slugs, root language selector (no auto-redirect), reciprocal hreflang only for published equivalents, x-default |
| Public site | Homepage, 7 categories (pagination, featured, related tools), articles (TOC, sources with dates, FAQ, disclosures, related content), tools hub, shop, product pages, author pages, 13 static/legal pages incl. corrections policy, search, 404 |
| Routing integrity | Proxy decides real 404s and 308 redirects before streaming (old slugs, wrong category, manual redirects) |
| Phase 1 tools | Budget, cost per guest, drinks, gift, checklist (local, versioned storage), day timeline (overlap detection) — logic unit-tested, CSV/print |
| CMS | MFA-only admin; dashboard (real counts); articles (TipTap editor, autosave, optimistic concurrency, revisions/restore, preview, publish/unpublish/schedule/archive, duplicate, translations, publish both); media library; affiliate library; digital products; redirects; SEO health; backlog; finance; export; settings; AdSense readiness |
| Monetisation | Admin-configurable AdSense (global/auto/manual placements/page types/tools/articles/excluded paths), consent mode v2 defaults, Google CMP integration point, privacy-settings link, ads.txt, GA4 optional, verification metas |
| Products | Full storefront model (category, price+currency, preview images, features, files, benefits, compatibility, instructions, FAQ, languages, order, related articles/tools/products), Product/Offer JSON-LD only with real price, cannot publish without checkout URL; 6 bilingual draft products (`supabase/seed/products.sql`) |
| SEO | Per-type sitemaps + index with accurate lastmod, robots.txt with separate search vs training crawler rules, llms.txt (optional), structured data (Article, BreadcrumbList, FAQPage, WebSite, WebApplication, Person, Product/Offer) |
| Security | RLS on every table (tested), `is_admin()` requires aal2, CSP + security headers, rate-limited login, rich text rendered from an allowlist (no stored HTML), URL validation (affiliate, checkout, redirects, links), upload type/size checks |
| Quality gate | `npm run check` (env, secrets, typecheck, lint, unit, DB/RLS, npm audit, build, bundle secret scan, E2E + axe accessibility) and GitHub Actions |

## Pending functionality (in priority order)

1. **AI editorial assistant** (§11, §20): provider abstraction (OpenAI/Anthropic), cost/token/rate limits, usage log (`ai_requests` table exists), draft-only output, unverified labelling.
2. **Initial article drafts** (§18): ~30 topics × PT/EN as drafts. Backlog of 142 topic/language entries (75 topics) exists (`src/content/backlog.ts`). Drafts require the owner's real experience; generic filler is explicitly not wanted.
3. **Phase 2 tools** (§9, §33): guest list, seating planner, cake, buffet, colour palette, vows, hashtag, invitation wording, countdown. Budget calculator: custom categories and allocated-vs-actual comparison.
4. **Analytics events** (§23): tool start/complete/download, affiliate and product outbound clicks, language change — consent-aware, without personal data.
5. **Brand/logo and legal page text editable in admin** (§4, §24). Today: brand in `src/config/site.ts`; legal copy in `src/content/pages.ts`; legal identity already in admin settings.
6. **Pinterest/social** (§22): vertical image variants, pin title/description suggestions, copy-link sharing.
7. **Internal linking suggestions** in the editor (§15); category intros/subtopics editable in admin.
8. **Integration tests against a real Supabase** (§34): article CRUD, publication, cache invalidation, uploads.
9. Inline content images through `next/image`; private media bucket; upload/AI rate limits; audit-log viewer.

## Architecture decisions

- **Own lightweight i18n** instead of next-intl: the official `[lang]` + dictionaries pattern works natively with Cache Components; fewer dependencies.
- **Cache Components**: public data via `'use cache'` + tags (`content`, `settings`), invalidated by `updateTag` on admin writes and by the scheduled-publish cron.
- **Proxy for 404/redirects**: required because streamed responses fix the status at 200 (see `node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/loading.md`).
- **Rich text as JSON** with a render allowlist rather than sanitised HTML.
- **Settings in one public row** (`site_settings`): only public-by-nature values; secrets stay in env vars.
- **Admin UI in European Portuguese**; code, DB and technical docs in English.

## Database changes (migrations)

1. `20261128000000_initial_schema.sql` — content, media, affiliates, products, redirects, RLS, storage bucket.
2. `20261130000000_admin_mfa.sql` — aal2 requirement, revision pruning.
3. `20261201000000_monetization_reporting.sql` — settings, product storefront fields/relations, redirect chain prevention, revenue/costs, backlog, audit log, media deletion protection.

Seeds: `supabase/seed/products.sql` (draft products). Backlog import via admin button.

## Test status (last run 2026-11-30, this environment)

- Unit (Vitest): 84 passed.
- Database/RLS (`scripts/verify-db.sh` on PostgreSQL 16 with a Supabase stub): passed.
- E2E + accessibility (Playwright desktop + Pixel 7, axe WCAG 2.2 AA serious/critical): 68 passed (×2 repeat).
- `npm run check -- --e2e`: no critical/high findings after fixes.
- **Not executed:** tests against a real Supabase project, real login/MFA, uploads, real AdSense/GA scripts, Google Rich Results validation, Lighthouse/field Core Web Vitals.

## Security findings

See `docs/SECURITY.md` (severity-classified, with residual risks).

## Known limitations

- Official Google AdSense/Consent Mode and AI-crawler documentation could not be fetched from this environment (network policy). Implementation follows previously known formats: **verify ads.txt line, AdSense tag, consent-mode defaults and crawler user-agent names against current official docs before launch.**
- Paginated category pages beyond the last page return a noindex soft 404 (proxy does not know page counts).
- Auto Ads must also be switched on/off in the AdSense account; the site toggle only controls whether the script loads.
- Rate limiting is per server instance (in memory) on top of Supabase Auth limits.
- `script-src 'unsafe-inline'` is required for prerendered Next.js pages.
- Gift ranges and budget templates are editorial starting points that the owner must review.

## Required administrator actions

See the checklist in `docs/DEPLOYMENT.md` (step 0) — domain, brand, Supabase, Vercel, legal identity, affiliate IDs, real products, AdSense, GA4, Search Console, author biography and real professional experience, review of legal texts and tool assumptions.

## Next implementation steps

1. Connect a real Supabase + Vercel preview and run the manual admin flow (login, MFA, article, upload, publish).
2. AI editorial assistant (server-only, optional).
3. Initial article drafts together with the owner's knowledge.
4. Phase 2 tools, then analytics events.
