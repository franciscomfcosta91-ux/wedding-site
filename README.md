# Wedding editorial & tools platform

Bilingual (pt-PT / en) wedding magazine with free planning tools. Next.js 16 (App Router, Cache Components), TypeScript strict, Tailwind CSS 4, Supabase (PostgreSQL, Auth, Storage).

> The brand is a **temporary development brand** (`src/config/site.ts`). Rebrand there only.

## Documentation

- `docs/STATUS.md` — project status, pending work, decisions (kept current)
- `docs/ARCHITECTURE.md` — architecture overview
- `docs/DEPLOYMENT.md` — step-by-step production setup
- `docs/SECURITY.md` — security controls, findings, residual risks
- `docs/BACKUP.md` — backups, recovery, portability
- `docs/GUIA-ADMINISTRADOR.md` — guia do administrador (PT)

## Getting started

```bash
npm ci
cp .env.example .env.local   # fill in Supabase values (optional for local UI work)
npm run dev
```

Without Supabase configured the site renders with honest empty states (no fake content).

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` / `build` / `start` | Next.js |
| `npm run lint` / `typecheck` | ESLint / TypeScript |
| `npm test` | Vitest unit tests (tool maths, routing, SEO, contrast, rich text) |
| `npm run test:e2e` | Playwright (desktop + mobile) incl. axe accessibility. Set `PW_CHROMIUM_PATH` to use a preinstalled Chromium. |
| `npm run check` | Full security & quality gate with severity report (`-- --e2e` adds browser tests; set `DATABASE_URL` for RLS tests) |
| `DATABASE_URL=... scripts/verify-db.sh` | Applies migrations to a throwaway Postgres and checks RLS |

## Architecture

- `src/config/site.ts` – all brand, publisher, affiliate and integration settings.
- `src/i18n/` – languages, localized slugs (`routes.ts`) and UI dictionaries.
- `src/app/(root)` – language-neutral entry `/` (hreflang x-default, no auto-redirect).
- `src/app/[lang]/[section]/[slug]` – one route tree dispatched by localized slug (categories, articles, tools, shop, authors, static pages).
- `src/proxy.ts` – real 404s and 308 redirects (old slugs, manual redirects) decided before streaming.
- `src/lib/tools/` – pure, tested calculation logic; `src/components/tools/` – client UIs (data stays in the browser).
- `src/lib/content/` – cached Supabase reads (`'use cache'`, tag `content`); rich text stored as JSON and rendered from an allowlist (no raw HTML).
- `supabase/migrations/` – schema + RLS (public reads only live content; only `admin_users` can write).

## Deployment

Vercel (Pro, commercial use) + Supabase in an EU region. Apply migrations with the Supabase CLI. Create the single administrator in Supabase Auth (public sign-ups disabled), then insert its user id into `admin_users`.

## Administrator setup (one-time, controlled)

1. Supabase → Authentication → Providers → Email: **disable "Allow new users to sign up"**. Enable TOTP MFA.
2. Authentication → Users → *Add user* (email + strong password).
3. SQL editor: `insert into admin_users (user_id) values ('<user uuid>');`
4. Sign in at `/admin/login`. On first login you are asked to enrol an authenticator app (TOTP); every later login requires the code.

Security model: Proxy only refreshes the session; every admin page and server action calls `requireAdmin()` (validated user + `admin_users` + aal2). The database enforces the same rule: `is_admin()` requires an MFA (aal2) session, so a password alone cannot read drafts or write anything.

Scheduled publishing: Vercel Cron calls `/api/cron/publish` every 15 minutes (`vercel.json`), authenticated with `CRON_SECRET`, using `SUPABASE_SERVICE_ROLE_KEY` server-side only.

## Status

Done: foundation, i18n routing/SEO, design system, public pages, Phase 1 tools, DB schema, admin CMS (MFA login, dashboard, articles with TipTap editor/autosave/revisions/scheduling/translations, media library, affiliate library, digital products, scheduled publishing).
Pending: AI assistant, AdSense/consent, Phase 2 tools. Legal pages are drafts requiring owner review.
