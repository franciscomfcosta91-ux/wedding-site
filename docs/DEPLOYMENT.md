# Deployment guide (GitHub + Vercel)

No database or authentication service is needed. Nothing below has been executed against real accounts from the development environment.

## 0. Information only the owner can provide

- [x] Brand: **Ivory Gazette** (configured in `src/config/site.ts`; assets in `public/brand/`, `src/app/icon.svg`, `favicon.ico`, `apple-icon.png`)
- [ ] Domain: preferred **ivorygazette.com** — not yet acquired/confirmed; availability and trademark not verified by us
- [ ] Legal identity and contact email (`src/config/settings.ts` → `legal`)
- [ ] Author entry with **real** experience (`content/authors.yml`)
- [ ] Review of legal pages (`src/content/pages.ts`), ideally with a legal professional
- [ ] Amazon Associates / Booking.com approvals and the exact mandatory disclosure (`src/config/site.ts`)
- [ ] Real product files and Gumroad URLs (`content/products/*`)
- [ ] AdSense, GA4, Search Console, Bing, Pinterest accounts
- [ ] Review of tool assumptions (`src/lib/tools/gift.ts`, `src/lib/tools/budget.ts`)

## 1. Repository
`franciscomfcosta91-ux/wedding-site`. Settings → Branches → protect `main` and require the **CI / check** status.
**Make the repository private** if drafts must stay confidential: draft Markdown is excluded from the website but visible to anyone who can read the repository.

## 2. Vercel project
Vercel → Add New → Project → import the repository (framework: Next.js; build command `npm run build`). Use a plan that permits commercial use (Vercel Pro).

## 3. Environment variables
Production: `NEXT_PUBLIC_SITE_URL=https://ivorygazette.com` (once the domain is confirmed). Preview: the preview URL. Optional public contact/social variables from `.env.example`. **Never set `CONTENT_PREVIEW` in Production.** There are no secrets.

## 4. Preview deployments
Keep Vercel Deployment Protection on for previews so drafts and test builds are never indexed.

## 5. Automatic deployments
Every push to `main` deploys to production. Enable "Wait for checks" (Settings → Git) so a failing CI run blocks the deployment.

## 6. Automated checks
```bash
npm run check -- --e2e --production
```

## 7–9. Domain, DNS, HTTPS
Vercel → Settings → Domains → add the domain and create the DNS records shown. HTTPS certificates are automatic; check `http://` redirects to `https://`.

## 10. Site settings
Edit `src/config/settings.ts`: legal identity, verification codes, crawler preferences (search allowed, training blocked by default), consent platform. Commit → deploy.

## 11. Google Search Console and sitemaps
Add the property, put the HTML-tag code in `settings.verification.google`, deploy, verify, and submit `https://your-domain/sitemap.xml`.

## 12. Bing Webmaster Tools
Import from Search Console or use `settings.verification.bing`; submit the sitemap.

## 13. AdSense
Add the site in AdSense, set `settings.ads.publisherId` (publishes `/ads.txt` and the account meta tag). Keep `ads.enabled: false` until approval. Approval is never guaranteed.

## 14. Consent management
AdSense → Privacy & messaging → create and publish the European regulations message (Google-certified CMP). Confirm the banner appears for an EU visitor and that the footer link "Preferências de privacidade" reopens it.

## 15. Analytics
Set `settings.analytics.ga4Id` (`G-…`). GA4 loads with Consent Mode defaults (denied in EEA/UK/CH until consent).

## 16. Affiliate links
Generate official links and add them to `content/affiliates.yml`; replace the placeholder Amazon disclosure in `src/config/site.ts` with your programme's exact wording.

## 17. Digital products
Upload files to Gumroad; in `content/products/<key>/{pt,en}.md` set `price`, `currency`, `checkoutUrl`, check the texts against the real files, set `status: published`.

## 18. Initial content
Add reviewed articles (`status: published`) with licensed images. Do not launch with generic filler.

## 19. Final checks
- [ ] `npm run check -- --e2e --production` passes
- [ ] `/robots.txt`, `/sitemap.xml`, `/ads.txt` (if AdSense), `/llms.txt` look right
- [ ] Rich Results Test on one article, one tool, one product
- [ ] PageSpeed Insights (mobile) on home, an article and a tool, with ads/analytics off and on
- [ ] Keyboard test of one tool and the main navigation
