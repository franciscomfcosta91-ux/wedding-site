# Integrating an externally researched article

Research happens **outside** this repository (the owner prepares a dossier with ChatGPT or other tools). The development side does not research: it integrates the dossier, validates the structure, fixes technical problems and prepares publication. Facts, dates, quotes and sources come only from the dossier. If something is missing or contradictory, it is flagged back to the owner and never filled in with invented information.

Templates: `content/templates/article/pt.md` and `content/templates/article/en.md`. A unit test (`src/lib/content/template.test.ts`) keeps them valid against the schema and makes sure every field appears in them.

## 1. What the dossier must contain

| Dossier item | Where it goes |
| --- | --- |
| PT and EN titles | `title` in each file (`seo.title` if a shorter SEO title is needed) |
| Category | `category` (same value in both languages) |
| Editorial type | `type` |
| PT and EN content | Markdown body of each file (adapted, not machine-translated word for word) |
| Verified sources | `sources` (title, url, publisher, publishedAt, accessedAt, notes) |
| Relevant dates | `date` (real publication date), `eventDate` (news/celebrity), `updated`, `reviewed` |
| Image suggestions | `docs/IMAGE-MANIFEST.md` row → `image`, inline images, `pins` |
| Usage rights | `image.license`, `image.credit`, `image.source`, `image.kind` |
| SEO metadata | `seo.title`, `seo.description`, `excerpt`, `tags`, `faqs` |
| Internal links | `[text](article:key)` in the body + `related` |
| Related tools | `tools` + `[text](tool:key)` / `::tool{key=""}` |
| Monetisation | `products`, `::product{key=""}`, affiliate IDs (only those that exist in `content/affiliates.yml`), `ads` |
| Verification notes | `verificationNotes` (internal, never rendered) |

## 2. Steps

1. Choose the folder key: a short English kebab-case name, e.g. `wedding-guest-dress-code`. It must never change once published, because it links the translations.
2. `cp -r content/templates/article content/articles/<key>`
3. Fill in `pt.md` and `en.md` from the dossier. Delete optional fields you are not using. Keep `status: draft`.
4. Put images in `public/images/articles/<key>/` using the filenames from the image manifest. Never use images copied from other publications.
5. Run `npm run content:check`. It fails on errors and lists warnings.
6. Preview drafts locally with `CONTENT_PREVIEW=1 npm run dev` (drafts show a banner and are noindex).
7. Owner review. Then set `status: published` with the real `date`, and run `npm run check -- --e2e`.
8. Commit on a branch, open a pull request, wait for the green **CI / check**, then merge. Vercel deploys.

## 3. Fields

### Required

| Field | Rule |
| --- | --- |
| `title` | 1–200 characters. Accurate, no clickbait |
| `slug` | Lowercase letters, digits and hyphens, ≤ 120. Localised (PT slug in Portuguese). Unique per language. `pagina-N`/`page-N` are reserved |
| `category` | `celebrity`, `style`, `trends`, `inspiration`, `realWeddings`, `planning`, `lifestyle`, `travel` |
| `status` | `draft` or `published` |
| `date` | `YYYY-MM-DD`, the true publication date. A future date publishes at the first deployment on/after that date |
| `excerpt` | 1–500 characters |

### Optional

| Field | Default / rule |
| --- | --- |
| `type` | `feature`. One of: `news` (NewsArticle structured data), `celebrity`, `feature`, `trend`, `style`, `inspiration`, `realWedding`, `guide`, `roundup`, `travel`, `opinion`, `reference` |
| `subtitle` | Text shown under the title |
| `updated` | Only meaningful updates, not typo fixes |
| `reviewed` | Last fact/price review |
| `author` | Key in `content/authors.yml`; default `redacao` (institutional) |
| `tags` | List of strings |
| `market` | e.g. `Portugal` |
| `image` | `src` (`/images/...` jpg/png/webp/avif), `alt`, `width`, `height`, `license` are required. `caption`, `credit`, `source` (URL) and `kind` (`photo`/`illustration`/`ai`, default `photo`) are optional. The file must exist. Below 1200 px wide, or not 16:9, triggers a warning |
| `homepage` | `lead` (cover story) or `secondary` |
| `editorsPick` | `false` |
| `featured` | `false` (highlight in its own section) |
| `ads` | `true` |
| `eventDate` | Date of the reported event (news/celebrity) |
| `timeSensitive` | `false` |
| `verificationNotes` | Internal. Never rendered |
| `pins` | Up to 5 Pinterest assets: `title` ≤ 100, `description` ≤ 500, `image` (1000×1500 recommended) |
| `seo` | `title` ≤ 70, `description` ≤ 170, `ogTitle` ≤ 100, `ogDescription` ≤ 200, `ogImage` (image object), `canonical` (https), `noindex` (`false`) |
| `sources` | List: `title` required; `url`, `publisher`, `publishedAt`, `accessedAt`, `notes` optional |
| `faqs` | List of `question` + `answer` (FAQ structured data) |
| `related` | Folder keys of articles published in the same language |
| `tools` | `budget`, `costPerGuest`, `drinks`, `gift`, `checklist`, `timeline` |
| `products` | Folder keys of published products |
| `redirectFrom` | Old slugs. Generates permanent redirects |

Unknown fields are rejected, so typos fail the check.

**Errors and warnings.** For a published article, broken references are errors and block the build: unknown author, missing image, unknown article/tool/product/affiliate, raw HTML. For a draft they are only warnings.

## 4. Markdown shortcuts

| Shortcut | Result |
| --- | --- |
| `[text](article:key)` | Link to the article in the same language (error if it is not published) |
| `[text](tool:budget)` | Link to a tool |
| `[text](product:key)` | Link to a digital product |
| `[text](affiliate:id)` | Affiliate link (marked as sponsored, opens in a new tab) from `content/affiliates.yml` |
| `::affiliate{id="id"}` | Affiliate card with disclosure |
| `::tool{key="budget"}` | Tool card |
| `::product{key="key"}` | Product card |
| `:::callout` … `:::` | Highlighted note |
| `![alt](/images/... "caption")` | Inline image (the file must exist) |
| GFM tables, lists, `##`/`###` headings | Supported. Raw HTML is dropped and reported |

## 5. Editorial checks before `published`

- [ ] Every fact, number, date and quote traceable to a source listed in `sources` (or verified by the owner and recorded in `verificationNotes`).
- [ ] Celebrity, royal and news pieces: at least one primary or reputable source per claim. No rumours presented as fact. `eventDate` set.
- [ ] No invented trends or forecasts. Trend pieces say what the evidence is.
- [ ] The title and excerpt describe the content accurately.
- [ ] Images: licence recorded. AI images (`kind: ai`) only for conceptual subjects, never to depict real people or real events.
- [ ] PT and EN are both natural, and both have their own slug, SEO fields and alt texts.
- [ ] Commercial links disclosed (handled automatically for affiliate/product shortcuts).
