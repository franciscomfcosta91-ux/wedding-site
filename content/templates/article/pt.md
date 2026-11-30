---
# ─────────────────────────────────────────────────────────────────────────
# MODELO — versão portuguesa (pt-PT). Copiar a pasta inteira para
# content/articles/<chave-em-ingles>/ e substituir todos os valores.
# Este ficheiro NÃO é publicado (content/templates/ não é lido pelo site).
# Guia completo: docs/ARTICLE-INTEGRATION.md
# ─────────────────────────────────────────────────────────────────────────

# ── Obrigatórios ──
title: "Título exato e sem clickbait"           # ≤ 200 caracteres
slug: titulo-exato-sem-clickbait                 # URL em português: minúsculas, dígitos, hífenes
category: planning                               # celebrity | style | trends | inspiration | realWeddings | planning | lifestyle | travel
status: draft                                    # draft até à revisão final; published só com aprovação
date: 2027-01-15                                 # data REAL de publicação (futura = só aparece no deploy depois dessa data)
excerpt: Resumo de uma ou duas frases que responde diretamente à pergunta do leitor.

# ── Recomendados ──
type: guide                                      # news | celebrity | feature | trend | style | inspiration | realWedding | guide | roundup | travel | opinion | reference
subtitle: Uma frase que acrescenta contexto ao título.
tags: [palavra-chave, tema]
market: Portugal                                 # mercado a que preços/leis se referem (se aplicável)
image:
  src: /images/articles/chave-do-artigo/hero.jpg # ficheiro em public/images/
  alt: Descrição objetiva do que se vê na imagem
  width: 1920                                    # ≥ 1200 px; ideal 1920×1080 (16:9)
  height: 1080
  caption: Legenda opcional.
  credit: "Foto: Nome do autor / agência"
  license: "Licença Unsplash"                    # OBRIGATÓRIO: foto própria / licença / autorização escrita
  source: https://exemplo.com/pagina-da-licenca  # página da licença ou press kit
  kind: photo                                    # photo | illustration | ai (imagens IA são identificadas na página)
seo:
  title: "Título SEO (≤ 60 caracteres)"         # máx. 70
  description: Meta descrição fiel ao conteúdo, com 140 a 160 caracteres, sem promessas que o artigo não cumpre.   # máx. 170
sources:
  - title: Título da fonte verificada
    url: https://exemplo.com/fonte
    publisher: Entidade responsável
    publishedAt: 2026-11-20
    accessedAt: 2026-11-30
    notes: O que esta fonte confirma.

# ── Opcionais ──
updated: 2027-01-20                              # só para alterações SIGNIFICATIVAS (apagar se não houver)
reviewed: 2027-01-20                             # última revisão de factos/preços
author: redacao                                  # omitir = "Redação Ivory Gazette"
homepage: secondary                              # lead (capa) | secondary; apagar se não for para a homepage
editorsPick: false
featured: false                                  # destaque na própria secção
eventDate: 2026-11-14                            # notícias/celebridades: data do acontecimento
timeSensitive: false                             # true para notícias a rever mais cedo
ads: true                                        # false = sem anúncios neste artigo
verificationNotes: >-
  INTERNO (nunca publicado). O que foi verificado, como e por quem; o que falta confirmar;
  direitos das imagens; data em que o dossier foi preparado.
faqs:
  - question: Pergunta real que os leitores fazem?
    answer: Resposta curta, direta e verificável.
related: [outra-chave-de-artigo]                 # chaves de pastas de artigos publicados nesta língua
tools: [budget, checklist]                       # budget | costPerGuest | drinks | gift | checklist | timeline
products: []                                     # chaves de produtos publicados
redirectFrom: []                                 # slugs antigos (gera redirecionamentos 301)
pins:                                            # Pinterest (não aparece na página); 1000×1500 (2:3)
  - title: Título do pin
    description: Descrição do pin com palavras-chave naturais.
    image:
      src: /images/articles/chave-do-artigo/pin-1.jpg
      alt: Descrição do pin
      width: 1000
      height: 1500
      license: "Imagem própria"
      kind: illustration
---

Parágrafo de abertura que responde à pergunta principal logo nas primeiras frases.

## Primeira secção

Texto com [link para outro artigo](article:outra-chave-de-artigo), [ferramenta](tool:budget) e
[produto](product:chave-do-produto). Links de afiliado só com IDs de `content/affiliates.yml`:
[produto recomendado](affiliate:id-do-afiliado).

| Coluna | Valor |
|---|---|
| Exemplo | Dado verificado |

![Texto alternativo da imagem](/images/articles/chave-do-artigo/detalhe.jpg "Legenda opcional")

::tool{key="budget"}

:::callout
Nota importante para o leitor.
:::

## Fontes e contexto

As fontes listadas no cabeçalho aparecem automaticamente no fim do artigo.
