# Project status — Ivory Gazette

_Last updated: 2026-11-30. Keep this file current at the end of every working session._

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
| Editorial docs | `EDITORIAL-STYLE-GUIDE.md` and `PHOTOGRAPHY-ART-DIRECTION.md` (house standards v1.0), `EDITORIAL-WORKFLOW.md` (process + reusable requests), `MEDIA-POLICY.md`, `EDITORIAL-CALENDAR.md` (4 weeks), `SOCIAL-DISTRIBUTION.md`, `BACKLOG.md` |
| Domain & contact | `https://ivorygazette.com` via `NEXT_PUBLIC_SITE_URL`; institutional contact `hello@ivorygazette.com` (default of `siteConfig.contactEmail`) |
| Evaluation mode | `NEXT_PUBLIC_SITE_INDEXABLE` (off by default): noindex meta on every page and `X-Robots-Tag: noindex, nofollow` on every response; robots.txt allows crawling so these can be read (no `Disallow: /`); verified by `npm run check`. Real privacy = Vercel Deployment Protection |
| Integration | Bilingual article template (`content/templates/article/`, validated by a unit test) and `docs/ARTICLE-INTEGRATION.md` for externally researched dossiers |
| Images | `docs/IMAGE-MANIFEST.md` + `docs/image-manifest.csv` (70 images for the 30 launch articles); featured images shown at 16:9; content check warns below 1200 px or off 16:9 |
| Deployment | `docs/DEPLOYMENT.md`: Vercel import, env vars, DNS without touching MX/SPF/DKIM/DMARC, www → apex, HTTPS checks; build command `npm run build:vercel` runs the tests before building |
| Kept from before | Static generation with real 404s, file-based content validation, 6 tools, AdSense/consent/analytics config, affiliate and checkout URL validation, quality gate and CI |

## Pending (priority order)

1. Editorial review of the eight existing bilingual drafts (done externally against `docs/EDITORIAL-STYLE-GUIDE.md`; updated files are integrated as supplied — existing texts are not edited before then).
2. Cover photography for the existing drafts (queue in `docs/PHOTOGRAPHY-ART-DIRECTION.md`), plus corrected empire silhouette and diagram images.
3. Seven new bilingual articles (external dossiers, integrated as drafts).
4. First evaluation deployment on Vercel (owner, `docs/DEPLOYMENT.md`).
5. Technical/editorial validation, owner approval and real publication dates, then public launch (`NEXT_PUBLIC_SITE_INDEXABLE=true`).

Deferred until after launch (not scheduled): phase 2 tools, consent-aware analytics events, image gallery component, sharing buttons / Pinterest "save" links.

## Decisions

- **Design and architecture stabilised (2026-11-30).** The homepage composition and masthead of commit `37dde61` are the reference version for launch. From now on only bug fixes and real usability problems change code or layout; no new structural design changes or features.
- **House standards:** `docs/EDITORIAL-STYLE-GUIDE.md` and `docs/PHOTOGRAPHY-ART-DIRECTION.md` (v1.0) govern all new and updated content. All content stays `status: draft` until explicit owner approval.

- Kept Cormorant Garamond + Inter (already optimised and self-hosted) instead of adding Bodoni/Playfair; wordmark in spaced capitals to avoid resembling other magazines' logos.
- PT label "Histórias Reais" (URL `/pt/historias-reais`) to avoid ambiguity with "realeza".
- Kept existing URLs where possible (`/pt/planeamento`, `/pt/moda-e-beleza`, `/pt/inspiracao-e-decoracao`, `/en/planning`, `/en/inspiration`); others redirect (see `legacyCategoryRedirects` in `src/i18n/routes.ts`).
- Subcategories are handled with tags, not separate pages (avoids thin pages and cannibalisation).
- The previous temporary brand in the code was "Atelier Nupcial DEV" (not "The Wedding Atlas"); all references replaced.

## Test status (2026-11-30, this environment)

See the latest `npm run check -- --e2e` report in the session summary. Unit tests cover backlog allocation, content schema, redirects, routes, SEO helpers and tools; E2E covers brand, navigation, empty-section 404s, legacy redirects, NewsArticle, institutional authorship, draft exclusion and accessibility.

## Known limitations

- No web access from this environment. Research comes from external dossiers. The official Google pages (Discover, AI features, AI optimisation, gen-AI content, AdSense CMP 13554116/7670013) and Vercel's custom-domain page could not be fetched on 2026-11-30, so they were **not** validated.
- A future `date` publishes at the next deployment after that date.
- GitHub Free: no branch protection on the private repository; the merge gate is CI + the Vercel build command + working practice (`docs/SECURITY.md` → Merge gate).

## Required owner actions

GitHub: make the repository private (owner, GitHub Free). Vercel project and DNS records (`docs/DEPLOYMENT.md`); legal operator information (`src/config/settings.ts` → `legal`); review of legal pages and tool assumptions; affiliate programme approvals and links; Gumroad files; licensed images; approval of drafts before publication.
