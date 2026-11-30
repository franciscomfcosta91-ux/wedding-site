import "server-only";
import type { Lang } from "@/i18n/config";
import type { RichNode } from "./rich-text";
import { toMediaRef, type MediaRef } from "./articles";
import { getLibrary, type ProductItem } from "./repository";
import type { ProductCategory } from "./product-categories";

export { productCategories, type ProductCategory } from "./product-categories";

export interface Product {
  id: string;
  key: string;
  lang: Lang;
  slug: string;
  translationGroupId: string;
  title: string;
  excerpt: string;
  description: RichNode;
  category: ProductCategory | null;
  suggestedPrice: number | null;
  currency: "EUR" | "GBP" | "USD" | null;
  checkoutUrl: string | null;
  checkoutProvider: string;
  fileFormat: string | null;
  features: string[];
  includedFiles: string[];
  benefits: string[];
  compatibility: string | null;
  instructions: string | null;
  faqs: Array<{ question: string; answer: string }>;
  supportedLanguages: string[];
  relatedToolKeys: string[];
  seoTitle: string | null;
  metaDescription: string | null;
  noindex: boolean;
  cover: MediaRef | null;
  previews: MediaRef[];
  publishedAt: string | null;
  updatedAt: string;
  isDraft: boolean;
}

function toProduct(p: ProductItem): Product {
  const fm = p.fm;
  return {
    id: `${p.key}:${p.lang}`,
    key: p.key,
    lang: p.lang,
    slug: fm.slug,
    translationGroupId: p.key,
    title: fm.title,
    excerpt: fm.excerpt,
    description: p.doc,
    category: fm.category,
    suggestedPrice: fm.price ?? null,
    currency: fm.currency ?? null,
    checkoutUrl: fm.checkoutUrl ?? null,
    checkoutProvider: fm.checkoutProvider,
    fileFormat: fm.format ?? null,
    features: fm.features,
    includedFiles: fm.includedFiles,
    benefits: fm.benefits,
    compatibility: fm.compatibility ?? null,
    instructions: fm.instructions ?? null,
    faqs: fm.faqs,
    supportedLanguages: fm.languages,
    relatedToolKeys: fm.tools,
    seoTitle: fm.seo.title ?? null,
    metaDescription: fm.seo.description ?? null,
    noindex: fm.seo.noindex || p.draft,
    cover: toMediaRef(fm.cover),
    previews: fm.previews.map((i) => toMediaRef(i)!),
    publishedAt: fm.date,
    updatedAt: fm.date,
    isDraft: p.draft,
  };
}

export function visibleProducts(lang?: Lang): ProductItem[] {
  return getLibrary()
    .products.filter((p) => p.visible && (!lang || p.lang === lang))
    .sort((a, b) => Number(b.fm.featured) - Number(a.fm.featured) || a.fm.order - b.fm.order || a.key.localeCompare(b.key));
}

export async function getProducts(lang: Lang, limit = 24): Promise<Product[]> {
  return visibleProducts(lang).slice(0, limit).map(toProduct);
}

export async function getProduct(lang: Lang, slug: string): Promise<Product | null> {
  const p = visibleProducts(lang).find((x) => x.fm.slug === slug);
  return p ? toProduct(p) : null;
}

/** Contextual product suggestion for a tool (never gates the tool). */
export async function getProductsForTool(lang: Lang, toolKey: string, limit = 2): Promise<Product[]> {
  return visibleProducts(lang).filter((p) => (p.fm.tools as string[]).includes(toolKey)).slice(0, limit).map(toProduct);
}

/** Products linked from an article's front matter or listing the article. */
export async function getProductsForArticle(articleId: string, limit = 2): Promise<Product[]> {
  const [key, lang] = articleId.split(":") as [string, Lang];
  const article = getLibrary().articles.find((a) => a.key === key && a.lang === lang);
  const keys = new Set(article?.fm.products ?? []);
  return visibleProducts(lang)
    .filter((p) => keys.has(p.key) || p.fm.articles.includes(key))
    .slice(0, limit)
    .map(toProduct);
}

export async function getRelatedProducts(productId: string, limit = 3): Promise<Product[]> {
  const [key, lang] = productId.split(":") as [string, Lang];
  const own = visibleProducts(lang).find((p) => p.key === key);
  return (own?.fm.relatedProducts ?? [])
    .map((k) => visibleProducts(lang).find((p) => p.key === k))
    .filter((p): p is ProductItem => Boolean(p))
    .slice(0, limit)
    .map(toProduct);
}

export async function getProductTranslations(key: string): Promise<Array<{ lang: Lang; slug: string }>> {
  return visibleProducts().filter((p) => p.key === key).map((p) => ({ lang: p.lang, slug: p.fm.slug }));
}

export async function getSitemapProducts(): Promise<Array<{ lang: Lang; slug: string; translationGroupId: string; lastModified: string }>> {
  return visibleProducts()
    .filter((p) => !p.draft && !p.fm.seo.noindex)
    .map((p) => ({ lang: p.lang, slug: p.fm.slug, translationGroupId: p.key, lastModified: p.fm.date }));
}

export interface Author {
  slug: string;
  name: string;
  role: string | null;
  bio: string | null;
  sameAs: string[];
  isOrganization: boolean;
}

export async function getAuthor(lang: Lang, slug: string): Promise<Author | null> {
  const a = getLibrary().authors[slug];
  return a ? { slug, name: typeof a.name === "string" ? a.name : a.name[lang], role: a.role[lang] ?? null, bio: a.bio[lang] ?? null, sameAs: a.sameAs, isOrganization: a.type === "organization" } : null;
}

export function authorSlugs(): string[] {
  return Object.keys(getLibrary().authors);
}
