# Deployment guide (GitHub + Vercel)

The site is fully static. It needs no database, no authentication service and no secrets. Nothing below has been run against real accounts from the development environment. The owner performs these steps in the GitHub, Vercel and domain registrar dashboards.

> **Not verified from the development environment.** The official Vercel and Google documentation could not be opened from there (blocked by its network policy). The steps below come from general knowledge of these products. Labels and DNS values on screen take precedence over this guide.

## 0. Confirmed configuration

| Item | Value | Where |
| --- | --- | --- |
| Brand | Ivory Gazette | `src/config/site.ts` |
| Domain | `https://ivorygazette.com` (apex is canonical; `www` redirects to it) | `NEXT_PUBLIC_SITE_URL` |
| Contact | `hello@ivorygazette.com` (institutional) | `siteConfig.contactEmail` (override with `NEXT_PUBLIC_CONTACT_EMAIL`) |
| Author | "Redação Ivory Gazette" / "Ivory Gazette Editorial" | `content/authors.yml` |
| Taglines | "Tudo o que merece ser celebrado." / "Everything worth celebrating." | `src/config/site.ts` |
| Indexing | **off** (evaluation environment) until launch | `NEXT_PUBLIC_SITE_INDEXABLE` |
| Legal operator | to be provided by the owner; never invented | `src/config/settings.ts` → `legal` |

## 1. Evaluation mode (non-indexable)

While `NEXT_PUBLIC_SITE_INDEXABLE` is not `true`:

- every page has `<meta name="robots" content="noindex, follow">`;
- every response (pages, images, `sitemap.xml`, `llms.txt`…) has the header `X-Robots-Tag: noindex, nofollow`;
- `robots.txt` **allows** crawling (`User-agent: * / Allow: /`) and advertises no sitemap.

Crawling stays allowed on purpose. Google's documentation on blocking indexing (developers.google.com/search/docs/crawling-indexing/block-indexing, as cited by the owner; not fetched from the development environment) explains that a page blocked by robots.txt cannot be crawled, so its `noindex` is never read, and the URL may still be indexed if other pages link to it. `Disallow: /` is therefore **not** a guarantee of non-indexing, and this project does not use it in evaluation mode.

`npm run check` verifies that the generated homepage carries `noindex` and that `robots.txt` does not block everything.

**noindex is not privacy.** Anyone with the URL can still open the site. For an environment that must stay private (drafts in preview, reviews by third parties), use **Vercel Deployment Protection** (Project → Settings → Deployment Protection → Vercel Authentication or Password Protection). It is configured in Vercel and needs no code in the application. Which deployments and domains each option covers (preview URLs, `*.vercel.app` production URLs, custom domains) depends on the Vercel plan, so check the options shown in that settings page. **Launch** (later, after content and legal pages are approved): set `NEXT_PUBLIC_SITE_INDEXABLE=true` in Vercel → Production, then redeploy.

Drafts are never published in either mode. `CONTENT_PREVIEW` must never be set in Vercel.

## 2. Repository

- Repository `franciscomfcosta91-ux/wedding-site`, **private** (drafts and strategy are in the repository; excluding them from the build does not hide them on GitHub).
- GitHub Free: no feature exclusive to paid plans is required. Every push and pull request runs the **CI / check** job (`npm run check -- --e2e`), and the Vercel build command repeats the critical checks. See `docs/SECURITY.md` → "Merge gate".

## 3. Import into Vercel

1. Sign in at vercel.com with GitHub and allow the Vercel GitHub app to access the `wedding-site` repository (it is private).
2. **Add New… → Project → Import** `wedding-site`.
3. Framework preset: **Next.js**. Root directory: `./`.
4. **Build Command** (override): `npm run build:vercel`. This runs typecheck, lint, unit tests and content validation before building, so a broken commit cannot become a deployment even if it reaches `main`.
5. Install command: default (`npm install`; the lockfile is used). Output directory: default.
6. Environment variables, scope **Production** and **Preview**:
   - `NEXT_PUBLIC_SITE_URL` = `https://ivorygazette.com`
   - do **not** set `NEXT_PUBLIC_SITE_INDEXABLE` yet
   - do **not** set `CONTENT_PREVIEW`
7. **Deploy**. When it finishes, open the `*.vercel.app` URL Vercel shows.
8. Settings → General → Node.js Version: **22.x** (the project requires Node ≥ 22.12).

Plan: Vercel's Hobby plan is meant for non-commercial use. Move to **Pro** before turning on ads, affiliate links or sales. Confirm this against Vercel's current terms.

## 4. Check the first deployment (vercel.app URL)

- `/` shows the language selector; `/pt` and `/en` show the magazine. There are no published articles yet, so the homepage is mostly tools.
- `/robots.txt` contains `Allow: /` and no `Sitemap:` line.
- The page source has `<meta name="robots" content="noindex, follow">`.
- In the browser's Network tab, any page response has `x-robots-tag: noindex, nofollow`.
- `/pt/contacto` and `/en/contact` show `hello@ivorygazette.com`.

## 5. Connect ivorygazette.com (keeping DNS at the current provider)

DNS stays with the current provider. **Do not change nameservers** to Vercel, because that would move the email records as well.

1. Vercel → Project → Settings → **Domains** → add `ivorygazette.com`. Then add `www.ivorygazette.com` and choose **Redirect to `ivorygazette.com`** (permanent).
2. Vercel lists the records to create. Use exactly the values shown there:
   - **apex** `ivorygazette.com` (host `@`): an **A** record. Vercel historically used `76.76.21.21`, but it may now show a project-specific value.
   - **www**: a **CNAME** to the target Vercel shows (historically `cname.vercel-dns.com`).
   - Sometimes a **TXT** `_vercel` record for verification.
3. At the DNS provider:
   - **Add** these records.
   - If `@` or `www` already has an **A/AAAA/CNAME record for the website** (for example registrar parking or a "coming soon" page), replace only that one.
   - **Never** put a CNAME on the apex: it would conflict with MX.
4. **Do not touch** the email records:
   - **MX**;
   - TXT `v=spf1 …`;
   - DKIM (`<selector>._domainkey` TXT or CNAME);
   - TXT `_dmarc`;
   - any `autodiscover`, `mail` or provider verification records.
5. If the domain has a **CAA** record, it must allow the certificate authority Vercel uses. Otherwise Vercel will report that issuing the certificate failed.
6. Wait for Vercel to show both domains as **Valid Configuration**. This usually takes minutes, sometimes longer, depending on TTL.

## 6. HTTPS and redirect checks

```bash
curl -sI http://ivorygazette.com | head -5        # 308 → https://ivorygazette.com/
curl -sI https://www.ivorygazette.com | head -5   # 308 → https://ivorygazette.com/
curl -sI https://ivorygazette.com/pt | grep -iE "^HTTP|strict-transport|x-robots-tag"
dig +short MX ivorygazette.com                     # same MX as before
dig +short TXT _dmarc.ivorygazette.com             # unchanged
```

Also send a test email to and from `hello@ivorygazette.com` after the DNS change.

HSTS: the site sends `Strict-Transport-Security` with `includeSubDomains`. Every subdomain used in a browser (for example webmail) must support HTTPS. **Do not submit the domain to the HSTS preload list** until you are sure of this.

## 7. Automatic deployments

- Merging into `main` deploys to production. Pull requests get Preview deployments; keep **Deployment Protection** on for previews (drafts can be shown there with `CONTENT_PREVIEW=1` in the Preview scope only).
- With the build command from step 3, a commit whose tests fail produces a failed deployment, and the previous production deployment stays live.

## 8. Before public launch (later)

- [ ] Reviewed articles published (`status: published`) with licensed images (`docs/IMAGE-MANIFEST.md`).
- [ ] Legal operator data in `src/config/settings.ts` → `legal`; legal pages reviewed.
- [ ] `npm run check -- --e2e --production` passes.
- [ ] `NEXT_PUBLIC_SITE_INDEXABLE=true` (Production) → redeploy → `/robots.txt` lists the sitemap, and there is no `x-robots-tag`.
- [ ] Google Search Console: HTML-tag code in `settings.verification.google`, deploy, verify, submit `https://ivorygazette.com/sitemap.xml`. Bing: same via `settings.verification.bing`.
- [ ] Rich Results Test on an article; PageSpeed Insights (mobile) on home, an article and a tool.

## 9. Monetisation (only after launch and approval)

- **AdSense**: add the site, set `settings.ads.publisherId` (this generates `/ads.txt`) and keep `ads.enabled: false` until approval. Approval is never guaranteed.
- **Consent**: for EEA/UK/CH visitors, publish a Google-certified CMP message (AdSense → Privacy & messaging) before serving ads. The Consent Mode defaults in the code do **not** replace a certified CMP where one is required.
- **GA4**: `settings.analytics.ga4Id`.
- **Affiliates**: official links in `content/affiliates.yml`, and the exact disclosure wording in `src/config/site.ts`.
- **Gumroad**: `price`, `currency`, `checkoutUrl` per product, then `status: published`.
