# Deployment guide (Vercel + Supabase)

Commands are run from the repository root. Nothing below has been executed against real accounts from the development environment — follow and tick each step.

## 0. Information only the owner can provide

- [ ] Final brand name, logo, tagline (`src/config/site.ts`, `public/brand/logo.svg`, `src/app/favicon.ico`)
- [ ] Domain (availability/trademark not verified by us)
- [ ] Legal identity: operator name, legal entity, tax ID if applicable, address if required, contact email (Admin → Definições → Identificação legal)
- [ ] Author name and **real** professional experience (no invented credentials)
- [ ] Review of legal pages (`src/content/pages.ts`) — ideally with a legal professional
- [ ] Amazon Associates and Booking.com affiliate approvals and the exact mandatory disclosure text
- [ ] Real digital product files and Gumroad product URLs
- [ ] AdSense account, GA4 property, Search Console, Bing Webmaster, Pinterest verification
- [ ] Review of tool assumptions (gift ranges `src/lib/tools/gift.ts`, budget templates `src/lib/tools/budget.ts`)

## 1. GitHub repository
Already created: `franciscomfcosta91-ux/wedding-site`. Protect `main`: Settings → Branches → require the **CI / check** status.

## 2. Supabase project
Create a project in an EU region (e.g. Frankfurt `eu-central-1`). Check that your plan permits commercial use and has backups (see BACKUP.md).

## 3. Run migrations
```bash
npx supabase login
npx supabase link --project-ref <project-ref>
npx supabase db push
```
(Or paste each file of `supabase/migrations/` in order into the SQL editor.)

## 4. Storage bucket
Created by the first migration (`media`, public read, 10 MB, images only). Verify under Storage → Buckets.

## 5. Row Level Security
Enabled by the migrations. Verify: Database → Tables shows RLS on for every table. Optional local proof: `DATABASE_URL=... npm run check:db` against a throwaway database.

## 6. Create the administrator
Authentication → Users → Add user (email + strong password), then in the SQL editor:
```sql
insert into admin_users (user_id) values ('<user-uuid>');
```

## 7. Disable public registration
Authentication → Providers → Email → turn off **Allow new users to sign up**.

## 8. Administrator MFA
Authentication → Multi-Factor → enable TOTP. First login at `/admin/login` asks you to scan the QR code.

## 9. Environment variables
Use `.env.example` as the list. In Vercel set them per environment (Production / Preview / Development):
- `NEXT_PUBLIC_SITE_URL` (`https://your-domain` in Production; preview URL in Preview)
- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (**Production only**, never `NEXT_PUBLIC_`)
- `CRON_SECRET` (random, e.g. `openssl rand -hex 32`)
- Optional: `AI_API_KEY` (later), contact/social variables

Preview deployments should use a **separate Supabase project** (or at least no service-role key) so untrusted branches never touch production data.

## 10. Import into Vercel
New Project → import the GitHub repo → framework Next.js → add variables → Deploy. Plan: Vercel Pro (commercial use). Region `fra1` is set in `vercel.json`.

## 11. Preview deployment
Open a pull request; Vercel builds a preview. Previews are protected by Vercel Authentication by default — keep it on so drafts are never indexed.

## 12. Automated checks
```bash
npm run check -- --e2e --production
```
CI runs the same gate on every PR and push to `main`.

## 13–15. Domain, DNS, HTTPS
Vercel → Settings → Domains → add the domain; create the DNS records Vercel shows (A/CNAME). HTTPS certificates are issued automatically; confirm `https://` loads and `http://` redirects.

## 16. Site settings
`/admin/settings`: legal identity, author, verification codes, crawler preferences (search crawlers allowed, training crawlers blocked by default), consent platform.

## 17–18. Google Search Console and sitemaps
Add a URL-prefix or domain property; paste the HTML-tag verification code in Definições. Submit `https://your-domain/sitemap.xml`.

## 19. Bing Webmaster Tools
Import from Search Console or verify with the `msvalidate.01` code in Definições; submit the sitemap.

## 20. AdSense verification
Add the site in AdSense; paste the publisher ID (`pub-…`) in Definições (this also publishes `/ads.txt` and the account meta tag). Keep "Ativar publicidade" off until approval. Use `/admin/monetization` as the readiness checklist. Approval is never guaranteed.

## 21. Consent management
In AdSense → Privacy & messaging, create and publish the European regulations message (Google-certified CMP) for this site. Confirm the banner appears for an EU visitor and that "Preferências de privacidade" in the footer reopens it.

## 22. Affiliate identifiers
Generate official links in each programme and add them in `/admin/affiliates`. Replace the placeholder Amazon disclosure in `src/config/site.ts` with the exact wording required by your programme.

## 23. Digital products
Upload files to Gumroad; in `/admin/products` add price, currency and checkout URL, review texts against the real files, then publish.

## 24. Initial content
Write/review articles, add images with licences, preview, and publish. Do not launch with generic filler.

## 25. Final production checks
- [ ] `npm run check -- --e2e --production` passes
- [ ] Anonymous REST checks in SECURITY.md return `[]`
- [ ] `/robots.txt`, `/sitemap.xml`, `/ads.txt` (if AdSense), `/llms.txt` (if enabled) look right
- [ ] Rich Results Test on one article, one tool and one product
- [ ] PageSpeed Insights on mobile for home, an article and a tool (with ads/analytics both off and on)
- [ ] Manual keyboard test of one tool and the main navigation
- [ ] Backups configured (BACKUP.md)
