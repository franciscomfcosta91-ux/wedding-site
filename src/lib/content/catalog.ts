import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { Lang } from "@/i18n/config";
import { createPublicClient, mediaPublicUrl } from "@/lib/supabase/public";
import { CONTENT_TAG, type MediaRef } from "./articles";
import type { RichNode } from "./rich-text";

import type { ProductCategory } from "./product-categories";
export { productCategories, type ProductCategory } from "./product-categories";

export interface Product {
  id: string;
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
  cover: MediaRef | null;
  previews: MediaRef[];
  publishedAt: string | null;
  updatedAt: string;
}

type MediaRow = { storage_path: string; width: number; height: number; alt_pt: string; alt_en: string };

function media(m: MediaRow | null | undefined, lang: Lang): MediaRef | null {
  const url = m && mediaPublicUrl(m.storage_path);
  return m && url ? { url, width: m.width, height: m.height, alt: lang === "pt" ? m.alt_pt : m.alt_en } : null;
}

const strings = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function toProduct(r: any): Product {
  return {
    id: r.id,
    lang: r.lang,
    slug: r.slug,
    translationGroupId: r.translation_group_id,
    title: r.title,
    excerpt: r.excerpt,
    description: r.description,
    category: r.category,
    suggestedPrice: r.suggested_price === null || r.suggested_price === undefined ? null : Number(r.suggested_price),
    currency: r.currency,
    checkoutUrl: r.checkout_url,
    checkoutProvider: r.checkout_provider ?? "gumroad",
    fileFormat: r.file_format,
    features: strings(r.features),
    includedFiles: strings(r.included_files),
    benefits: strings(r.benefits),
    compatibility: r.compatibility,
    instructions: r.instructions,
    faqs: Array.isArray(r.faqs) ? r.faqs : [],
    supportedLanguages: r.supported_languages ?? [],
    relatedToolKeys: r.related_tool_keys ?? [],
    seoTitle: r.seo_title,
    metaDescription: r.meta_description,
    cover: media(r.cover, r.lang),
    previews: ((r.previews ?? []) as Array<{ position: number; media: MediaRow }>)
      .sort((a, b) => a.position - b.position)
      .map((p) => media(p.media, r.lang))
      .filter((m): m is MediaRef => m !== null),
    publishedAt: r.published_at,
    updatedAt: r.updated_at,
  };
}

const MEDIA_COLS = "storage_path, width, height, alt_pt, alt_en";
const PRODUCT_COLUMNS = `id, lang, slug, translation_group_id, title, excerpt, description, category, suggested_price, currency, checkout_url, checkout_provider, file_format, features, included_files, benefits, compatibility, instructions, faqs, supported_languages, related_tool_keys, seo_title, meta_description, published_at, updated_at,
  cover:media!products_cover_image_id_fkey(${MEDIA_COLS}),
  previews:product_media(position, media:media(${MEDIA_COLS}))`;

export async function getProducts(lang: Lang, limit = 24): Promise<Product[]> {
  "use cache";
  cacheTag(CONTENT_TAG);
  cacheLife("hours");
  const db = createPublicClient();
  if (!db) return [];
  const { data, error } = await db
    .from("products")
    .select(PRODUCT_COLUMNS)
    .eq("lang", lang)
    .order("is_featured", { ascending: false })
    .order("display_order", { ascending: true })
    .order("published_at", { ascending: false })
    .limit(limit);
  if (error) throw new Error(`getProducts: ${error.message}`);
  return (data ?? []).map(toProduct);
}

export async function getProduct(lang: Lang, slug: string): Promise<Product | null> {
  "use cache";
  cacheTag(CONTENT_TAG);
  cacheLife("hours");
  const db = createPublicClient();
  if (!db) return null;
  const { data, error } = await db.from("products").select(PRODUCT_COLUMNS).eq("lang", lang).eq("slug", slug).maybeSingle();
  if (error) throw new Error(`getProduct: ${error.message}`);
  return data ? toProduct(data) : null;
}

/** Published products recommended for a tool (contextual, never gating the tool). */
export async function getProductsForTool(lang: Lang, toolKey: string, limit = 2): Promise<Product[]> {
  "use cache";
  cacheTag(CONTENT_TAG);
  cacheLife("hours");
  const db = createPublicClient();
  if (!db) return [];
  const { data } = await db.from("products").select(PRODUCT_COLUMNS).eq("lang", lang).contains("related_tool_keys", [toolKey]).order("display_order").limit(limit);
  return (data ?? []).map(toProduct);
}

/** Published products linked to an article. */
export async function getProductsForArticle(articleId: string, limit = 2): Promise<Product[]> {
  "use cache";
  cacheTag(CONTENT_TAG);
  cacheLife("hours");
  const db = createPublicClient();
  if (!db) return [];
  const { data } = await db.from("product_related_articles").select(`product:products(${PRODUCT_COLUMNS})`).eq("article_id", articleId).limit(limit);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (data ?? []).map((r: any) => r.product).filter(Boolean).map(toProduct);
}

export async function getRelatedProducts(productId: string, limit = 3): Promise<Product[]> {
  "use cache";
  cacheTag(CONTENT_TAG);
  cacheLife("hours");
  const db = createPublicClient();
  if (!db) return [];
  const { data } = await db.from("product_related_products").select(`product:products!product_related_products_related_id_fkey(${PRODUCT_COLUMNS})`).eq("product_id", productId).limit(limit);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (data ?? []).map((r: any) => r.product).filter(Boolean).map(toProduct);
}

export async function getProductTranslations(groupId: string): Promise<Array<{ lang: Lang; slug: string }>> {
  "use cache";
  cacheTag(CONTENT_TAG);
  cacheLife("hours");
  const db = createPublicClient();
  if (!db) return [];
  const { data } = await db.from("products").select("lang, slug").eq("translation_group_id", groupId);
  return data ?? [];
}

export async function getSitemapProducts(): Promise<Array<{ lang: Lang; slug: string; translationGroupId: string; lastModified: string }>> {
  "use cache";
  cacheTag(CONTENT_TAG);
  cacheLife("hours");
  const db = createPublicClient();
  if (!db) return [];
  const { data } = await db.from("products").select("lang, slug, translation_group_id, updated_at").not("checkout_url", "is", null).limit(5000);
  return (data ?? []).map((p) => ({ lang: p.lang, slug: p.slug, translationGroupId: p.translation_group_id, lastModified: p.updated_at }));
}

export interface Author {
  slug: string;
  name: string;
  role: string | null;
  bio: string | null;
  sameAs: string[];
}

export async function getAuthor(lang: Lang, slug: string): Promise<Author | null> {
  "use cache";
  cacheTag(CONTENT_TAG);
  cacheLife("hours");
  const db = createPublicClient();
  if (!db) return null;
  const { data } = await db.from("authors").select("slug, name, role_pt, role_en, bio_pt, bio_en, same_as").eq("slug", slug).maybeSingle();
  if (!data) return null;
  return {
    slug: data.slug,
    name: data.name,
    role: lang === "pt" ? data.role_pt : data.role_en,
    bio: lang === "pt" ? data.bio_pt : data.bio_en,
    sameAs: data.same_as ?? [],
  };
}
