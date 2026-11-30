# Ivory Gazette

*Everything worth celebrating. · Tudo o que merece ser celebrado.*

International bilingual (pt-PT / en) digital magazine on weddings, bridal fashion, celebrity celebrations, design, travel and romance, with free planning tools — a **static, file-based** Next.js 16 site (TypeScript strict, Tailwind CSS 4). No database, no login. Content lives in `content/` as Markdown/YAML; a push to `main` deploys on Vercel.

> Brand configuration: `src/config/site.ts` (name, taglines, descriptors, logo assets, institutional author). Preferred production domain: ivorygazette.com (set `NEXT_PUBLIC_SITE_URL`; not hardcoded).

## Documentation

- `docs/STATUS.md` — project status, pending work, decisions (kept current)
- `docs/ARCHITECTURE.md` — architecture overview
- `docs/DEPLOYMENT.md` — step-by-step production setup
- `docs/SECURITY.md` — security controls, findings, residual risks
- `docs/BACKUP.md` — backups, recovery, portability
- `docs/GUIA-PUBLICACAO.md` — guia de publicação (PT)
- `docs/BACKLOG.md` — editorial backlog (250 topics, PT + EN titles)
- `docs/EDITORIAL-WORKFLOW.md` — how to research, draft and publish with Claude
- `docs/EDITORIAL-STYLE-GUIDE.md` — house voice and writing standards (PT-PT / international English)
- `docs/PHOTOGRAPHY-ART-DIRECTION.md` — photography, art direction and image rights standards
- `docs/EDITORIAL-CALENDAR.md` — rolling four-week plan
- `docs/MEDIA-POLICY.md` — image rights and AI imagery rules
- `docs/SOCIAL-DISTRIBUTION.md` — Pinterest/social templates and brand assets
- `content/README.md` — content format reference

## Getting started

```bash
npm ci
npm run dev                      # http://localhost:3000
CONTENT_PREVIEW=1 npm run dev    # also shows drafts (noindex)
```

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` / `build` / `start` | Next.js |
| `npm run lint` / `typecheck` | ESLint / TypeScript |
| `npm test` | Vitest unit tests (tool maths, routing, SEO, contrast, rich text) |
| `npm run test:e2e` | Playwright (desktop + mobile) incl. axe accessibility. Set `PW_CHROMIUM_PATH` to use a preinstalled Chromium. |
| `npm run content:check` | Validate all content files |
| `npm run check` | Full security & quality gate with severity report (`-- --e2e` adds browser tests) |

See `docs/ARCHITECTURE.md` and `docs/STATUS.md`.
