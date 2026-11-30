# Project status — Ivory Gazette

_Last updated: 2026-12-01. Keep this file current at the end of every working session._

## Scope

A public, static, bilingual (pt-PT / en) digital magazine — **Ivory Gazette**, *Everything worth celebrating.* Weddings, bridal fashion, celebrity and royal weddings, trends, decor, real weddings, planning, love & lifestyle, travel & honeymoon, plus free tools and a Gumroad-based digital shop. No login, database, admin dashboard or backend. Content in Markdown/YAML; a push to `main` deploys on Vercel. Revenue: AdSense, Amazon Associates, Booking.com, Gumroad.

## Completed

| Area | Status |
| --- | --- |
| Brand | Ivory Gazette name, taglines and descriptors centralised in `src/config/site.ts`; outlined SVG wordmarks (horizontal, stacked, light/dark), IG monogram, favicon/app icons, social avatar and 1200×630 sharing image (`public/brand/`, generator in `scripts/brand/`) |
| Visual identity | Ivory/Linen/Sage/Champagne/Ink palette with WCAG AA contrast tests (sage/champagne decorative only); Cormorant Garamond + Inter, self-hosted |
| Authorship | Institutional: "Redação Ivory Gazette" / "Ivory Gazette Editorial" (`content/authors.yml`, default for every article); Organization author/publisher in structured data; no personal identity shown |
| Sections | Latest, Celebrity & Royal Weddings, Style & Beauty, Trends, Inspiration & Decor, Real Weddings, Planning & Budget, Love & Lifestyle, Travel & Honeymoon, Free Tools, Digital Shop. Sections appear (nav, pages, sitemaps, hreflang) only when they have published content; old category URLs redirect permanently |
| Navigation | Magazine masthead, short desktop nav row, compact mobile menu, search and language switcher |
| Homepage | Cover story + supporting stories, Latest, one rail per active section, free tools, Editor's picks (curated), digital resources; empty blocks hidden; no fake popularity data |
| Articles | Types (news, celebrity, feature, trend, style, inspiration, realWedding, guide, roundup, travel, opinion, reference), event date, time-sensitive flag, internal verification notes (never rendered), Pinterest pins, image kind/source with visible AI label; NewsArticle only for news |
| Discover/SEO | `max-image-preview:large`, Organization/WebSite/Article/NewsArticle/FAQ/Breadcrumb/Product JSON-LD, default OG image, sitemaps by type incl. Latest, robots with search vs training crawler rules, llms.txt |
| Content | 6 draft products rebranded; 2 bilingual draft articles (`wedding-dress-styles`, `questions-to-ask-wedding-venue`); 250-topic backlog with launch collection of 30 |
| Editorial docs | `EDITORIAL-WORKFLOW.md` (process + reusable requests), `MEDIA-POLICY.md`, `EDITORIAL-CALENDAR.md` (4 weeks), `SOCIAL-DISTRIBUTION.md`, `BACKLOG.md` |
| Kept from before | Static generation with real 404s, file-based content validation, 6 tools, AdSense/consent/analytics config, affiliate and checkout URL validation, quality gate and CI |

## Pending (priority order)

1. Remaining launch drafts (28 of 30) — several need web research access and licensed images (celebrity/royal, trends, costs).
2. Phase 2 tools: guest list, seating planner, cake, buffet, colour palette, vows, hashtag, invitation wording, countdown.
3. Consent-aware analytics events (outbound affiliate/product clicks, tool usage) — no personal data.
4. Image gallery component for inspiration articles (lightweight, static).
5. Copy-link sharing button; Pinterest "save" links using `pins` assets.

## Decisions

- Kept Cormorant Garamond + Inter (already optimised and self-hosted) instead of adding Bodoni/Playfair; wordmark in spaced capitals to avoid resembling other magazines' logos.
- PT label "Histórias Reais" (URL `/pt/historias-reais`) to avoid ambiguity with "realeza".
- Kept existing URLs where possible (`/pt/planeamento`, `/pt/moda-e-beleza`, `/pt/inspiracao-e-decoracao`, `/en/planning`, `/en/inspiration`); others redirect (see `legacyCategoryRedirects` in `src/i18n/routes.ts`).
- Subcategories are handled with tags, not separate pages (avoids thin pages and cannibalisation).
- The previous temporary brand in the code was "Atelier Nupcial DEV" (not "The Wedding Atlas"); all references replaced.

## Test status (2026-12-01, this environment)

See the latest `npm run check -- --e2e` report in the session summary. Unit tests cover backlog allocation, content schema, redirects, routes, SEO helpers and tools; E2E covers brand, navigation, empty-section 404s, legacy redirects, NewsArticle, institutional authorship, draft exclusion and accessibility.

## Known limitations

- Web research (official Google AdSense/Discover/crawler documentation, celebrity facts, trend sources) was not reachable from this environment's network.
- Domain ivorygazette.com not confirmed; `NEXT_PUBLIC_SITE_URL` must be set at deployment.
- A future `date` publishes at the next deployment after that date.
- If the repository is public, drafts are visible on GitHub.

## Required owner actions

Domain confirmation; Vercel project; legal operator information (`src/config/settings.ts` → `legal`); review of legal pages and tool assumptions; affiliate programme approvals and links; Gumroad files; licensed images; approval of drafts before publication; decide whether to make the repository private.
