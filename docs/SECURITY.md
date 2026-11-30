# Security report

The site is static: no login, no database, no server-side code at runtime, no secrets. This removes most attack surface (account takeover, injection, data leaks). Passing automated checks does **not** mean the site is fully secure.

## Controls

- **No authentication or personal data on the server.** Tools run in the browser; checklist data lives in localStorage only (versioned, resettable, exportable).
- **Content sanitisation by construction**: Markdown is converted to an allowlisted document; raw HTML is dropped and reported; React renders the document (no `dangerouslySetInnerHTML` with content; JSON-LD is escaped).
- **URLs**: `javascript:`, `data:` and protocol-relative links rejected; affiliate URLs must be https on the provider's domains; checkout URLs https on configured providers; redirects internal-only, no loops/chains; hand-written internal links must resolve.
- **Images**: only files in `public/images/` with alt text and a licence note.
- **Headers**: CSP, HSTS (preload), X-Content-Type-Options, Referrer-Policy, Permissions-Policy, frame restrictions.
- **Third parties**: AdSense/GA load only when configured, with Consent Mode defaults denied in EEA/UK/CH until consent.
- **Supply chain**: lockfile committed; `npm audit` in the gate; few dependencies.
- **Secrets**: none required; the gate scans tracked files and the client bundle anyway.

## Findings

| Severity | Finding | Status |
| --- | --- | --- |
| Medium | CSP requires `script-src 'unsafe-inline'` for statically generated Next.js pages. | Accepted; mitigated by never rendering stored HTML. |
| Medium | Draft articles and editorial strategy (Markdown, docs) are readable by anyone who can read the repository; excluding them from the build does not hide them on GitHub. | Repository must be **private**: owner action, still public on 2026-11-30 (the development environment is not allowed to change repository settings). E2E tests verify that drafts never appear in pages, search index, sitemaps or llms.txt. |
| Low | Anyone with write access to the repository can publish. | Merge gate below; 2FA on GitHub and Vercel accounts. |
| Low | Third-party scripts (AdSense, CMP, GA4) run with the page's privileges when enabled. | Only Google hosts allowed by CSP; loaded only when configured. |
| Info | Official Google (Discover, AI features, gen-AI content, AdSense CMP) and Vercel domain documentation could not be fetched from the development environment (network policy). | Not validated; verify before launch. |

## Repository

- No secrets are needed or stored. `npm run check` scans every tracked file and the client bundle. A scan of the full git history (2026-11-30: all branches, 15 commits) found no keys, tokens, private keys or passwords. The only email in commit metadata is a `noreply` address.
- `.env*` files are git-ignored. `.env.example` contains only public, empty or institutional values.
- Fixture `tests/fixtures/content/articles/draft-secret` is a test marker (`SEGREDO-RASCUNHO`), not a secret.

## Merge gate

Two independent layers:

1. **GitHub branch protection on `main`**: pull request required, status check **check** (workflow `CI`, `npm run check -- --e2e`) required and up to date, applies to administrators, no force pushes or deletion. A failing critical test therefore blocks the merge.
   GitHub only enforces branch protection on **private** repositories for paid plans (GitHub Pro/Team). On GitHub Free with a private repository, the rule is stored but not enforced. See `docs/STATUS.md` for the current state.
2. **Vercel build command `npm run build:vercel`**: typecheck, lint, unit tests and content validation run before `next build`. If anything fails, the deployment fails and the previous production version stays online, even if a bad commit reached `main`. E2E tests run only in CI (layer 1).

## Account security (owner)

Enable two-factor authentication on GitHub, Vercel, Google (AdSense/Analytics/Search Console), Amazon Associates, Booking.com and Gumroad — these accounts are now the only "admin" access.
