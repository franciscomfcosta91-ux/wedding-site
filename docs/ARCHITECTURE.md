# Architecture

```
GitHub (main) ──push──► Vercel build
                          npm run build
                            ├─ prebuild: scripts/prepare-content.ts  (validate content/, write .generated/*-redirects.json)
                            └─ next build: every page statically generated
                                 /                     language selector (x-default)
                                 /[lang]               home
                                 /[lang]/[section]     categories, tools hub, shop, static/legal pages, search
                                 /[lang]/[section]/[slug]  articles, tools, products, authors, category pages 2+
                                 /sitemap.xml, /sitemaps/*.xml, /robots.txt, /ads.txt, /llms.txt, /search-index.json
Visitor ──► Vercel CDN (static HTML/JS/images) ──► optional Google AdSense / CMP / GA4 (consent-aware)
                                                └► external: Amazon, Booking.com, Gumroad (links only)
```

No database, no authentication, no server code at runtime (Vercel image optimisation only).

## Key directories

| Path | Purpose |
| --- | --- |
| `content/` | Articles, products, authors, affiliates, redirects (see `content/README.md`) |
| `public/images/` | Editorial images (licence recorded in front matter) |
| `src/config/site.ts` | Brand, providers, checkout hosts |
| `src/config/settings.ts` | Ads, consent, analytics, verification, crawlers, legal identity |
| `src/i18n/` | Languages, localized route map, UI dictionaries |
| `src/lib/content/` | Schemas, Markdown converter, repository, data access, redirect rules |
| `src/lib/tools/` | Pure, tested calculators |
| `src/views/`, `src/components/` | Page bodies and UI (tools and search are client islands) |
| `scripts/` | `prepare-content.ts` (prebuild), `check.mjs` (quality gate), `export-backlog.ts` |
| `tests/` | Playwright E2E/accessibility; `tests/fixtures/content` = test-only content |

## Publication flow

1. Write/edit Markdown in `content/` (with Claude's help if wanted), commit to a branch, open a pull request.
2. CI runs `npm run check -- --e2e`; Vercel builds a protected preview.
3. Merge to `main` → production deployment. Invalid content stops the build, so the live site is never broken.
