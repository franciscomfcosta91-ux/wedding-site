import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { Lang } from "@/i18n/config";
import type { CategoryKey } from "@/i18n/routes";
import { createPublicClient, mediaPublicUrl } from "@/lib/supabase/public";
import type { RichNode } from "./rich-text";

export const CONTENT_TAG = "content";
export const ARTICLES_PER_PAGE = 12;

export interface MediaRef {
  url: string;
  width: number;
  height: number;
  alt: string;
  caption?: string;
  credit?: string;
}

export interface ArticleSummary {
  id: string;
  lang: Lang;
  slug: string;
  category: CategoryKey;
  title: string;
  excerpt: string;
  publishedAt: string;
  contentUpdatedAt: string | null;
  readingMinutes: number;
  image: MediaRef | null;
}

export interface Source {
  title: string;
  url?: string;
  publisher?: string;
  accessedAt?: string;
  publishedAt?: string;
  notes?: string;
}

export interface Faq {
  question: string;
  answer: string;
}

export interface ArticleDetail extends ArticleSummary {
  translationGroupId: string;
  subtitle: string | null;
  content: RichNode;
  author: { slug: string; name: string; role: string | null } | null;
  seoTitle: string | null;
  metaDescription: string | null;
  ogTitle: string | null;
  ogDescription: string | null;
  ogImage: MediaRef | null;
  canonicalUrl: string | null;
  noindex: boolean;
  hasAffiliateLinks: boolean;
  sources: Source[];
  faqs: Faq[];
  relatedToolKeys: string[];
  lastReviewedAt: string | null;
  adsDisabled: boolean;
}

type MediaRow = {
  storage_path: string;
  width: number;
  height: number;
  alt_pt: string;
  alt_en: string;
  caption_pt: string | null;
  caption_en: string | null;
  credit: string | null;
};

const SUMMARY_COLUMNS =
  "id, lang, slug, category, title, excerpt, published_at, content_updated_at, reading_minutes, image:media!articles_featured_image_id_fkey(storage_path, width, height, alt_pt, alt_en, caption_pt, caption_en, credit)";

function toMedia(row: MediaRow | null | undefined, lang: Lang): MediaRef | null {
  if (!row) return null;
  const url = mediaPublicUrl(row.storage_path);
  if (!url) return null;
  return {
    url,
    width: row.width,
    height: row.height,
    alt: lang === "pt" ? row.alt_pt : row.alt_en,
    caption: (lang === "pt" ? row.caption_pt : row.caption_en) ?? undefined,
    credit: row.credit ?? undefined,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function toSummary(row: any): ArticleSummary {
  return {
    id: row.id,
    lang: row.lang,
    slug: row.slug,
    category: row.category,
    title: row.title,
    excerpt: row.excerpt,
    publishedAt: row.published_at,
    contentUpdatedAt: row.content_updated_at,
    readingMinutes: row.reading_minutes,
    image: toMedia(row.image, row.lang),
  };
}

export async function getLatestArticles(lang: Lang, limit = 6, category?: CategoryKey): Promise<ArticleSummary[]> {
  "use cache";
  cacheTag(CONTENT_TAG);
  cacheLife("hours");
  const db = createPublicClient();
  if (!db) return [];
  let query = db.from("articles").select(SUMMARY_COLUMNS).eq("lang", lang); // RLS returns live articles only
  if (category) query = query.eq("category", category);
  const { data, error } = await query.order("published_at", { ascending: false }).limit(limit);
  if (error) throw new Error(`getLatestArticles: ${error.message}`);
  return (data ?? []).map(toSummary);
}

export async function getFeaturedArticle(lang: Lang, category?: CategoryKey): Promise<ArticleSummary | null> {
  "use cache";
  cacheTag(CONTENT_TAG);
  cacheLife("hours");
  const db = createPublicClient();
  if (!db) return null;
  let query = db.from("articles").select(SUMMARY_COLUMNS).eq("lang", lang).eq("is_featured", true);
  if (category) query = query.eq("category", category);
  const { data, error } = await query.order("published_at", { ascending: false }).limit(1);
  if (error) throw new Error(`getFeaturedArticle: ${error.message}`);
  return data?.[0] ? toSummary(data[0]) : null;
}

export async function getCategoryPage(
  lang: Lang,
  category: CategoryKey,
  page: number,
): Promise<{ articles: ArticleSummary[]; total: number }> {
  "use cache";
  cacheTag(CONTENT_TAG);
  cacheLife("hours");
  const db = createPublicClient();
  if (!db) return { articles: [], total: 0 };
  const from = (page - 1) * ARTICLES_PER_PAGE;
  const { data, error, count } = await db
    .from("articles")
    .select(SUMMARY_COLUMNS, { count: "exact" })
    .eq("lang", lang)
    .eq("category", category)
    .order("published_at", { ascending: false })
    .range(from, from + ARTICLES_PER_PAGE - 1);
  if (error) throw new Error(`getCategoryPage: ${error.message}`);
  return { articles: (data ?? []).map(toSummary), total: count ?? 0 };
}

export async function getArticle(lang: Lang, slug: string): Promise<ArticleDetail | null> {
  "use cache";
  cacheTag(CONTENT_TAG);
  cacheLife("hours");
  const db = createPublicClient();
  if (!db) return null;
  const { data: row, error } = await db
    .from("articles")
    .select(
      `${SUMMARY_COLUMNS}, translation_group_id, subtitle, content, seo_title, meta_description, og_title, og_description, canonical_url, noindex, has_affiliate_links, sources, faqs, related_tool_keys, last_reviewed_at, ads_disabled,
       og_image:media!articles_og_image_id_fkey(storage_path, width, height, alt_pt, alt_en, caption_pt, caption_en, credit),
       author:authors(slug, name, role_pt, role_en)`,
    )
    .eq("lang", lang)
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw new Error(`getArticle: ${error.message}`);
  if (!row) return null;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const r = row as any;
  return {
    ...toSummary(r),
    translationGroupId: r.translation_group_id,
    subtitle: r.subtitle,
    content: r.content,
    author: r.author
      ? { slug: r.author.slug, name: r.author.name, role: lang === "pt" ? r.author.role_pt : r.author.role_en }
      : null,
    seoTitle: r.seo_title,
    metaDescription: r.meta_description,
    ogTitle: r.og_title,
    ogDescription: r.og_description,
    ogImage: toMedia(r.og_image, lang),
    canonicalUrl: r.canonical_url,
    noindex: r.noindex,
    hasAffiliateLinks: r.has_affiliate_links,
    sources: Array.isArray(r.sources) ? r.sources : [],
    faqs: Array.isArray(r.faqs) ? r.faqs : [],
    relatedToolKeys: r.related_tool_keys ?? [],
    lastReviewedAt: r.last_reviewed_at,
    adsDisabled: r.ads_disabled,
  };
}

/** Published translations of an article (RLS hides unpublished ones). */
export async function getArticleTranslations(
  translationGroupId: string,
): Promise<Array<{ lang: Lang; slug: string; category: CategoryKey }>> {
  "use cache";
  cacheTag(CONTENT_TAG);
  cacheLife("hours");
  const db = createPublicClient();
  if (!db) return [];
  const { data, error } = await db
    .from("articles")
    .select("lang, slug, category")
    .eq("translation_group_id", translationGroupId);
  if (error) throw new Error(`getArticleTranslations: ${error.message}`);
  return data ?? [];
}

export async function getRelatedArticles(article: ArticleDetail, limit = 3): Promise<ArticleSummary[]> {
  "use cache";
  cacheTag(CONTENT_TAG);
  cacheLife("hours");
  const db = createPublicClient();
  if (!db) return [];
  const { data: manual } = await db
    .from("related_articles")
    .select(`position, related:articles!related_articles_related_id_fkey(${SUMMARY_COLUMNS})`)
    .eq("article_id", article.id)
    .order("position")
    .limit(limit);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const picked = (manual ?? []).map((m: any) => m.related).filter(Boolean).map(toSummary);
  if (picked.length >= limit) return picked;
  const latest = await getLatestArticles(article.lang, limit + picked.length + 1, article.category);
  const seen = new Set([article.id, ...picked.map((p) => p.id)]);
  return [...picked, ...latest.filter((a) => !seen.has(a.id))].slice(0, limit);
}

/** Resolve an old slug to the article's current location (for 301 redirects). */
export async function getSlugRedirect(
  lang: Lang,
  slug: string,
): Promise<{ slug: string; category: CategoryKey } | null> {
  "use cache";
  cacheTag(CONTENT_TAG);
  cacheLife("hours");
  const db = createPublicClient();
  if (!db) return null;
  const { data } = await db
    .from("article_slug_history")
    .select("article:articles(slug, category)")
    .eq("lang", lang)
    .eq("slug", slug)
    .maybeSingle();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const article = (data as any)?.article;
  return article ? { slug: article.slug, category: article.category } : null;
}

export async function getSitemapArticles(): Promise<
  Array<{ lang: Lang; slug: string; category: CategoryKey; translationGroupId: string; lastModified: string; noindex: boolean }>
> {
  "use cache";
  cacheTag(CONTENT_TAG);
  cacheLife("hours");
  const db = createPublicClient();
  if (!db) return [];
  const { data, error } = await db
    .from("articles")
    .select("lang, slug, category, translation_group_id, published_at, content_updated_at, noindex")
    .order("published_at", { ascending: false })
    .limit(10000);
  if (error) throw new Error(`getSitemapArticles: ${error.message}`);
  return (data ?? []).map((r) => ({
    lang: r.lang,
    slug: r.slug,
    category: r.category,
    translationGroupId: r.translation_group_id,
    // Meaningful update date, not every minor edit.
    lastModified: r.content_updated_at && r.content_updated_at > r.published_at ? r.content_updated_at : r.published_at,
    noindex: r.noindex,
  }));
}

export async function searchArticles(lang: Lang, query: string): Promise<ArticleSummary[]> {
  const db = createPublicClient();
  if (!db) return [];
  const terms = query
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 1)
    .slice(0, 8);
  if (terms.length === 0) return [];
  const { data, error } = await db
    .from("articles")
    .select(SUMMARY_COLUMNS)
    .eq("lang", lang)
    .textSearch("search_text", terms.map((t) => `${t}:*`).join(" & "), { config: "simple" })
    .order("published_at", { ascending: false })
    .limit(30);
  if (error) throw new Error(`searchArticles: ${error.message}`);
  return (data ?? []).map(toSummary);
}
