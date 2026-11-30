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
| Medium | Draft articles and editorial strategy (Markdown, docs) are readable by anyone who can read the repository; excluding them from the build does not hide them on GitHub. | Repository made **private** by the owner (GitHub Free). E2E tests verify that drafts never appear in pages, search index, sitemaps or llms.txt. |
| Low | Anyone with write access to the repository can publish. | Merge gate below; 2FA on GitHub and Vercel accounts. |
| Low | Third-party scripts (AdSense, CMP, GA4) run with the page's privileges when enabled. | Only Google hosts allowed by CSP; loaded only when configured. |
| Info | Official Google (Discover, AI features, gen-AI content, AdSense CMP) and Vercel domain documentation could not be fetched from the development environment (network policy). | Not validated; verify before launch. |

## Repository

- No secrets are needed or stored. `npm run check` scans every tracked file and the client bundle. A scan of the full git history (2026-11-30: all branches, 15 commits) found no keys, tokens, private keys or passwords. The only email in commit metadata is a `noreply` address.
- `.env*` files are git-ignored. `.env.example` contains only public, empty or institutional values.
- Fixture `tests/fixtures/content/articles/draft-secret` is a test marker (`SEGREDO-RASCUNHO`), not a secret.

## Merge gate

The project relies on no paid GitHub features. On GitHub Free, branch protection is not enforced on private repositories, so it is not part of the design. Instead:

1. **CI on every push and pull request** (`.github/workflows/ci.yml`): `npm run check -- --e2e` runs the secret scan, typecheck, lint, unit tests, content validation, npm audit, production build, bundle scan, internal link check, and E2E plus accessibility tests. It fails on any Critical/High finding, and the result shows on the commit and the pull request.
2. **Vercel build command `npm run build:vercel`**: typecheck, lint, unit tests and content validation run before `next build`. If anything fails, the deployment fails and the previous production version stays online, even if a bad commit reached `main`. This is the layer that actually blocks a broken deployment.
3. **Working practice**: changes are prepared on a branch, the CI result is checked, then they are merged into `main`. Nothing is merged with a red CI.

E2E tests run only in CI, not in the Vercel build. Even so, a commit that fails them is never merged, by working practice.

Optional later: Vercel's "wait for checks" style settings, or GitHub branch protection after a plan change. Neither is required.

## Account security (owner)

Enable two-factor authentication on GitHub, Vercel, Google (AdSense/Analytics/Search Console), Amazon Associates, Booking.com and Gumroad — these accounts are now the only "admin" access.
