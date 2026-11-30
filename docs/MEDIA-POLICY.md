# Ivory Gazette — media policy

Image quality matters; copyright compliance matters more.

## Permitted sources

- Owner-controlled original photography with publication rights (and the consent of identifiable people).
- Properly licensed stock photography — check the licence of *each* image for commercial editorial web use; "free" libraries differ.
- Authorised wedding photography (photographer licence **and** couple consent).
- Authorised designer press materials and venue/hotel photography (written permission or official press-kit terms).
- Original AI-generated **conceptual** imagery (moodboards, palettes, generic styling), labelled with `kind: ai`.

## Prohibited

- Copying images from competitors, Pinterest, Instagram, celebrity sites or photographers without a licence.
- Agency (e.g. Getty) images without a paid licence covering the use.
- Removing watermarks; inventing credits.
- AI images depicting real people, real celebrity/royal weddings, real designer products or real suppliers' work.
- Amazon or Booking.com images unless the programme terms explicitly allow that use.
- Presenting fictional products or weddings as real.

## Required metadata (front matter `image:` / `previews:` / `pins:`)

`src`, `alt` (describes the image), `width`, `height`, `credit`, `license` (e.g. "own photo", "Stock licence #123", "written permission — Studio X, 2026-12-01"), optional `caption`, `source` (licensor URL) and `kind` (`photo` | `illustration` | `ai`). AI images show a visible label on the page.

## Real weddings

Written consent from the couple; photographer licence; avoid unnecessary personal data; never show children or guests identifiably without consent; anonymise when requested. Keep consent records privately (not in the repository if it is public).

## Technical

- Featured images ≥ 1200 px wide (Google Discover), ideally 1920×1080 (16:9). The article page shows 16:9; the homepage cover shows 16:9 on desktop and 4:3 on mobile, cards 3:2 and small square thumbnails — keep the subject centred.
- Pinterest assets 1000×1500 (2:3), brand mark included.
- Files in `public/images/<section>/<article-key>/`; JPEG/WebP ≤ ~500 KB; the site serves AVIF/WebP responsive variants automatically.

## Cover images versus explanatory images

- Editorial photographs (or clearly labelled AI conceptual images, `kind: ai`) are the preferred featured image of an article.
- Diagrams, schematics, colour palettes and explanatory illustrations belong inside the article. Use one as the featured image only until a suitable editorial photograph exists.
- On the homepage, the large horizontal feature only takes articles whose featured image is a photograph or AI conceptual image (`kind` ≠ `illustration`). Illustrations still appear in small slots (side column, list thumbnails). The cover story always shows its own image (or the brand placeholder until one is supplied).
