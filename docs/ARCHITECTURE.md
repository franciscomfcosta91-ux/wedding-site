# Architecture

```
Browser ──► Vercel (Next.js 16, Cache Components)
              │  proxy.ts ── 404 / 308 decisions (routing snapshot from Supabase REST, 5-min cache)
              │           └─ /admin: session refresh (no authorization decision)
              ├─ Public pages  /[lang]/[section]/[slug]  (prerendered + 'use cache', tags: content, settings)
              ├─ Admin          /admin/**  (dynamic, requireAdmin() everywhere, server actions)
              ├─ Route handlers sitemap.xml, sitemaps/*.xml, ads.txt, llms.txt, robots.txt,
              │                 admin/export-download, api/cron/publish (CRON_SECRET)
              └─ Client islands tools (code-split, localStorage only), editor (TipTap), ads/consent
Supabase (EU) ── PostgreSQL + RLS (is_admin() = admin_users ∧ aal2) · Auth (admin only, TOTP) · Storage (media)
Google (optional, consent-aware) ── AdSense, Privacy & messaging CMP, GA4
Gumroad ── external checkout (links only)
```

## Key directories

| Path | Purpose |
| --- | --- |
| `src/config/` | Brand/site config, design tokens |
| `src/i18n/` | Languages, localized route map (`href()`, `resolveSection()`), dictionaries |
| `src/app/(root)` / `src/app/[lang]` / `src/app/admin` | Three root layouts: language selector, public site, admin |
| `src/views/` | Server-rendered page bodies |
| `src/components/` | Layout, article, tools (client), ads, admin, SEO |
| `src/lib/tools/` | Pure, tested calculators |
| `src/lib/content/` | Cached public data access, rich-text model |
| `src/lib/admin/` | Admin schemas and analyses (article rules, SEO health, redirects, export) |
| `src/lib/settings/` | Public settings schema (ads, consent, analytics, crawlers, legal) |
| `src/lib/routing/` | Proxy route decisions |
| `src/content/` | Static copy: tools, static pages, editorial backlog |
| `supabase/migrations`, `supabase/tests`, `supabase/seed` | Schema, RLS tests, seeds |
| `scripts/` | `check.mjs` quality gate, `verify-db.sh` |
| `tests/e2e/` | Playwright functional + accessibility tests |

## Data flow for a publication

1. Admin saves → server action validates (Zod) → Supabase write (RLS: admin + aal2) → revision snapshot → `updateTag("content")`.
2. Public pages and sitemaps depending on the `content` tag are regenerated on next request.
3. Proxy snapshot picks up the new slug immediately (unknown slug triggers a rate-limited refresh).
4. Scheduled items: Vercel Cron → `/api/cron/publish` marks due items published and revalidates.
