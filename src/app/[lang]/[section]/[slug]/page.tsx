import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { isLang, langs, type Lang } from "@/i18n/config";
import { getDictionary, interpolate } from "@/i18n";
import {
  href,
  resolveSection,
  resolveTool,
  toolKeys,
  toolSlugs,
  type CategoryKey,
  type ToolKey,
} from "@/i18n/routes";
import { tools } from "@/content/tools";
import { PageShell } from "@/components/layout/PageShell";
import { buildMetadata, type Alternates } from "@/lib/seo/metadata";
import {
  ARTICLES_PER_PAGE,
  getArticle,
  getArticleTranslations,
  getCategoryPage,
  getSitemapArticles,
  getSlugRedirect,
  type ArticleDetail,
} from "@/lib/content/articles";
import { getAuthor, getProduct, getProductTranslations, type Author, type Product } from "@/lib/content/catalog";
import { ArticleView } from "@/views/ArticleView";
import { CategoryView, categoryPagePath } from "@/views/CategoryView";
import { ToolView } from "@/views/ToolView";
import { ProductView } from "@/views/ProductView";
import { AuthorView } from "@/views/AuthorView";
import type { AdContext } from "@/components/ads/ThirdPartyScripts";

/**
 * Prerender every tool and every published article known at build time.
 * Cache Components requires at least one entry per parent segment, so
 * sections without known children get a placeholder that resolves to 404;
 * articles published later are rendered on first request and then cached.
 */
const PLACEHOLDER = [{ slug: "__placeholder__" }];

/**
 * Articles published after the build are rendered on first request. Blocking
 * (instead of streaming) keeps full HTML and correct 404/301 status codes for
 * crawlers; the result is then cached like any prerendered page.
 */
export const instant = false;

export async function generateStaticParams({ params }: { params: { lang: string; section: string } }) {
  const { lang, section } = params;
  if (!isLang(lang)) return PLACEHOLDER;
  const match = resolveSection(lang, section);
  if (match?.kind === "hub" && match.key === "tools") {
    return toolKeys.map((k) => ({ slug: toolSlugs[k][lang] }));
  }
  if (match?.kind === "category") {
    const articles = await getSitemapArticles();
    const slugs = articles.filter((a) => a.lang === lang && a.category === match.key).map((a) => ({ slug: a.slug }));
    return slugs.length > 0 ? slugs : PLACEHOLDER;
  }
  return PLACEHOLDER;
}

const PAGE_PATTERN = /^(?:pagina|page)-(\d{1,4})$/;

type Resolved =
  | { kind: "tool"; lang: Lang; key: ToolKey }
  | { kind: "article"; lang: Lang; article: ArticleDetail; alternates: Alternates }
  | { kind: "categoryPage"; lang: Lang; category: CategoryKey; page: number }
  | { kind: "product"; lang: Lang; product: Product; alternates: Alternates }
  | { kind: "author"; lang: Lang; author: Author };

async function resolve(params: Promise<{ lang: string; section: string; slug: string }>): Promise<Resolved> {
  const { lang, section, slug } = await params;
  if (!isLang(lang)) notFound();
  const match = resolveSection(lang, section);
  if (!match || match.kind === "page") notFound();

  if (match.kind === "hub") {
    if (match.key === "tools") {
      const key = resolveTool(lang, slug);
      if (!key) notFound();
      return { kind: "tool", lang, key };
    }
    if (match.key === "shop") {
      const product = await getProduct(lang, slug);
      if (!product) notFound();
      const translations = await getProductTranslations(product.translationGroupId);
      const alternates = Object.fromEntries(
        translations.map((tr) => [tr.lang, href(tr.lang, { kind: "product", slug: tr.slug })]),
      ) as Alternates;
      return { kind: "product", lang, product, alternates };
    }
    const author = await getAuthor(lang, slug);
    if (!author) notFound();
    return { kind: "author", lang, author };
  }

  // Category section: paginated listing or an article.
  const pageMatch = PAGE_PATTERN.exec(slug);
  if (pageMatch) {
    const page = Number(pageMatch[1]);
    const expectedPrefix = lang === "pt" ? "pagina" : "page";
    if (page < 2 || !slug.startsWith(expectedPrefix)) notFound();
    const { total } = await getCategoryPage(lang, match.key, page);
    if (page > Math.ceil(total / ARTICLES_PER_PAGE)) notFound();
    return { kind: "categoryPage", lang, category: match.key, page };
  }

  const article = await getArticle(lang, slug);
  if (!article) {
    const moved = await getSlugRedirect(lang, slug);
    if (moved) permanentRedirect(href(lang, { kind: "article", category: moved.category, slug: moved.slug }));
    notFound();
  }
  if (article.category !== match.key) {
    permanentRedirect(href(lang, { kind: "article", category: article.category, slug: article.slug }));
  }
  const translations = await getArticleTranslations(article.translationGroupId);
  const alternates = Object.fromEntries(
    translations.map((tr) => [tr.lang, href(tr.lang, { kind: "article", category: tr.category, slug: tr.slug })]),
  ) as Alternates;
  return { kind: "article", lang, article, alternates };
}

function shellAlternates(r: Resolved): Alternates {
  switch (r.kind) {
    case "tool":
      return Object.fromEntries(langs.map((l) => [l, href(l, { kind: "tool", key: r.key })])) as Alternates;
    case "article":
    case "product":
      return r.alternates;
    case "categoryPage":
      return { [r.lang]: categoryPagePath(r.lang, r.category, r.page) };
    case "author":
      return Object.fromEntries(langs.map((l) => [l, href(l, { kind: "author", slug: r.author.slug })])) as Alternates;
  }
}

export async function generateMetadata({ params }: PageProps<"/[lang]/[section]/[slug]">): Promise<Metadata> {
  const r = await resolve(params);
  const t = getDictionary(r.lang);
  const alternates = shellAlternates(r);
  switch (r.kind) {
    case "tool": {
      const copy = tools[r.key].copy[r.lang];
      return buildMetadata({ lang: r.lang, title: copy.title, description: copy.metaDescription, path: alternates[r.lang]!, alternates });
    }
    case "article": {
      const a = r.article;
      return buildMetadata({
        lang: r.lang,
        title: a.seoTitle || a.title,
        description: a.metaDescription || a.excerpt,
        path: alternates[r.lang]!,
        alternates,
        noindex: a.noindex,
        canonicalOverride: a.canonicalUrl,
        image: a.ogImage ?? a.image,
        type: "article",
        publishedTime: a.publishedAt,
        modifiedTime: a.contentUpdatedAt ?? a.publishedAt,
        ogTitle: a.ogTitle,
        ogDescription: a.ogDescription,
      });
    }
    case "categoryPage":
      return buildMetadata({
        lang: r.lang,
        title: `${t.nav[r.category]} — ${interpolate(t.category.page, { page: r.page })}`,
        description: t.categoryDescriptions[r.category],
        path: alternates[r.lang]!,
        // Paginated pages are self-canonical; translations paginate differently.
        alternates: {},
      });
    case "product":
      return buildMetadata({
        lang: r.lang,
        title: r.product.seoTitle || r.product.title,
        description: r.product.metaDescription || r.product.excerpt,
        path: alternates[r.lang]!,
        alternates,
        image: r.product.cover,
      });
    case "author":
      return buildMetadata({
        lang: r.lang,
        title: r.author.name,
        description: r.author.bio?.slice(0, 160) ?? r.author.name,
        path: alternates[r.lang]!,
        alternates,
      });
  }
}

function adContext(r: Resolved): AdContext | null {
  const path = r.kind === "categoryPage" ? categoryPagePath(r.lang, r.category, r.page) : shellAlternates(r)[r.lang];
  if (!path) return null;
  switch (r.kind) {
    case "tool":
      return { pageType: "tool", path, toolKey: r.key };
    case "article":
      return r.article.noindex ? null : { pageType: "article", path, articleAdsDisabled: r.article.adsDisabled };
    case "categoryPage":
      return { pageType: "category", path };
    case "product":
      return { pageType: "product", path };
    default:
      return null;
  }
}

export default async function DetailPage({ params }: PageProps<"/[lang]/[section]/[slug]">) {
  const r = await resolve(params);
  const ad = adContext(r);
  return (
    <PageShell lang={r.lang} alternates={shellAlternates(r)} ad={ad}>
      {r.kind === "tool" && <ToolView lang={r.lang} toolKey={r.key} ad={ad} />}
      {r.kind === "article" && <ArticleView lang={r.lang} article={r.article} ad={ad} />}
      {r.kind === "categoryPage" && <CategoryView lang={r.lang} category={r.category} page={r.page} ad={ad} />}
      {r.kind === "product" && <ProductView lang={r.lang} product={r.product} />}
      {r.kind === "author" && <AuthorView lang={r.lang} author={r.author} />}
    </PageShell>
  );
}
