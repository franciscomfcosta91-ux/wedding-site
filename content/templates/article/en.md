---
# ─────────────────────────────────────────────────────────────────────────
# TEMPLATE — English version. Copy the whole folder to
# content/articles/<english-key>/ and replace every value.
# This file is NOT published (content/templates/ is not read by the site).
# Full guide: docs/ARTICLE-INTEGRATION.md
# ─────────────────────────────────────────────────────────────────────────

# ── Required ──
title: "Accurate title, no clickbait"            # ≤ 200 characters
slug: accurate-title-no-clickbait                # English URL: lowercase, digits, hyphens
category: planning                               # celebrity | style | trends | inspiration | realWeddings | planning | lifestyle | travel
status: draft                                    # draft until final review; published only once approved
date: 2027-01-15                                 # REAL publication date (future = appears at the first deploy after it)
excerpt: One or two sentences that answer the reader's question directly.

# ── Recommended ──
type: guide                                      # news | celebrity | feature | trend | style | inspiration | realWedding | guide | roundup | travel | opinion | reference
subtitle: One sentence adding context to the title.
tags: [keyword, topic]
market: Portugal                                 # market that prices/laws refer to (if relevant)
image:
  src: /images/articles/article-key/hero.jpg     # file in public/images/ (shared with the PT version)
  alt: Objective description of what the image shows
  width: 1920                                    # ≥ 1200 px; ideally 1920×1080 (16:9)
  height: 1080
  caption: Optional caption.
  credit: "Photo: Author / agency"
  license: "Unsplash licence"                    # REQUIRED: own photo / licence / written permission
  source: https://example.com/licence-page       # licensor page or press kit
  kind: photo                                    # photo | illustration | ai (AI images are labelled on the page)
seo:
  title: "SEO title (≤ 60 characters)"           # max 70
  description: Meta description faithful to the content, 140 to 160 characters, promising nothing the article does not deliver.   # max 170
sources:
  - title: Title of the verified source
    url: https://example.com/source
    publisher: Responsible organisation
    publishedAt: 2026-11-20
    accessedAt: 2026-11-30
    notes: What this source confirms.

# ── Optional ──
updated: 2027-01-20                              # only for MEANINGFUL changes (delete if none)
reviewed: 2027-01-20                             # last fact/price review
author: redacao                                  # omit = "Ivory Gazette Editorial"
homepage: secondary                              # lead (cover story) | secondary; delete if not for the homepage
editorsPick: false
featured: false                                  # highlighted in its own section
eventDate: 2026-11-14                            # news/celebrity: date of the event reported
timeSensitive: false                             # true for news that needs earlier review
ads: true                                        # false = no ads on this article
verificationNotes: >-
  INTERNAL (never published). What was verified, how and by whom; what is still unconfirmed;
  image rights; date the dossier was prepared.
faqs:
  - question: A real question readers ask?
    answer: Short, direct, verifiable answer.
related: [other-article-key]                     # folder keys of articles published in this language
tools: [budget, checklist]                       # budget | costPerGuest | drinks | gift | checklist | timeline
products: []                                     # keys of published products
redirectFrom: []                                 # old slugs (generates 301 redirects)
pins:                                            # Pinterest (not rendered on the page); 1000×1500 (2:3)
  - title: Pin title
    description: Pin description with natural keywords.
    image:
      src: /images/articles/article-key/pin-1.jpg
      alt: Pin description
      width: 1000
      height: 1500
      license: "Own image"
      kind: illustration
---

Opening paragraph that answers the main question within the first sentences.

## First section

Text with [a link to another article](article:other-article-key), [a tool](tool:budget) and
[a product](product:product-key). Affiliate links only with IDs from `content/affiliates.yml`:
[recommended product](affiliate:affiliate-id).

| Column | Value |
|---|---|
| Example | Verified figure |

![Image alt text](/images/articles/article-key/detail.jpg "Optional caption")

::tool{key="budget"}

:::callout
Important note for the reader.
:::

## Sources and context

Sources listed in the front matter are shown automatically at the end of the article.
