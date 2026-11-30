import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLang, langs, type Lang } from "@/i18n/config";
import { getDictionary, interpolate } from "@/i18n";
import { categoryKeys, categorySlugs, href, hubSlugs, resolveSection, resolveTool, toolKeys, toolSlugs, type CategoryKey, type ToolKey } from "@/i18n/routes";
import { tools } from "@/content/tools";
import { PageShell } from "@/components/layout/PageShell";
import { buildMetadata, type Alternates } from "@/lib/seo/metadata";
import { ARTICLES_PER_PAGE, articleParams, getArticle, getArticleTranslations, getCategoryPage, type ArticleDetail } from "@/lib/content/articles";
import { authorSlugs, getAuthor, getProduct, getProductTranslations, visibleProducts, type Author, type Product } from "@/lib/content/catalog";
import type { AdContext } from "@/components/ads/ThirdPartyScripts";
import { ArticleView } from "@/views/ArticleView";
import { CategoryView, categoryPagePath } from "@/views/CategoryView";
import { ToolView } from "@/views/ToolView";
import { ProductView } from "@/views/ProductView";
import { AuthorView } from "@/views/AuthorView";

/** Every page is generated at build time; any other URL is a real 404. */
export const dynamicParams = false;

export async function generateStaticParams({ params }: { params: { lang: string } }) {
  const lang = params.lang as Lang;
  const out: Array<{ section: string; slug: string }> = [];
  for (const k of toolKeys) out.push({ section: hubSlugs.tools[lang], slug: toolSlugs[k][lang] });
  for (const a of articleParams(lang)) out.push({ section: categorySlugs[a.category][lang], slug: a.slug });
  for (const key of categoryKeys) {
    const { total } = await getCategoryPage(lang, key, 1);
    for (let page = 2; page <= Math.ceil(total / ARTICLES_PER_PAGE); page++) {
      out.push({ section: categorySlugs[key][lang], slug: `${lang === "pt" ? "pagina" : "page"}-${page}` });
    }
  }
  for (const p of visibleProducts(lang)) out.push({ section: hubSlugs.shop[lang], slug: p.fm.slug });
  for (const a of authorSlugs()) out.push({ section: hubSlugs.authors[lang], slug: a });
  // [section] has no layout, so only `lang` is provided here: return both segments.
  return out;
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
      const alternates = Object.fromEntries(translations.map((tr) => [tr.lang, href(tr.lang, { kind: "product", slug: tr.slug })])) as Alternates;
      return { kind: "product", lang, product, alternates };
    }
    const author = await getAuthor(lang, slug);
    if (!author) notFound();
    return { kind: "author", lang, author };
  }

  const pageMatch = PAGE_PATTERN.exec(slug);
  if (pageMatch) return { kind: "categoryPage", lang, category: match.key, page: Number(pageMatch[1]) };

  const article = await getArticle(lang, slug);
  if (!article || article.category !== match.key) notFound();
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
        alternates: a.isDraft ? {} : alternates,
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
        noindex: r.product.noindex,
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
      return r.product.noindex ? null : { pageType: "product", path };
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
