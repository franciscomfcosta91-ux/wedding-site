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
| Medium | If the GitHub repository is public, draft articles (Markdown) are readable on GitHub even though the site never publishes them. | Make the repository private if drafts are confidential. Verified by E2E tests: drafts never appear in pages, search index, sitemaps or llms.txt. |
| Low | Anyone with write access to the repository can publish. | Protect `main`, require CI, enable 2FA on GitHub and Vercel accounts. |
| Low | Third-party scripts (AdSense, CMP, GA4) run with the page's privileges when enabled. | Only Google hosts allowed by CSP; loaded only when configured. |
| Info | Official AdSense/consent/crawler docs not re-verified from this environment. | Verify before launch. |

## Account security (owner)

Enable two-factor authentication on GitHub, Vercel, Google (AdSense/Analytics/Search Console), Amazon Associates, Booking.com and Gumroad — these accounts are now the only "admin" access.
