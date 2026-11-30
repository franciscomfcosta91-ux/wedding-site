# Wedding editorial & tools platform

Bilingual (pt-PT / en) wedding magazine with free planning tools — a **static, file-based** Next.js 16 site (TypeScript strict, Tailwind CSS 4). No database, no login. Content lives in `content/` as Markdown/YAML; a push to `main` deploys on Vercel.

> The brand is a **temporary development brand** (`src/config/site.ts`). Rebrand there only.

## Documentation

- `docs/STATUS.md` — project status, pending work, decisions (kept current)
- `docs/ARCHITECTURE.md` — architecture overview
- `docs/DEPLOYMENT.md` — step-by-step production setup
- `docs/SECURITY.md` — security controls, findings, residual risks
- `docs/BACKUP.md` — backups, recovery, portability
- `docs/GUIA-PUBLICACAO.md` — guia de publicação (PT)
- `docs/BACKLOG.md` — editorial backlog (142 topic versions)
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
