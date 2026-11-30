# Content

Everything published on the site lives here. Commit to `main` → Vercel builds and deploys automatically.
Invalid content (missing fields, broken links, missing images, duplicate slugs) **fails the build**, so nothing broken goes live. Run `npm run content:check` before committing.

## Articles — `articles/<key>/pt.md` and `articles/<key>/en.md`

The folder `<key>` links translations. Each language is an independent, editorially adapted version.

```markdown
---
title: Quanto custa um casamento em Portugal?
slug: quanto-custa-um-casamento        # localized URL
category: costs                         # planning | costs | inspiration | fashion | food | venues | honeymoon
status: draft                           # draft | published
date: 2026-12-01                        # publication date (future date = not yet public)
updated: 2026-12-15                     # optional: last MEANINGFUL update
reviewed: 2026-12-15                    # optional: last fact/price review
excerpt: Resumo de 1–2 frases.
subtitle: Opcional.
author: editor                          # key from authors.yml
market: Portugal                        # which market prices/laws refer to
tags: [orçamento, custos]
featured: false
ads: true                               # false = no ads on this article
image:
  src: /images/custos/mesa.jpg          # file in public/images/
  alt: Mesa de casamento ao ar livre
  width: 1600
  height: 1067
  credit: "Foto: Nome"
  license: own photo                    # required: own photo / licence / written permission
seo:
  title: Optional SEO title (≤ 60 chars)
  description: Optional meta description (≤ 160 chars)
sources:
  - title: Título da fonte
    url: https://...
    publisher: Entidade
    accessedAt: 2026-12-01
faqs:
  - question: Pergunta?
    answer: Resposta curta e direta.
related: [other-article-key]
tools: [budget, costPerGuest]
products: [wedding-budget-planner]
redirectFrom: [old-slug]                # creates permanent redirects
---

Introdução que responde à pergunta principal logo no início.

## Secção

Texto com [link interno](article:other-article-key), [ferramenta](tool:budget) e [link de afiliado](affiliate:guestbook-amazon-es).

| Item | Valor |
|------|-------|
| ...  | ...   |

![Texto alternativo](/images/custos/detalhe.jpg "Legenda opcional")

::affiliate{id="guestbook-amazon-es"}

::tool{key="budget"}

::product{key="wedding-budget-planner"}

:::callout
Nota importante.
:::
```

Raw HTML is ignored. Tools: `budget`, `costPerGuest`, `drinks`, `gift`, `checklist`, `timeline`.

## Products — `products/<key>/pt.md`, `en.md`

See the existing drafts. A product can only be `published` with `price`, `currency` and `checkoutUrl` (Gumroad).

## Images

Put files in `public/images/` (JPEG/PNG/WebP/AVIF). Every image needs alt text and a licence/permission note. Never use images copied from other sites, Amazon or Booking.com. Mark AI-generated images with `aiGenerated: true`.
