# Ivory Gazette — social and visual distribution

Social media supports website discovery; the site never depends on daily posting. Nothing is posted automatically; there is no Pinterest/Instagram API integration.

## Pinterest (priority)

- Prepare 1–3 genuinely different pins per suitable article (not near-duplicates), 1000×1500 px (2:3), with the IG monogram or wordmark.
- Store them in the article front matter (`pins:`) with localized `title` (≤ 100) and `description` (≤ 500) and the image metadata; destination = the canonical article URL.
- Good candidates: dresses, guest outfits, decor, palettes, tables, flowers, stationery, cakes, honeymoon destinations, checklists and tools.
- Verify the domain in Pinterest (`src/config/settings.ts` → `verification.pinterest`). Open Graph/Article metadata on every article supports Rich Pins where Pinterest offers them.

## Instagram / Facebook

Institutional voice (no influencer persona). Reusable formats: celebrity wedding news (confirmed only), bridal fashion highlights, trends, decor ideas, palettes, planning tips, romantic destinations, etiquette, free tools, digital products. Use only images you have rights to; link to the article.

## Templates

**Pin title (EN):** `[Benefit or idea] — [Topic] | Ivory Gazette`
**Pin title (PT):** `[Ideia ou benefício] — [Tema] | Ivory Gazette`
**Pin description:** one sentence on what the reader gets + 2–4 natural keywords; no hashtags stuffing; no clickbait.

**Social caption:** hook (one line, factual) · what is inside the article · call to read (link in bio / link) · disclosure if commercial.

## Brand assets

`public/brand/`: `wordmark.svg`, `wordmark-light.svg`, `wordmark-stacked.svg`, `monogram.svg`, `monogram-light.svg`, `avatar.png` (profile picture), `og-default.png` / `social-lockup.svg` (sharing). Regenerate with `python scripts/brand/generate_logo.py` (needs `pip install fonttools brotli`).

Do not add social profile URLs to the site until the profiles exist (`NEXT_PUBLIC_SOCIAL_*`).
