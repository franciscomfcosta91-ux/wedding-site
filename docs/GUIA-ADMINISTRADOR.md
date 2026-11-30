# Guia do administrador

Este guia explica como gerir o site no dia a dia. Os nomes entre aspas são os botões e menus que vê no painel.

> Funcionalidades ainda **não disponíveis** (estão no plano): assistente de IA, mudar o nome da marca e o logótipo a partir do painel, editar o texto das páginas legais a partir do painel. Por agora, estas três alterações são feitas por quem mantém o código.

## 1. Entrar no painel

1. Abra `https://o-seu-dominio/admin`.
2. Escreva o email e a palavra-passe e carregue em **"Entrar"**.
3. Abra a aplicação de autenticação no telemóvel (1Password, Google Authenticator, Authy…) e escreva o código de 6 dígitos. Na primeira vez, leia o código QR que aparece no ecrã.
4. Para sair, carregue em **"Sair"** no menu da esquerda.

Se perder o telemóvel com a aplicação de autenticação, quem tem acesso ao Supabase pode remover o fator antigo (Authentication → Users → o seu utilizador → MFA) para voltar a configurá-lo.

## 2. Artigos

### Criar um artigo
1. Menu **"Artigos"** → escolha o idioma (PT/EN) e a categoria → **"Novo artigo"**.
2. Preencha **Título**, **Resumo** e escreva o **Conteúdo**.
3. Carregue em **"Gerar do título"** para criar o endereço (slug).
4. O artigo é guardado automaticamente a cada 30 segundos. **"Guardar"** (ou Ctrl+S) guarda e cria uma versão no histórico.

### Barra do editor
Negrito, itálico, títulos (H2 para secções, H3 para subsecções), listas, citação, **Link**, tabela, **Imagem**, **Destaque**, **Bloco de afiliado**, **Produto digital**, **Ferramenta relacionada**, **Perguntas frequentes** e **Referência de fonte**. Para alterar um bloco, clique nele e carregue no lápis (**"Editar bloco selecionado"**).

### Fontes
Em **"Fontes"** → **"Adicionar fonte"**: título, endereço, entidade, data de publicação, data de consulta e nota. Use apenas fontes reais que tenha consultado.

### Pré-visualizar, publicar, agendar, despublicar
- **"Pré-visualizar"** abre o artigo tal como ficará no site (só visível para si).
- **"Publicar"** coloca o artigo no site. A lista de verificação mostra o que falta (✕ impede a publicação; ! é recomendado).
- Num artigo já publicado, marque **"Atualização relevante"** antes de **"Atualizar publicação"** quando mudar informação importante: o site passa a mostrar "Atualizado em".
- **Agendar**: escolha data e hora e carregue em **"Agendar"**. O artigo aparece sozinho até 15 minutos depois dessa hora.
- **"Despublicar"** retira-o do site e volta a rascunho. **"Arquivar"** retira-o e esconde-o das listas.

### Traduções
- **"Criar versão EN"** (ou PT) cria um rascunho independente no outro idioma, com o texto copiado para adaptar. Não é traduzido automaticamente: reveja e adapte ao mercado (preços, leis, costumes).
- Quando as duas versões estiverem prontas, **"Publicar ambas as versões"**.

### Histórico
**"Histórico de revisões"** → **"Restaurar"** numa versão antiga. O estado atual é guardado antes de restaurar.

### SEO de um artigo
Na secção **"SEO e partilha"**: título SEO, meta description (veja o contador), título e descrição para redes sociais. **"Não indexar"** só deve ser usado em casos especiais: o artigo deixa de aparecer no Google.

### Publicidade num artigo
Marque **"Sem publicidade neste artigo"** para não mostrar anúncios nesse artigo.

## 3. Imagens

1. Menu **"Imagens"** → escolha o ficheiro (JPEG, PNG, WebP ou AVIF, até 10 MB).
2. Preencha o **texto alternativo em PT e EN** (descreva o que se vê), a **licença**, o **titular dos direitos** e, se quiser, legenda e crédito.
3. **"Enviar"**.

Use só fotografias suas, compradas com licença ou com autorização escrita. Não copie imagens de outros sites, da Amazon ou do Booking.com. Imagens geradas por IA não podem ser apresentadas como fotografias de casamentos reais. Em casamentos reais, peça autorização aos noivos e evite mostrar dados pessoais.

Uma imagem usada num artigo não pode ser apagada; retire-a primeiro do artigo.

## 4. Links de afiliados

### Adicionar
1. Gere o link oficial no painel do programa (Amazon Associates ou Booking.com).
2. Menu **"Links de afiliados"** → **"Novo link"** → cole o link em **"URL de afiliado oficial"**, escolha o fornecedor e preencha nome e descrição.
3. **"Guardar"**. Se o link não for do domínio do fornecedor ou não usar `https`, é recusado.

### Reutilizar num artigo
No editor, **"Bloco de afiliado"** → **"Da biblioteca"** → escolha o link. O aviso de divulgação aparece automaticamente no artigo.

### Verificar periodicamente
Na lista, **"A verificar"** mostra os links nunca verificados ou não verificados há mais de 90 dias. Depois de confirmar que funcionam, carregue em **"Marcar verificado hoje"**.

Se recomendar um espaço ou negócio seu, escreva-o claramente no texto.

## 5. Produtos digitais

1. Crie o produto no Gumroad e copie o endereço de compra.
2. Menu **"Produtos digitais"** → abra o produto (há 6 rascunhos preparados) ou **"Novo produto"**.
3. Confirme que a descrição, os ficheiros incluídos e os requisitos correspondem **exatamente** ao ficheiro real.
4. Preencha **"Preço"** e **"Moeda"** iguais aos do Gumroad e cole o **"Link de compra externo"**.
5. Em **"Estado"**, escolha **"Publicado"** e **"Guardar"**.

Para mudar o link de compra, edite o campo e guarde. Um produto sem link de compra não pode ser publicado. Nunca mostre descontos, avaliações ou vendas fictícias.

## 6. Redirecionamentos
Menu **"Redirecionamentos"**: use quando apagar ou juntar conteúdos, ou mudar categorias. Escreva o caminho antigo (ex.: `/pt/caminho-antigo`) e o novo. Quando muda o endereço de um artigo publicado, o redirecionamento é criado sozinho.

## 7. Definições

Menu **"Definições"**:
- **Publicidade (Google AdSense)**: ID de editor (`pub-…`), ativar/desativar, anúncios automáticos, posições manuais com o ID de cada bloco, tipos de página, ferramentas e caminhos sem publicidade. Mantenha desativado até a Google aprovar o site.
- **Consentimento**: use a CMP da Google e crie a mensagem RGPD na conta AdSense → Privacidade e mensagens.
- **Analítica e verificações**: ID do Google Analytics 4 (`G-…`), códigos do Search Console, Bing e Pinterest.
- **Crawlers de IA**: os de pesquisa (aparecer em respostas de IA) e os de treino de modelos são escolhas separadas. Por omissão, a pesquisa está permitida e o treino bloqueado.
- **Identificação legal e autor**: dados reais da empresa e a sua experiência profissional verdadeira (aparecem nas páginas legais e de autor).

Carregue em **"Guardar definições"**. O site atualiza em poucos segundos.

**"Prontidão AdSense"** mostra uma lista do que falta antes de pedir aprovação. A aprovação nunca é garantida.

## 8. Saúde SEO
Menu **"Saúde SEO"**: lista links partidos, títulos e descrições duplicados, traduções em falta, imagens sem texto alternativo, páginas órfãs, conteúdo por rever e outros avisos. Clique no artigo para corrigir. É uma orientação, não uma garantia de posição no Google.

## 9. Backlog editorial
Menu **"Backlog editorial"** → **"Importar tópicos iniciais"** carrega mais de 140 temas propostos (PT e EN). Mude o estado de cada tema à medida que avança. Se tiver dados reais de uma ferramenta de palavras-chave, cole-os no formato `idioma,keyword,volume,fonte`.

## 10. Receitas e custos
Menu **"Receitas e custos"**: registe todos os meses o que vê nos relatórios do AdSense, Amazon, Booking e Gumroad, e os custos (domínio, alojamento, base de dados…). O resumo mostra o resultado por mês e por moeda.

## 11. Exportar conteúdo e cópias de segurança
Menu **"Exportar conteúdo"** → **"Descarregar JSON"** (tudo) e **"Descarregar Markdown"** (artigos). Faça-o uma vez por mês e guarde os ficheiros em dois sítios. O procedimento completo está em `docs/BACKUP.md`.

## 12. Verificações de segurança e atualizações
Quem mantém o código deve correr `npm run check -- --e2e` antes de cada atualização. O GitHub corre as mesmas verificações automaticamente e uma atualização com falhas graves não deve ser publicada. Peça para ver o relatório (as falhas aparecem classificadas como CRÍTICO, ALTO, MÉDIO, BAIXO).

## 13. O que ainda requer alteração no código
- Nome da marca, tagline e logótipo (`src/config/site.ts`, `public/brand/`)
- Texto das páginas legais (`src/content/pages.ts`)
- Texto obrigatório de divulgação da Amazon (`src/config/site.ts`)
