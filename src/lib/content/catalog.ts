import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { Lang } from "@/i18n/config";
import { createPublicClient, mediaPublicUrl } from "@/lib/supabase/public";
import { CONTENT_TAG, type MediaRef } from "./articles";
import type { RichNode } from "./rich-text";

export interface Product {
  id: string;
  lang: Lang;
  slug: string;
  translationGroupId: string;
  title: string;
  excerpt: string;
  description: RichNode;
  priceLabel: string | null;
  checkoutUrl: string | null;
  fileFormat: string | null;
  seoTitle: string | null;
  metaDescription: string | null;
  cover: MediaRef | null;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function toProduct(r: any): Product {
  const cover = r.cover && mediaPublicUrl(r.cover.storage_path);
  return {
    id: r.id,
    lang: r.lang,
    slug: r.slug,
    translationGroupId: r.translation_group_id,
    title: r.title,
    excerpt: r.excerpt,
    description: r.description,
    priceLabel: r.price_label,
    checkoutUrl: r.checkout_url,
    fileFormat: r.file_format,
    seoTitle: r.seo_title,
    metaDescription: r.meta_description,
    cover: cover
      ? { url: cover, width: r.cover.width, height: r.cover.height, alt: r.lang === "pt" ? r.cover.alt_pt : r.cover.alt_en }
      : null,
  };
}

const PRODUCT_COLUMNS =
  "id, lang, slug, translation_group_id, title, excerpt, description, price_label, checkout_url, file_format, seo_title, meta_description, cover:media(storage_path, width, height, alt_pt, alt_en)";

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

export async function getProductTranslations(groupId: string): Promise<Array<{ lang: Lang; slug: string }>> {
  "use cache";
  cacheTag(CONTENT_TAG);
  cacheLife("hours");
  const db = createPublicClient();
  if (!db) return [];
  const { data } = await db.from("products").select("lang, slug").eq("translation_group_id", groupId);
  return data ?? [];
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
