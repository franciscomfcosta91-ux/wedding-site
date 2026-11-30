import "server-only";
import { notFound } from "next/navigation";
import type { requireAdmin } from "@/lib/auth/dal";
import { mediaPublicUrl } from "@/lib/supabase/public";
import { href } from "@/i18n/routes";
import type { EditorData } from "@/components/admin/ArticleEditor";
import type { ArticleDetail } from "@/lib/content/articles";

type Db = Awaited<ReturnType<typeof requireAdmin>>["supabase"];

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function loadArticleRow(db: Db, id: string) {
  if (!UUID.test(id)) notFound();
  const { data } = await db.from("articles").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  return data;
}

export async function loadEditorData(db: Db, id: string): Promise<EditorData> {
  const row = await loadArticleRow(db, id);
  const [sibling, authors, tags, media, affiliates, products, others, tagLinks, relLinks, affLinks] = await Promise.all([
    db.from("articles").select("id, lang, status, title").eq("translation_group_id", row.translation_group_id).neq("id", id).maybeSingle(),
    db.from("authors").select("id, name").order("name"),
    db.from("tags").select("id, name").eq("lang", row.lang).order("name"),
    db.from("media").select("id, storage_path, alt_pt, alt_en, caption_pt, caption_en, credit, width, height").order("created_at", { ascending: false }).limit(500),
    db.from("affiliate_links").select("id, internal_label, provider, affiliate_url, item_name, description_pt, description_en").eq("is_active", true).order("internal_label"),
    db.from("products").select("slug, title").eq("lang", row.lang).order("title"),
    db.from("articles").select("id, title").eq("lang", row.lang).neq("id", id).neq("status", "archived").order("updated_at", { ascending: false }).limit(300),
    db.from("article_tags").select("tag_id").eq("article_id", id),
    db.from("related_articles").select("related_id").eq("article_id", id).order("position"),
    db.from("article_affiliate_links").select("affiliate_link_id").eq("article_id", id),
  ]);
  const isPt = row.lang === "pt";
  return {
    article: {
      id: row.id,
      expectedUpdatedAt: row.updated_at,
      lang: row.lang,
      slug: row.slug,
      category: row.category,
      title: row.title,
      subtitle: row.subtitle,
      excerpt: row.excerpt,
      content: row.content,
      authorId: row.author_id,
      featuredImageId: row.featured_image_id,
      seoTitle: row.seo_title,
      metaDescription: row.meta_description,
      ogTitle: row.og_title,
      ogDescription: row.og_description,
      ogImageId: row.og_image_id,
      canonicalUrl: row.canonical_url,
      noindex: row.noindex,
      isFeatured: row.is_featured,
      adsDisabled: row.ads_disabled,
      needsReview: row.needs_review,
      sources: row.sources ?? [],
      faqs: row.faqs ?? [],
      relatedToolKeys: row.related_tool_keys ?? [],
      tagIds: (tagLinks.data ?? []).map((t) => t.tag_id),
      relatedArticleIds: (relLinks.data ?? []).map((r) => r.related_id),
      affiliateLinkIds: (affLinks.data ?? []).map((r) => r.affiliate_link_id),
      status: row.status,
      publishedAt: row.published_at,
      translationGroupId: row.translation_group_id,
      lastReviewedAt: row.last_reviewed_at,
    },
    publicUrl: href(row.lang, { kind: "article", category: row.category, slug: row.slug }),
    sibling: sibling.data ?? null,
    authors: authors.data ?? [],
    tags: tags.data ?? [],
    media: (media.data ?? []).map((m) => ({
      id: m.id,
      url: mediaPublicUrl(m.storage_path) ?? "",
      alt: isPt ? m.alt_pt : m.alt_en,
      caption: isPt ? m.caption_pt : m.caption_en,
      credit: m.credit,
      width: m.width,
      height: m.height,
    })),
    affiliates: (affiliates.data ?? []).map((x) => ({
      id: x.id,
      label: `${x.internal_label} (${x.provider})`,
      provider: x.provider,
      url: x.affiliate_url,
      itemName: x.item_name,
      note: (isPt ? x.description_pt : x.description_en) ?? "",
    })),
    products: products.data ?? [],
    otherArticles: others.data ?? [],
  };
}

/** Build the public ArticleDetail shape from a draft row, for previews. */
export async function previewDetail(db: Db, id: string): Promise<ArticleDetail> {
  const row = await loadArticleRow(db, id);
  const [{ data: author }, { data: image }] = await Promise.all([
    row.author_id ? db.from("authors").select("slug, name, role_pt, role_en").eq("id", row.author_id).maybeSingle() : Promise.resolve({ data: null }),
    row.featured_image_id ? db.from("media").select("*").eq("id", row.featured_image_id).maybeSingle() : Promise.resolve({ data: null }),
  ]);
  const isPt = row.lang === "pt";
  const img = image && mediaPublicUrl(image.storage_path);
  return {
    id: row.id,
    lang: row.lang,
    slug: row.slug,
    category: row.category,
    title: row.title,
    excerpt: row.excerpt,
    publishedAt: row.published_at ?? new Date().toISOString(),
    contentUpdatedAt: row.content_updated_at,
    readingMinutes: row.reading_minutes,
    image: img ? { url: img, width: image.width, height: image.height, alt: isPt ? image.alt_pt : image.alt_en, caption: (isPt ? image.caption_pt : image.caption_en) ?? undefined, credit: image.credit ?? undefined } : null,
    translationGroupId: row.translation_group_id,
    subtitle: row.subtitle,
    content: row.content,
    author: author ? { slug: author.slug, name: author.name, role: isPt ? author.role_pt : author.role_en } : null,
    seoTitle: row.seo_title,
    metaDescription: row.meta_description,
    ogTitle: row.og_title,
    ogDescription: row.og_description,
    ogImage: null,
    canonicalUrl: row.canonical_url,
    noindex: true,
    hasAffiliateLinks: row.has_affiliate_links,
    sources: row.sources ?? [],
    faqs: row.faqs ?? [],
    relatedToolKeys: row.related_tool_keys ?? [],
    lastReviewedAt: row.last_reviewed_at,
    adsDisabled: true,
  };
}
