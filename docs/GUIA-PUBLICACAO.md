# Guia de publicação — Ivory Gazette

O site não tem painel nem login. Tudo o que aparece no site está em ficheiros na pasta `content/` do repositório GitHub. Quando uma alteração entra no ramo `main`, o Vercel publica-a automaticamente em 1–2 minutos. Se algum ficheiro tiver um erro (campo em falta, link partido, imagem inexistente), a publicação é recusada e o site continua como estava.

Pode fazer tudo de três formas: pedir ao Claude ("cria um rascunho sobre X", "publica o artigo Y"), editar diretamente no site do GitHub (botão ✏️ no ficheiro), ou no seu computador com um editor de texto.

## 1. Criar um artigo
1. Crie uma pasta em `content/articles/` com um nome curto em inglês ou português, sem acentos (ex.: `custo-casamento-portugal`).
2. Dentro dela, crie `pt.md` e, se quiser a versão inglesa, `en.md`. A pasta é o que liga as duas traduções.
3. Copie o modelo de `content/README.md` e preencha: `title`, `slug` (o endereço), `category`, `type`, `date`, `excerpt`.
   Secções: `celebrity` (Celebridades e Realeza), `style` (Moda e Beleza), `trends` (Tendências), `inspiration` (Inspiração e Decoração), `realWeddings` (Histórias Reais), `planning` (Planeamento e Orçamento), `lifestyle` (Amor e Lifestyle), `travel` (Viagens e Lua de Mel). Uma secção só aparece no site quando tem pelo menos um artigo publicado.
   Autoria: não é preciso indicar autor — todos os artigos são assinados pela "Redação Ivory Gazette" / "Ivory Gazette Editorial".
4. Deixe `status: draft` enquanto escreve.

## 2. Escrever
- `## Título de secção` e `### Subsecção`
- `**negrito**`, `*itálico*`, listas com `-`
- Tabelas com `|`
- Link para outro artigo: `[texto](article:nome-da-pasta)`; para uma ferramenta: `[texto](tool:budget)`
- Destaque: `:::callout` … `:::`
- Responda à pergunta principal logo no primeiro parágrafo.

## 3. Imagens
1. Coloque o ficheiro em `public/images/` (JPEG, PNG, WebP ou AVIF).
2. No texto: `![Descrição do que se vê](/images/pasta/ficheiro.jpg "Legenda opcional")`
3. Na imagem de destaque (`image:`) indique sempre `alt`, `width`, `height`, `credit` e `license` (ex.: "foto própria", "licença Unsplash", "autorização escrita de …").
Use só fotografias suas, licenciadas ou autorizadas. Imagens geradas por IA levam `kind: ai` (aparece um aviso no site) e não podem representar pessoas, casamentos ou produtos reais. Regras completas em `docs/MEDIA-POLICY.md`.

## 3b. Homepage e destaques
- `homepage: lead` → história de capa (só uma); `homepage: secondary` → histórias de apoio.
- `editorsPick: true` → "Escolhas da redação".
- Notícias: `type: news`, `eventDate` (data do acontecimento) e `timeSensitive: true`.
- `verificationNotes`: notas internas sobre o que foi verificado (nunca aparecem no site).

## 4. Fontes e perguntas frequentes
No cabeçalho do ficheiro, em `sources:` (título, url, entidade, data de consulta) e `faqs:` (pergunta e resposta). Use só fontes reais. As perguntas frequentes geram dados estruturados para o Google.

## 5. Links de afiliados
1. Gere o link oficial no painel da Amazon Associates ou do Booking.com.
2. Acrescente-o a `content/affiliates.yml` com um identificador (ex.: `livro-honra-amazon`), o nome em PT/EN e uma nota.
3. No artigo: bloco `::affiliate{id="livro-honra-amazon"}` ou link `[texto](affiliate:livro-honra-amazon)`.
O aviso de divulgação aparece automaticamente. Reutilize o mesmo identificador noutros artigos. Atualize `lastChecked` quando verificar o link.
Se recomendar um espaço ou negócio seu, diga-o claramente no texto.

## 6. Produtos digitais
Os 6 produtos estão em `content/products/` como rascunho. Para publicar um: crie-o no Gumroad, ajuste o texto ao ficheiro real, preencha `price`, `currency` e `checkoutUrl`, e mude para `status: published`. Para mudar o link de compra, altere `checkoutUrl`.

## 7. Pré-visualizar
- Cada pull request no GitHub cria uma pré-visualização privada no Vercel.
- Localmente: `CONTENT_PREVIEW=1 npm run dev` mostra também os rascunhos, com um aviso.

## 8. Publicar, agendar, despublicar
- **Publicar**: `status: published` e `date` de hoje → commit em `main`.
- **Agendar**: `status: published` com `date` futura. O artigo aparece na primeira publicação do site depois dessa data (qualquer commit, ou um redeploy no Vercel).
- **Atualização importante**: acrescente `updated: AAAA-MM-DD` (mostra "Atualizado em").
- **Despublicar**: volte a `status: draft`.
- **Mudar o endereço**: altere `slug` e acrescente o antigo em `redirectFrom` (redirecionamento permanente automático).

## 9. SEO de um artigo
Em `seo:` pode definir `title` (≤ 60 caracteres) e `description` (≤ 160). `noindex: true` retira o artigo do Google — use só em casos especiais.

## 10. Publicidade, consentimento e analítica
Em `src/config/settings.ts`:
- `ads.enabled` (manter `false` até a Google aprovar), `ads.publisherId` (`pub-…`), posições manuais e exclusões.
- `consent.cmp: "google"` e criar a mensagem RGPD no AdSense → Privacidade e mensagens.
- `analytics.ga4Id` (`G-…`), códigos de verificação do Search Console, Bing e Pinterest.
- `crawlers`: a pesquisa por IA está permitida; o treino de modelos está bloqueado por omissão.
- Para não mostrar anúncios num artigo: `ads: false` no cabeçalho.
Os resultados (receitas, tráfego, cliques) consultam-se nos painéis da Google, Amazon, Booking.com e Gumroad.

## 11. Marca e logótipo
Configuração em `src/config/site.ts`; logótipos em `public/brand/` (para regenerar: `scripts/brand/generate_logo.py`). O domínio é definido pela variável `NEXT_PUBLIC_SITE_URL` no Vercel.

## 11b. Pedir artigos ao Claude
Use os pedidos prontos de `docs/EDITORIAL-WORKFLOW.md` (por exemplo: "Cria um artigo bilingue original da Ivory Gazette sobre … e deixa-o em rascunho"). O plano das próximas semanas está em `docs/EDITORIAL-CALENDAR.md` e as ideias em `docs/BACKLOG.md`.

## 12. Verificações e atualizações
Antes de publicar alterações ao código, o GitHub corre automaticamente `npm run check` e mostra ✓ ou ✕ no pull request. Com ✕, não junte ao `main`. O relatório classifica os problemas como CRÍTICO, ALTO, MÉDIO e BAIXO.

## 13. Cópias de segurança
O próprio GitHub guarda todo o histórico. Veja `docs/BACKUP.md` para uma cópia mensal extra e para recuperar versões antigas.

## 14. Ideias de artigos
`docs/BACKLOG.md` tem 250 temas propostos (com título PT e EN), por prioridade; ★ marca os 30 do lançamento.
