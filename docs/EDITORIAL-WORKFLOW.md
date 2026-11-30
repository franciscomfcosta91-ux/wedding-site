# Ivory Gazette — editorial workflow

A repeatable process for producing content with Claude in future sessions, without restating the whole project specification. Content lives in `content/` (format: `content/README.md`). Nothing is published without the owner's explicit approval.

## House standards (binding for all new and updated content)

- **`docs/EDITORIAL-STYLE-GUIDE.md`**: editorial promise, house voice, writing method, PT-PT and international English conventions, headlines and structure, filler to avoid, section voices, approval rules.
- **`docs/PHOTOGRAPHY-ART-DIRECTION.md`**: visual signature, technical image specification, editorial media and rights rules, image production queue, visual quality gate.

They define the brand's editorial identity. They are not specifications for new software components. Existing articles are not rewritten automatically to match them; their editorial review happens externally and updated files are supplied for integration. When these standards and an older document differ, the standards prevail for editorial and photographic decisions. Technical limits enforced by the content schema still apply.

## Standing rules (apply to every request)

- Brand: **Ivory Gazette** — *Everything worth celebrating.* / *Tudo o que merece ser celebrado.*
- Authorship is institutional (`Redação Ivory Gazette` / `Ivory Gazette Editorial`). Never name or describe the owner; never invent journalists, experts, quotes or credentials.
- Facts must be verifiable. If web research is unavailable in the session, mark every factual claim that needs checking in `verificationNotes` and in the hand-off message.
- Separate confirmed facts, editorial opinion and forecasts. Trend pieces say what is observed vs. predicted.
- Prices: state market, period and whether verified / estimated / illustrative. Never present estimates as market averages.
- Legal/administrative topics: jurisdiction, official source, review date, "verify with the authorities".
- Celebrity/royal: official sources first; no rumours, private details, invented dates, venues, guests, costs or quotes.
- Images: only owned, licensed or authorised; AI images only as labelled concepts (`kind: ai`), never depicting real people or events. See `docs/PHOTOGRAPHY-ART-DIRECTION.md` and `docs/MEDIA-POLICY.md`.
- Commercial: affiliate links only from `content/affiliates.yml`; no invented prices, ratings or availability; disclose relationships.
- Every new article starts as `status: draft`.

## Steps

1. **Topic selection** — read `docs/BACKLOG.md`, `docs/EDITORIAL-CALENDAR.md`, existing `content/articles/*` (published and drafts), seasonality, internal-link and commercial opportunities. Avoid cannibalising existing articles.
2. **Research** — primary sources, current information, questions readers ask, factual risks, image licensing needs. Record sources in `sources:`; record what still needs verification in `verificationNotes` (never rendered).
3. **Portuguese article** (`pt.md`) — natural European Portuguese, Portuguese context and terminology, following the voice, writing method and language rules of `docs/EDITORIAL-STYLE-GUIDE.md`.
4. **English article** (`en.md`) — adapted for an international reader in international English with British spelling (`docs/EDITORIAL-STYLE-GUIDE.md`); never mechanically translate prices, traditions or legal rules.
5. **Editorial optimisation** — title, localized slug, `excerpt`, `seo.title`/`seo.description`, `type`, `category`, `tags`, internal links (`article:` / `tool:`), related tools/products, affiliate blocks where genuinely useful, image brief following `docs/PHOTOGRAPHY-ART-DIRECTION.md`, `pins` (Pinterest) and social copy. Subtitle and excerpt must differ (style guide).
6. **Quality review** — accuracy, specificity, originality, readability, localisation, habitual filler (style guide), copyright/image rights and the photography quality gate, disclosures, search intent, internal links, duplicates. Run `npm run content:check`.
7. **Draft creation** — save both files with `status: draft`; update `docs/BACKLOG.md` / `docs/EDITORIAL-CALENDAR.md`.
8. **Approval and publication** — only after the owner says so: set `status: published` and `date` (a future date publishes at the next deployment after that day).
9. **Technical validation** — `npm run check -- --e2e` before merging. Never report checks that did not run.

## Reusable requests (copy into a Claude session)

**Editorial opportunity research**
> Research the most relevant wedding, fashion, celebrity, decoration and honeymoon topics for Ivory Gazette this week. Compare with our existing content and propose the five strongest opportunities.

**Article creation**
> Create an original bilingual Ivory Gazette article about [topic]. Follow docs/EDITORIAL-WORKFLOW.md, docs/EDITORIAL-STYLE-GUIDE.md and docs/PHOTOGRAPHY-ART-DIRECTION.md: research and verify facts, prepare both Markdown files with SEO metadata, sources, internal links and an image brief, and leave the article in draft.

**Celebrity news research**
> Identify confirmed recent celebrity or royal wedding stories suitable for Ivory Gazette. Prioritise official sources, editorial value and authorised media options. Do not draft rumours.

**Fashion research**
> Research emerging bridal, groom and wedding-guest fashion developments. Separate verified developments from forecasts and propose original editorial angles.

**Affiliate article creation**
> Identify useful wedding-related products or accommodation for [article]. Do not invent prices, ratings, availability or affiliate links; list the official links I need to generate.

**Content update**
> Review [article path], verify whether information is outdated, update facts and sources, set `updated`/`reviewed`, and keep the same slug (canonical URL).

**Editorial planning**
> Review docs/BACKLOG.md, published content and the analytics data I paste below. Prepare the next two weeks of priorities in docs/EDITORIAL-CALENDAR.md.

**Publication**
> Publish [article key] on [date] after my review: set status and date, run the checks and open a pull request.

## Hand-off checklist (what Claude reports after drafting)

- Files created/changed.
- Claims still requiring verification (also in `verificationNotes`).
- Images needed (brief, ratio, licence requirements, per `docs/PHOTOGRAPHY-ART-DIRECTION.md`).
- Departures from `docs/EDITORIAL-STYLE-GUIDE.md` noticed but not changed (existing articles are reviewed externally).
- Affiliate links the owner must generate.
- Checks executed and their result.
