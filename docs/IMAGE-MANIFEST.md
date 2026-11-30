# Image manifest — 30 launch articles

Generated list of the images to produce or license before the launch articles are published. Machine-readable copy: `docs/image-manifest.csv` (same rows). Policy: `docs/MEDIA-POLICY.md`. Integration: `docs/ARTICLE-INTEGRATION.md`.

## Rules for every image

- **Featured image**: 16:9, 1920×1080 (minimum 1200 px wide). It is used for the article page, cards, Discover and social sharing. The article page displays it at 16:9, and cards crop the centre, so keep the subject centred.
- **Pinterest**: 2:3, 1000×1500, in the article's `pins`. Never rendered on the page.
- **Inline**: 3:2, 1600×1067 (minimum 1200 px wide).
- **Format**: JPEG (quality ~80) or WebP, sRGB, under ~400 KB. Next.js serves AVIF/WebP automatically. Filenames are lowercase kebab-case, with no spaces or accents.
- **Front matter**: every file needs `alt`, `width`, `height`, `license`, and `credit`/`source` when applicable. AI images use `kind: ai` and are labelled on the page.
- **Celebrities, royalty, real weddings, real collections**: only images authorised by the rights holder (agency editorial licence, press kit with written permission, public domain or a compatible licence). Without one, use a clearly labelled editorial alternative (an illustration of a silhouette with no recognisable face, or a neutral still life), or no image. Never copy images from other publications. Never create AI images of real people or events.
- **Alt text** describes what the delivered image actually shows. The suggestions below describe the planned image, so update them if the final image differs. Items in brackets are placeholders.

## Need levels

| Need | Licensing required |
| --- | --- |
| Real photo required (authorised) | Licence from the rights holder (agency editorial licence, press kit with written permission, or public domain/compatible CC with attribution). Record credit, licence, source URL and any editorial-only restriction. No AI and no copying from other publications. |
| Real photo of a place (own or licensed) | Own photo, stock licence or compatible CC licence with attribution; check the venue's/tourism board's terms. No identifiable guests without releases. |
| Conceptual allowed (stock, commissioned, illustration or AI) | Own/commissioned photo, stock licence, illustration, or AI-generated (kind: ai, labelled on the page). No real people, logos or brands; no AI image presented as a real event, product or collection. |


## The Most Iconic Royal Wedding Dresses in History

_PT: Os vestidos de noiva reais mais icónicos da história_ · category `celebrity` · folder `content/articles/royal-wedding-dresses-history/`

| Image | Size · ratio | Need | Visual description | File | Alt PT | Alt EN |
| --- | --- | --- | --- | --- | --- | --- |
| featured (hero / Discover / OG) | 1920×1080 (min 1200×675) · 16:9 | Real photo required (authorised) | Archival or agency photograph of a historic royal bride on the wedding day, full dress visible. Editorial alternative if no licence: a clearly labelled fashion illustration of dress silhouettes, with no recognisable face. | `/images/articles/royal-wedding-dresses-history/hero.jpg` | Noiva real no dia do casamento, com o vestido completo visível | Royal bride on her wedding day, full gown visible |
| Pinterest pin | 1000×1500 · 2:3 | Real photo required (authorised) | Vertical version of the hero subject with space for a short title overlay (text added in design, not baked into the hero). | `/images/articles/royal-wedding-dresses-history/pin-1.jpg` | Noiva real no dia do casamento, com o vestido completo visível | Royal bride on her wedding day, full gown visible |
| inline (one per dress featured) | 1600×1067 (min 1200 wide) · 3:2 | Real photo required (authorised) | Licensed agency or public-domain archival photo of each dress discussed, credited per image. | `/images/articles/royal-wedding-dresses-history/dress-<name-year>.jpg` | Vestido de noiva real [nome/ano] visto de frente | Royal wedding dress [name/year] seen from the front |

## Celebrity Wedding Style: How to Recreate a Luxury Wedding Aesthetic

_PT: Estilo de casamento de celebridades: como recriar a estética_ · category `celebrity` · folder `content/articles/celebrity-wedding-style-recreate/`

| Image | Size · ratio | Need | Visual description | File | Alt PT | Alt EN |
| --- | --- | --- | --- | --- | --- | --- |
| featured (hero / Discover / OG) | 1920×1080 (min 1200×675) · 16:9 | Conceptual allowed (stock, commissioned, illustration or AI) | Styled tablescape and ceremony details evoking a luxury aesthetic (candlelight, white florals, crystal). No celebrities, no identifiable real event. | `/images/articles/celebrity-wedding-style-recreate/hero.jpg` | Mesa de casamento luxuosa com velas, flores brancas e cristais | Luxurious wedding table with candles, white flowers and crystal glassware |
| Pinterest pin | 1000×1500 · 2:3 | Conceptual allowed (stock, commissioned, illustration or AI) | Vertical version of the hero subject with space for a short title overlay (text added in design, not baked into the hero). | `/images/articles/celebrity-wedding-style-recreate/pin-1.jpg` | Mesa de casamento luxuosa com velas, flores brancas e cristais | Luxurious wedding table with candles, white flowers and crystal glassware |
| inline (style details) | 1600×1067 (min 1200 wide) · 3:2 | Conceptual allowed (stock, commissioned, illustration or AI) | 3–4 detail shots: floral installation, stationery, lighting, attire details. | `/images/articles/celebrity-wedding-style-recreate/detail-1.jpg` | Detalhe de decoração de casamento elegante | Elegant wedding decor detail |

## Iconic Celebrity Wedding Venues Around the World

_PT: Espaços icónicos de casamentos de celebridades_ · category `celebrity` · folder `content/articles/celebrity-wedding-venues/`

| Image | Size · ratio | Need | Visual description | File | Alt PT | Alt EN |
| --- | --- | --- | --- | --- | --- | --- |
| featured (hero / Discover / OG) | 1920×1080 (min 1200×675) · 16:9 | Real photo of a place (own or licensed) | Exterior of one of the venues covered (castle, villa, cathedral), licensed stock or Commons photo with compatible licence. Shows the place only, no wedding guests. | `/images/articles/celebrity-wedding-venues/hero.jpg` | Fachada de um espaço histórico usado em casamentos célebres | Façade of a historic venue known for celebrity weddings |
| Pinterest pin | 1000×1500 · 2:3 | Real photo of a place (own or licensed) | Vertical version of the hero subject with space for a short title overlay (text added in design, not baked into the hero). | `/images/articles/celebrity-wedding-venues/pin-1.jpg` | Fachada de um espaço histórico usado em casamentos célebres | Façade of a historic venue known for celebrity weddings |
| inline (one per venue) | 1600×1067 (min 1200 wide) · 3:2 | Real photo of a place (own or licensed) | Licensed photo of each venue; check the venue's own image policy. | `/images/articles/celebrity-wedding-venues/venue-<name>.jpg` | [Nome do espaço] visto do exterior | [Venue name] seen from outside |

## Wedding Dress Styles: A Complete Guide

_PT: Estilos de vestido de noiva: o guia completo_ · category `style` · folder `content/articles/wedding-dress-styles/`

| Image | Size · ratio | Need | Visual description | File | Alt PT | Alt EN |
| --- | --- | --- | --- | --- | --- | --- |
| featured (hero / Discover / OG) | 1920×1080 (min 1200×675) · 16:9 | Conceptual allowed (stock, commissioned, illustration or AI) | Bridal fashion photo or illustration showing several silhouettes side by side (A-line, ball gown, mermaid, sheath) on models or dress forms. No designer logos. | `/images/articles/wedding-dress-styles/hero.jpg` | Vestidos de noiva em silhuetas diferentes lado a lado | Wedding dresses in different silhouettes side by side |
| Pinterest pin | 1000×1500 · 2:3 | Conceptual allowed (stock, commissioned, illustration or AI) | Vertical version of the hero subject with space for a short title overlay (text added in design, not baked into the hero). | `/images/articles/wedding-dress-styles/pin-1.jpg` | Vestidos de noiva em silhuetas diferentes lado a lado | Wedding dresses in different silhouettes side by side |
| inline (one per silhouette, 8) | 1600×1067 (min 1200 wide) · 3:2 | Conceptual allowed (stock, commissioned, illustration or AI) | Line illustration or photo for each silhouette in the guide's table. | `/images/articles/wedding-dress-styles/silhouette-<name>.jpg` | Silhueta de vestido de noiva [linha A] | [A-line] wedding dress silhouette |

## Bridal Fashion Trends for 2027

_PT: Tendências de moda nupcial para 2027_ · category `trends` · folder `content/articles/bridal-fashion-trends-2027/`

| Image | Size · ratio | Need | Visual description | File | Alt PT | Alt EN |
| --- | --- | --- | --- | --- | --- | --- |
| featured (hero / Discover / OG) | 1920×1080 (min 1200×675) · 16:9 | Real photo required (authorised) | Runway or lookbook image from a bridal collection the article actually cites, used with the designer's/press office's permission. Alternative: neutral fabric/detail still life labelled as illustration — never an AI image presented as a real collection. | `/images/articles/bridal-fashion-trends-2027/hero.jpg` | Vestido de noiva de coleção apresentada para 2027 | Wedding dress from a collection presented for 2027 |
| Pinterest pin | 1000×1500 · 2:3 | Real photo required (authorised) | Vertical version of the hero subject with space for a short title overlay (text added in design, not baked into the hero). | `/images/articles/bridal-fashion-trends-2027/pin-1.jpg` | Vestido de noiva de coleção apresentada para 2027 | Wedding dress from a collection presented for 2027 |
| inline (one per trend) | 1600×1067 (min 1200 wide) · 3:2 | Real photo required (authorised) | Press images from cited collections, with written permission and credit. | `/images/articles/bridal-fashion-trends-2027/trend-<n>.jpg` | Vestido de noiva da coleção [designer] com [detalhe] | Wedding dress from the [designer] collection with [detail] |

## What to Wear to a Wedding as a Guest

_PT: O que vestir num casamento como convidada ou convidado_ · category `style` · folder `content/articles/wedding-guest-what-to-wear/`

| Image | Size · ratio | Need | Visual description | File | Alt PT | Alt EN |
| --- | --- | --- | --- | --- | --- | --- |
| featured (hero / Discover / OG) | 1920×1080 (min 1200×675) · 16:9 | Conceptual allowed (stock, commissioned, illustration or AI) | Two or three wedding guests in elegant outfits (dress, suit) at an outdoor reception, faces optional. Stock or commissioned; models with releases. | `/images/articles/wedding-guest-what-to-wear/hero.jpg` | Convidados de casamento com roupa elegante numa receção ao ar livre | Wedding guests in elegant outfits at an outdoor reception |
| Pinterest pin | 1000×1500 · 2:3 | Conceptual allowed (stock, commissioned, illustration or AI) | Vertical version of the hero subject with space for a short title overlay (text added in design, not baked into the hero). | `/images/articles/wedding-guest-what-to-wear/pin-1.jpg` | Convidados de casamento com roupa elegante numa receção ao ar livre | Wedding guests in elegant outfits at an outdoor reception |

## Groom Style Guide: Suit or Tuxedo?

_PT: Guia de estilo do noivo: fato ou smoking?_ · category `style` · folder `content/articles/groom-suit-or-tuxedo/`

| Image | Size · ratio | Need | Visual description | File | Alt PT | Alt EN |
| --- | --- | --- | --- | --- | --- | --- |
| featured (hero / Discover / OG) | 1920×1080 (min 1200×675) · 16:9 | Conceptual allowed (stock, commissioned, illustration or AI) | Side-by-side of a tailored suit and a tuxedo (on models or mannequins), with visible lapel and tie differences. | `/images/articles/groom-suit-or-tuxedo/hero.jpg` | Fato e smoking lado a lado, com diferenças de lapela e gravata | A suit and a tuxedo side by side, showing lapel and tie differences |
| Pinterest pin | 1000×1500 · 2:3 | Conceptual allowed (stock, commissioned, illustration or AI) | Vertical version of the hero subject with space for a short title overlay (text added in design, not baked into the hero). | `/images/articles/groom-suit-or-tuxedo/pin-1.jpg` | Fato e smoking lado a lado, com diferenças de lapela e gravata | A suit and a tuxedo side by side, showing lapel and tie differences |

## Wedding Guest Fashion by Season

_PT: O que vestir num casamento em cada estação_ · category `style` · folder `content/articles/wedding-guest-fashion-by-season/`

| Image | Size · ratio | Need | Visual description | File | Alt PT | Alt EN |
| --- | --- | --- | --- | --- | --- | --- |
| featured (hero / Discover / OG) | 1920×1080 (min 1200×675) · 16:9 | Conceptual allowed (stock, commissioned, illustration or AI) | Four-panel seasonal grid of guest outfits (spring, summer, autumn, winter) or one seasonal hero; consistent styling. | `/images/articles/wedding-guest-fashion-by-season/hero.jpg` | Looks de convidada de casamento para as quatro estações | Wedding guest outfits for all four seasons |
| Pinterest pin | 1000×1500 · 2:3 | Conceptual allowed (stock, commissioned, illustration or AI) | Vertical version of the hero subject with space for a short title overlay (text added in design, not baked into the hero). | `/images/articles/wedding-guest-fashion-by-season/pin-1.jpg` | Looks de convidada de casamento para as quatro estações | Wedding guest outfits for all four seasons |
| inline (one per season) | 1600×1067 (min 1200 wide) · 3:2 | Conceptual allowed (stock, commissioned, illustration or AI) | One outfit image per season. | `/images/articles/wedding-guest-fashion-by-season/season-<name>.jpg` | Look de convidada para casamento no [verão] | Wedding guest outfit for a [summer] wedding |

## Timeless Bridal Accessories

_PT: Acessórios de noiva intemporais_ · category `style` · folder `content/articles/timeless-bridal-accessories/`

| Image | Size · ratio | Need | Visual description | File | Alt PT | Alt EN |
| --- | --- | --- | --- | --- | --- | --- |
| featured (hero / Discover / OG) | 1920×1080 (min 1200×675) · 16:9 | Conceptual allowed (stock, commissioned, illustration or AI) | Flat lay of veil, pearl earrings, satin shoes and a small clutch on linen. No visible brand names. | `/images/articles/timeless-bridal-accessories/hero.jpg` | Acessórios de noiva sobre linho: véu, brincos de pérola e sapatos de cetim | Bridal accessories on linen: veil, pearl earrings and satin shoes |
| Pinterest pin | 1000×1500 · 2:3 | Conceptual allowed (stock, commissioned, illustration or AI) | Vertical version of the hero subject with space for a short title overlay (text added in design, not baked into the hero). | `/images/articles/timeless-bridal-accessories/pin-1.jpg` | Acessórios de noiva sobre linho: véu, brincos de pérola e sapatos de cetim | Bridal accessories on linen: veil, pearl earrings and satin shoes |

## Wedding Trends for 2027

_PT: Tendências de casamento para 2027_ · category `trends` · folder `content/articles/wedding-trends-2027/`

| Image | Size · ratio | Need | Visual description | File | Alt PT | Alt EN |
| --- | --- | --- | --- | --- | --- | --- |
| featured (hero / Discover / OG) | 1920×1080 (min 1200×675) · 16:9 | Conceptual allowed (stock, commissioned, illustration or AI) | Editorial still life representing the trends the dossier documents (e.g. florals, tableware, stationery). Content must match sourced trends; imagery is conceptual and labelled if AI. | `/images/articles/wedding-trends-2027/hero.jpg` | Composição de decoração de casamento com flores e papelaria | Wedding styling still life with flowers and stationery |
| Pinterest pin | 1000×1500 · 2:3 | Conceptual allowed (stock, commissioned, illustration or AI) | Vertical version of the hero subject with space for a short title overlay (text added in design, not baked into the hero). | `/images/articles/wedding-trends-2027/pin-1.jpg` | Composição de decoração de casamento com flores e papelaria | Wedding styling still life with flowers and stationery |

## 25 Affordable Wedding Decoration Ideas

_PT: 25 ideias de decoração de casamento económicas_ · category `inspiration` · folder `content/articles/affordable-wedding-decoration-ideas/`

| Image | Size · ratio | Need | Visual description | File | Alt PT | Alt EN |
| --- | --- | --- | --- | --- | --- | --- |
| featured (hero / Discover / OG) | 1920×1080 (min 1200×675) · 16:9 | Conceptual allowed (stock, commissioned, illustration or AI) | DIY-looking reception: jars with wildflowers, candles, kraft table runners; warm natural light. | `/images/articles/affordable-wedding-decoration-ideas/hero.jpg` | Decoração de casamento simples com flores silvestres em frascos e velas | Simple wedding decor with wildflowers in jars and candles |
| Pinterest pin | 1000×1500 · 2:3 | Conceptual allowed (stock, commissioned, illustration or AI) | Vertical version of the hero subject with space for a short title overlay (text added in design, not baked into the hero). | `/images/articles/affordable-wedding-decoration-ideas/pin-1.jpg` | Decoração de casamento simples com flores silvestres em frascos e velas | Simple wedding decor with wildflowers in jars and candles |
| inline (gallery, 6–10) | 1600×1067 (min 1200 wide) · 3:2 | Conceptual allowed (stock, commissioned, illustration or AI) | Selection of the cheapest ideas described in the article. | `/images/articles/affordable-wedding-decoration-ideas/idea-<n>.jpg` | Ideia de decoração económica: [descrição] | Budget decor idea: [description] |

## Elegant Wedding Colour Palettes

_PT: Paletas de cores elegantes para casamento_ · category `inspiration` · folder `content/articles/wedding-colour-palettes/`

| Image | Size · ratio | Need | Visual description | File | Alt PT | Alt EN |
| --- | --- | --- | --- | --- | --- | --- |
| featured (hero / Discover / OG) | 1920×1080 (min 1200×675) · 16:9 | Conceptual allowed (stock, commissioned, illustration or AI) | Colour swatches next to matching flowers, ribbons and stationery for 4–6 palettes. Hex values in the article must match the image. | `/images/articles/wedding-colour-palettes/hero.jpg` | Amostras de cores de casamento com flores e fitas a condizer | Wedding colour swatches with matching flowers and ribbons |
| Pinterest pin | 1000×1500 · 2:3 | Conceptual allowed (stock, commissioned, illustration or AI) | Vertical version of the hero subject with space for a short title overlay (text added in design, not baked into the hero). | `/images/articles/wedding-colour-palettes/pin-1.jpg` | Amostras de cores de casamento com flores e fitas a condizer | Wedding colour swatches with matching flowers and ribbons |
| inline (one per palette) | 1600×1067 (min 1200 wide) · 3:2 | Conceptual allowed (stock, commissioned, illustration or AI) | Flat lay per palette. | `/images/articles/wedding-colour-palettes/palette-<name>.jpg` | Paleta de cores [salva e marfim] com flores | [Sage and ivory] colour palette with flowers |

## Wedding Table Decoration Ideas

_PT: Ideias de decoração de mesa para casamento_ · category `inspiration` · folder `content/articles/wedding-table-decoration-ideas/`

| Image | Size · ratio | Need | Visual description | File | Alt PT | Alt EN |
| --- | --- | --- | --- | --- | --- | --- |
| featured (hero / Discover / OG) | 1920×1080 (min 1200×675) · 16:9 | Conceptual allowed (stock, commissioned, illustration or AI) | Long banquet table set with linen, low centrepieces, candles and place cards, eye-level view. | `/images/articles/wedding-table-decoration-ideas/hero.jpg` | Mesa comprida de casamento com toalhas de linho, centros baixos e velas | Long wedding table with linen, low centrepieces and candles |
| Pinterest pin | 1000×1500 · 2:3 | Conceptual allowed (stock, commissioned, illustration or AI) | Vertical version of the hero subject with space for a short title overlay (text added in design, not baked into the hero). | `/images/articles/wedding-table-decoration-ideas/pin-1.jpg` | Mesa comprida de casamento com toalhas de linho, centros baixos e velas | Long wedding table with linen, low centrepieces and candles |

## Wedding Lighting Ideas

_PT: Ideias de iluminação para casamento_ · category `inspiration` · folder `content/articles/wedding-lighting-ideas/`

| Image | Size · ratio | Need | Visual description | File | Alt PT | Alt EN |
| --- | --- | --- | --- | --- | --- | --- |
| featured (hero / Discover / OG) | 1920×1080 (min 1200×675) · 16:9 | Conceptual allowed (stock, commissioned, illustration or AI) | Evening reception under festoon lights or candlelit tent; blue hour. | `/images/articles/wedding-lighting-ideas/hero.jpg` | Receção de casamento ao anoitecer iluminada por grinaldas de luzes | Evening wedding reception lit by festoon lights |
| Pinterest pin | 1000×1500 · 2:3 | Conceptual allowed (stock, commissioned, illustration or AI) | Vertical version of the hero subject with space for a short title overlay (text added in design, not baked into the hero). | `/images/articles/wedding-lighting-ideas/pin-1.jpg` | Receção de casamento ao anoitecer iluminada por grinaldas de luzes | Evening wedding reception lit by festoon lights |

## Minimalist Wedding Inspiration

_PT: Inspiração para um casamento minimalista_ · category `inspiration` · folder `content/articles/minimalist-wedding-inspiration/`

| Image | Size · ratio | Need | Visual description | File | Alt PT | Alt EN |
| --- | --- | --- | --- | --- | --- | --- |
| featured (hero / Discover / OG) | 1920×1080 (min 1200×675) · 16:9 | Conceptual allowed (stock, commissioned, illustration or AI) | Clean ceremony setting: white chairs, single floral arch, neutral palette, lots of negative space. | `/images/articles/minimalist-wedding-inspiration/hero.jpg` | Cerimónia de casamento minimalista com arco floral e cadeiras brancas | Minimalist wedding ceremony with a floral arch and white chairs |
| Pinterest pin | 1000×1500 · 2:3 | Conceptual allowed (stock, commissioned, illustration or AI) | Vertical version of the hero subject with space for a short title overlay (text added in design, not baked into the hero). | `/images/articles/minimalist-wedding-inspiration/pin-1.jpg` | Cerimónia de casamento minimalista com arco floral e cadeiras brancas | Minimalist wedding ceremony with a floral arch and white chairs |

## How Much Does a Wedding Cost in Portugal in 2027?

_PT: Quanto custa um casamento em Portugal em 2027?_ · category `planning` · folder `content/articles/wedding-cost-portugal-2027/`

| Image | Size · ratio | Need | Visual description | File | Alt PT | Alt EN |
| --- | --- | --- | --- | --- | --- | --- |
| featured (hero / Discover / OG) | 1920×1080 (min 1200×675) · 16:9 | Conceptual allowed (stock, commissioned, illustration or AI) | Planning desk scene: notebook with budget table, calculator, wedding invitation; Portuguese context optional (azulejo detail). No real price tags visible. | `/images/articles/wedding-cost-portugal-2027/hero.jpg` | Mesa de planeamento com caderno de orçamento de casamento e convite | Planning desk with a wedding budget notebook and invitation |
| Pinterest pin | 1000×1500 · 2:3 | Conceptual allowed (stock, commissioned, illustration or AI) | Vertical version of the hero subject with space for a short title overlay (text added in design, not baked into the hero). | `/images/articles/wedding-cost-portugal-2027/pin-1.jpg` | Mesa de planeamento com caderno de orçamento de casamento e convite | Planning desk with a wedding budget notebook and invitation |

## Wedding Cost for 100 Guests

_PT: Quanto custa um casamento para 100 convidados_ · category `planning` · folder `content/articles/wedding-cost-100-guests/`

| Image | Size · ratio | Need | Visual description | File | Alt PT | Alt EN |
| --- | --- | --- | --- | --- | --- | --- |
| featured (hero / Discover / OG) | 1920×1080 (min 1200×675) · 16:9 | Conceptual allowed (stock, commissioned, illustration or AI) | Wide reception room set for about 100 guests (round tables), seen from above. | `/images/articles/wedding-cost-100-guests/hero.jpg` | Sala de casamento preparada para cerca de 100 convidados | Wedding reception room set for about 100 guests |
| Pinterest pin | 1000×1500 · 2:3 | Conceptual allowed (stock, commissioned, illustration or AI) | Vertical version of the hero subject with space for a short title overlay (text added in design, not baked into the hero). | `/images/articles/wedding-cost-100-guests/pin-1.jpg` | Sala de casamento preparada para cerca de 100 convidados | Wedding reception room set for about 100 guests |

## Ultimate Wedding Planning Checklist

_PT: Checklist completa para planear o casamento_ · category `planning` · folder `content/articles/wedding-planning-checklist/`

| Image | Size · ratio | Need | Visual description | File | Alt PT | Alt EN |
| --- | --- | --- | --- | --- | --- | --- |
| featured (hero / Discover / OG) | 1920×1080 (min 1200×675) · 16:9 | Conceptual allowed (stock, commissioned, illustration or AI) | Printed checklist with ticks, pen and fabric swatches; links visually to the checklist tool. | `/images/articles/wedding-planning-checklist/hero.jpg` | Checklist de planeamento de casamento com tarefas assinaladas | Wedding planning checklist with ticked tasks |
| Pinterest pin | 1000×1500 · 2:3 | Conceptual allowed (stock, commissioned, illustration or AI) | Vertical version of the hero subject with space for a short title overlay (text added in design, not baked into the hero). | `/images/articles/wedding-planning-checklist/pin-1.jpg` | Checklist de planeamento de casamento com tarefas assinaladas | Wedding planning checklist with ticked tasks |

## Hidden Wedding Costs

_PT: Custos escondidos de um casamento_ · category `planning` · folder `content/articles/hidden-wedding-costs/`

| Image | Size · ratio | Need | Visual description | File | Alt PT | Alt EN |
| --- | --- | --- | --- | --- | --- | --- |
| featured (hero / Discover / OG) | 1920×1080 (min 1200×675) · 16:9 | Conceptual allowed (stock, commissioned, illustration or AI) | Receipts and invoices beside a wedding budget notebook; numbers blurred or fictional and unreadable. | `/images/articles/hidden-wedding-costs/hero.jpg` | Faturas e recibos ao lado de um caderno de orçamento de casamento | Invoices and receipts beside a wedding budget notebook |
| Pinterest pin | 1000×1500 · 2:3 | Conceptual allowed (stock, commissioned, illustration or AI) | Vertical version of the hero subject with space for a short title overlay (text added in design, not baked into the hero). | `/images/articles/hidden-wedding-costs/pin-1.jpg` | Faturas e recibos ao lado de um caderno de orçamento de casamento | Invoices and receipts beside a wedding budget notebook |

## Questions to Ask Your Wedding Venue

_PT: Perguntas a fazer ao espaço do casamento_ · category `planning` · folder `content/articles/questions-to-ask-wedding-venue/`

| Image | Size · ratio | Need | Visual description | File | Alt PT | Alt EN |
| --- | --- | --- | --- | --- | --- | --- |
| featured (hero / Discover / OG) | 1920×1080 (min 1200×675) · 16:9 | Real photo of a place (own or licensed) | Empty wedding venue (garden or hall) before set-up, own photo or licensed stock; venue name not implied unless it is the venue photographed with permission. | `/images/articles/questions-to-ask-wedding-venue/hero.jpg` | Espaço de casamento vazio antes da montagem | Empty wedding venue before set-up |
| Pinterest pin | 1000×1500 · 2:3 | Real photo of a place (own or licensed) | Vertical version of the hero subject with space for a short title overlay (text added in design, not baked into the hero). | `/images/articles/questions-to-ask-wedding-venue/pin-1.jpg` | Espaço de casamento vazio antes da montagem | Empty wedding venue before set-up |

## How to Create a Wedding Day Timeline

_PT: Como fazer o cronograma do dia do casamento_ · category `planning` · folder `content/articles/wedding-day-timeline/`

| Image | Size · ratio | Need | Visual description | File | Alt PT | Alt EN |
| --- | --- | --- | --- | --- | --- | --- |
| featured (hero / Discover / OG) | 1920×1080 (min 1200×675) · 16:9 | Conceptual allowed (stock, commissioned, illustration or AI) | Clock or printed hour-by-hour schedule on a table with rings and stationery. | `/images/articles/wedding-day-timeline/hero.jpg` | Cronograma do dia do casamento impresso, com alianças ao lado | Printed wedding day timeline with wedding rings beside it |
| Pinterest pin | 1000×1500 · 2:3 | Conceptual allowed (stock, commissioned, illustration or AI) | Vertical version of the hero subject with space for a short title overlay (text added in design, not baked into the hero). | `/images/articles/wedding-day-timeline/pin-1.jpg` | Cronograma do dia do casamento impresso, com alianças ao lado | Printed wedding day timeline with wedding rings beside it |

## How Much Alcohol to Buy for a Wedding

_PT: Quantas bebidas comprar para um casamento_ · category `planning` · folder `content/articles/how-much-alcohol-wedding/`

| Image | Size · ratio | Need | Visual description | File | Alt PT | Alt EN |
| --- | --- | --- | --- | --- | --- | --- |
| featured (hero / Discover / OG) | 1920×1080 (min 1200×675) · 16:9 | Conceptual allowed (stock, commissioned, illustration or AI) | Bar set-up with wine, sparkling wine and glassware; no readable commercial labels. | `/images/articles/how-much-alcohol-wedding/hero.jpg` | Bar de casamento com vinhos, espumante e copos | Wedding bar with wine, sparkling wine and glasses |
| Pinterest pin | 1000×1500 · 2:3 | Conceptual allowed (stock, commissioned, illustration or AI) | Vertical version of the hero subject with space for a short title overlay (text added in design, not baked into the hero). | `/images/articles/how-much-alcohol-wedding/pin-1.jpg` | Bar de casamento com vinhos, espumante e copos | Wedding bar with wine, sparkling wine and glasses |

## How Much Money to Give as a Wedding Gift

_PT: Quanto dar de prenda de casamento_ · category `lifestyle` · folder `content/articles/wedding-gift-money/`

| Image | Size · ratio | Need | Visual description | File | Alt PT | Alt EN |
| --- | --- | --- | --- | --- | --- | --- |
| featured (hero / Discover / OG) | 1920×1080 (min 1200×675) · 16:9 | Conceptual allowed (stock, commissioned, illustration or AI) | Elegant envelope or card box at a reception; cash not prominent. | `/images/articles/wedding-gift-money/hero.jpg` | Envelope de prenda de casamento sobre uma mesa decorada | Wedding gift envelope on a decorated table |
| Pinterest pin | 1000×1500 · 2:3 | Conceptual allowed (stock, commissioned, illustration or AI) | Vertical version of the hero subject with space for a short title overlay (text added in design, not baked into the hero). | `/images/articles/wedding-gift-money/pin-1.jpg` | Envelope de prenda de casamento sobre uma mesa decorada | Wedding gift envelope on a decorated table |

## Romantic Marriage Proposal Ideas

_PT: Ideias românticas para pedidos de casamento_ · category `lifestyle` · folder `content/articles/marriage-proposal-ideas/`

| Image | Size · ratio | Need | Visual description | File | Alt PT | Alt EN |
| --- | --- | --- | --- | --- | --- | --- |
| featured (hero / Discover / OG) | 1920×1080 (min 1200×675) · 16:9 | Conceptual allowed (stock, commissioned, illustration or AI) | Proposal set-up: candles and flowers at sunset, ring box; people from behind or models with releases. | `/images/articles/marriage-proposal-ideas/hero.jpg` | Cenário de pedido de casamento com velas e flores ao pôr do sol | Marriage proposal setting with candles and flowers at sunset |
| Pinterest pin | 1000×1500 · 2:3 | Conceptual allowed (stock, commissioned, illustration or AI) | Vertical version of the hero subject with space for a short title overlay (text added in design, not baked into the hero). | `/images/articles/marriage-proposal-ideas/pin-1.jpg` | Cenário de pedido de casamento com velas e flores ao pôr do sol | Marriage proposal setting with candles and flowers at sunset |

## Wedding Anniversary Gifts by Year

_PT: Presentes de aniversário de casamento por ano_ · category `lifestyle` · folder `content/articles/anniversary-gifts-by-year/`

| Image | Size · ratio | Need | Visual description | File | Alt PT | Alt EN |
| --- | --- | --- | --- | --- | --- | --- |
| featured (hero / Discover / OG) | 1920×1080 (min 1200×675) · 16:9 | Conceptual allowed (stock, commissioned, illustration or AI) | Still life of traditional anniversary materials (paper, cotton, leather, wood, silver, gold) labelled in the article. | `/images/articles/anniversary-gifts-by-year/hero.jpg` | Presentes de aniversário de casamento em papel, algodão, couro e madeira | Anniversary gifts made of paper, cotton, leather and wood |
| Pinterest pin | 1000×1500 · 2:3 | Conceptual allowed (stock, commissioned, illustration or AI) | Vertical version of the hero subject with space for a short title overlay (text added in design, not baked into the hero). | `/images/articles/anniversary-gifts-by-year/pin-1.jpg` | Presentes de aniversário de casamento em papel, algodão, couro e madeira | Anniversary gifts made of paper, cotton, leather and wood |

## Wedding Etiquette Every Guest Should Know

_PT: Etiqueta de casamento que todos os convidados devem conhecer_ · category `lifestyle` · folder `content/articles/wedding-guest-etiquette/`

| Image | Size · ratio | Need | Visual description | File | Alt PT | Alt EN |
| --- | --- | --- | --- | --- | --- | --- |
| featured (hero / Discover / OG) | 1920×1080 (min 1200×675) · 16:9 | Conceptual allowed (stock, commissioned, illustration or AI) | Guests at a ceremony seen from behind, phones away; or a place card and RSVP card close-up. | `/images/articles/wedding-guest-etiquette/hero.jpg` | Convidados numa cerimónia de casamento vistos de costas | Wedding guests at a ceremony seen from behind |
| Pinterest pin | 1000×1500 · 2:3 | Conceptual allowed (stock, commissioned, illustration or AI) | Vertical version of the hero subject with space for a short title overlay (text added in design, not baked into the hero). | `/images/articles/wedding-guest-etiquette/pin-1.jpg` | Convidados numa cerimónia de casamento vistos de costas | Wedding guests at a ceremony seen from behind |

## Getting Married in Portugal: A Complete Guide

_PT: Casar em Portugal: o guia completo_ · category `travel` · folder `content/articles/getting-married-in-portugal/`

| Image | Size · ratio | Need | Visual description | File | Alt PT | Alt EN |
| --- | --- | --- | --- | --- | --- | --- |
| featured (hero / Discover / OG) | 1920×1080 (min 1200×675) · 16:9 | Real photo of a place (own or licensed) | Recognisable Portuguese landscape suitable for weddings (Douro vineyards, Sintra, Alentejo, Algarve coast); own photo or licensed stock. | `/images/articles/getting-married-in-portugal/hero.jpg` | Paisagem portuguesa preparada para uma cerimónia de casamento | Portuguese landscape set for a wedding ceremony |
| Pinterest pin | 1000×1500 · 2:3 | Real photo of a place (own or licensed) | Vertical version of the hero subject with space for a short title overlay (text added in design, not baked into the hero). | `/images/articles/getting-married-in-portugal/pin-1.jpg` | Paisagem portuguesa preparada para uma cerimónia de casamento | Portuguese landscape set for a wedding ceremony |

## Best Honeymoon Destinations by Month

_PT: Melhores destinos de lua de mel por mês_ · category `travel` · folder `content/articles/honeymoon-destinations-by-month/`

| Image | Size · ratio | Need | Visual description | File | Alt PT | Alt EN |
| --- | --- | --- | --- | --- | --- | --- |
| featured (hero / Discover / OG) | 1920×1080 (min 1200×675) · 16:9 | Real photo of a place (own or licensed) | Iconic destination landscape matching the guide's first featured month; licensed stock or tourism-board images with permission. | `/images/articles/honeymoon-destinations-by-month/hero.jpg` | Praia de destino de lua de mel ao fim da tarde | Honeymoon beach destination in the late afternoon |
| Pinterest pin | 1000×1500 · 2:3 | Real photo of a place (own or licensed) | Vertical version of the hero subject with space for a short title overlay (text added in design, not baked into the hero). | `/images/articles/honeymoon-destinations-by-month/pin-1.jpg` | Praia de destino de lua de mel ao fim da tarde | Honeymoon beach destination in the late afternoon |
| inline (one per month, 12) | 1600×1067 (min 1200 wide) · 3:2 | Real photo of a place (own or licensed) | Licensed photo of each destination named. | `/images/articles/honeymoon-destinations-by-month/month-<nn>-<destination>.jpg` | [Destino] em [mês] | [Destination] in [month] |

## Romantic Destinations in Europe

_PT: Destinos românticos na Europa_ · category `travel` · folder `content/articles/romantic-destinations-europe/`

| Image | Size · ratio | Need | Visual description | File | Alt PT | Alt EN |
| --- | --- | --- | --- | --- | --- | --- |
| featured (hero / Discover / OG) | 1920×1080 (min 1200×675) · 16:9 | Real photo of a place (own or licensed) | European old-town or coastal view at golden hour (e.g. a city actually featured in the article). | `/images/articles/romantic-destinations-europe/hero.jpg` | Cidade europeia ao pôr do sol vista de um miradouro | European city at sunset seen from a viewpoint |
| Pinterest pin | 1000×1500 · 2:3 | Real photo of a place (own or licensed) | Vertical version of the hero subject with space for a short title overlay (text added in design, not baked into the hero). | `/images/articles/romantic-destinations-europe/pin-1.jpg` | Cidade europeia ao pôr do sol vista de um miradouro | European city at sunset seen from a viewpoint |
| inline (one per destination) | 1600×1067 (min 1200 wide) · 3:2 | Real photo of a place (own or licensed) | Licensed photo per destination featured. | `/images/articles/romantic-destinations-europe/dest-<city>.jpg` | Vista de [cidade] | View of [city] |

## How to Plan an Affordable Honeymoon

_PT: Como planear uma lua de mel económica_ · category `travel` · folder `content/articles/affordable-honeymoon/`

| Image | Size · ratio | Need | Visual description | File | Alt PT | Alt EN |
| --- | --- | --- | --- | --- | --- | --- |
| featured (hero / Discover / OG) | 1920×1080 (min 1200×675) · 16:9 | Conceptual allowed (stock, commissioned, illustration or AI) | Travel planning flat lay: map, passports (no readable data), sunglasses, notebook with budget. | `/images/articles/affordable-honeymoon/hero.jpg` | Planeamento de viagem com mapa, passaportes e caderno de orçamento | Travel planning with a map, passports and a budget notebook |
| Pinterest pin | 1000×1500 · 2:3 | Conceptual allowed (stock, commissioned, illustration or AI) | Vertical version of the hero subject with space for a short title overlay (text added in design, not baked into the hero). | `/images/articles/affordable-honeymoon/pin-1.jpg` | Planeamento de viagem com mapa, passaportes e caderno de orçamento | Travel planning with a map, passports and a budget notebook |
