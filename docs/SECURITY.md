# Security report

Automated checks passing does **not** mean the application is fully secure. This report lists controls, findings and residual risks.

## Controls in place

- **Authentication**: Supabase Auth, administrator accounts only (public sign-up must be disabled in Supabase), TOTP MFA required, login rate limiting, uniform error messages.
- **Authorization**: `requireAdmin()` on every admin page, route handler and server action (validated user + `admin_users` + aal2). Database `is_admin()` requires aal2 — enforced by RLS independently of the app.
- **RLS**: enabled on every table. Anonymous role reads only live articles/products, their public relations, media metadata, authors, redirects, active affiliate links and public settings. Revenue, costs, backlog, audit log and AI usage have no public policy. Tested in `supabase/tests/rls.sql`.
- **XSS**: rich text stored as JSON, rendered by React from an allowlist of node/mark types; JSON-LD escaped; no `dangerouslySetInnerHTML` with user content.
- **URLs**: `safeHref` rejects `javascript:`, `data:` and protocol-relative URLs; affiliate URLs must be https on the provider's domains; checkout URLs https on configured providers; manual redirects internal-only (no open redirect); loops/chains rejected (app + DB trigger).
- **Uploads**: client and server type/size checks (JPEG/PNG/WebP/AVIF, 10 MB), random server-chosen filenames, bucket-level MIME/size limits, admin-only storage write policies, existence verified before recording.
- **Mass assignment / IDOR**: every action validates a Zod schema and writes an explicit column list; IDs validated as UUIDs; RLS limits every query.
- **CSRF**: Next.js Server Actions check the Origin header; admin cookies are SameSite=Lax.
- **SSRF**: no endpoint fetches arbitrary URLs. The proxy only calls the configured Supabase REST URL.
- **Headers**: CSP, HSTS (preload), X-Content-Type-Options, Referrer-Policy, Permissions-Policy, frame-ancestors/X-Frame-Options; admin responses `no-store` + `X-Robots-Tag: noindex`.
- **Secrets**: only `NEXT_PUBLIC_SUPABASE_ANON_KEY` reaches the browser (protected by RLS). `npm run check` scans tracked files and the client bundle for secrets.
- **Privacy**: tool data stays in the browser (localStorage, versioned, resettable); ads/analytics load only when configured, with consent-mode defaults denied in EEA/UK/CH.

## Findings

| Severity | Finding | Status |
| --- | --- | --- |
| Medium | CSP needs `script-src 'unsafe-inline'` because pages are statically prerendered (no per-request nonce). | Accepted residual risk; mitigated by never rendering stored HTML. Revisit if Next.js offers hash-based CSP for prerendered pages. |
| Medium | Login rate limit is in-memory per instance. | Supabase Auth limits apply as well; consider a shared store (e.g. Upstash) if abuse appears. |
| Medium | Integration with a real Supabase project not yet tested (MFA flow, storage policies, aal2 claim). | **Open** — first task after the project is created. |
| Low | Public `media` bucket: all uploaded images are public by URL. | By design for editorial images; do not upload private material. A private bucket can be added if needed. |
| Low | Paginated category URLs beyond the last page are soft 404s (noindex). | Accepted. |
| Low | `npm audit` depends on registry access; offline runs report "not consulted". | Accepted. |
| Info | Official AdSense/consent/crawler docs not re-verified from this environment (network policy). | Verify before launch (see STATUS.md). |

## Recommended before launch

1. Disable sign-ups and enable TOTP MFA in Supabase; create the single admin (README).
2. Run `npm run check -- --e2e --production` with production variables.
3. Manually verify: anonymous REST call `GET /rest/v1/articles?status=eq.draft` returns `[]`; `GET /rest/v1/revenue_entries` returns `[]`; an authenticated non-admin cannot read drafts.
4. Make the GitHub `check` job a required status check and enable Vercel's "wait for checks" for production.
