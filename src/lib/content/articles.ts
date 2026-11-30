import "server-only";
import type { Lang } from "@/i18n/config";
import type { CategoryKey } from "@/i18n/routes";
import { containsAffiliateContent } from "./rich-text";
import { getLibrary, type ArticleItem } from "./repository";
import type { ArticleType, ContentImage } from "./schema";
import { siteConfig } from "@/config/site";
import { readingMinutes, type RichNode } from "./rich-text";

export const ARTICLES_PER_PAGE = 12;

export interface MediaRef {
  url: string;
  width: number;
  height: number;
  alt: string;
  caption?: string;
  credit?: string;
  kind?: "photo" | "illustration" | "ai";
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
  type: ArticleType;
  homepage: "lead" | "secondary" | null;
  editorsPick: boolean;
  eventDate: string | null;
  translationKey: string;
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
  author: { slug: string; name: string; role: string | null; isOrganization: boolean } | null;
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
  isDraft: boolean;
  tags: string[];
  market: string | null;
}

export function toMediaRef(img: ContentImage | undefined): MediaRef | null {
  if (!img) return null;
  return { url: img.src, width: img.width, height: img.height, alt: img.alt, caption: img.caption, credit: img.credit, kind: img.kind };
}

function summary(a: ArticleItem): ArticleSummary {
  return {
    id: `${a.key}:${a.lang}`,
    lang: a.lang,
    slug: a.fm.slug,
    category: a.fm.category,
    title: a.fm.title,
    excerpt: a.fm.excerpt,
    publishedAt: a.fm.date,
    contentUpdatedAt: a.fm.updated ?? null,
    readingMinutes: readingMinutes(a.doc),
    image: toMediaRef(a.fm.image),
    type: a.fm.type,
    homepage: a.fm.homepage ?? null,
    editorsPick: a.fm.editorsPick,
    eventDate: a.fm.eventDate ?? null,
    translationKey: a.key,
  };
}

function detail(a: ArticleItem): ArticleDetail {
  const lib = getLibrary();
  // Institutional authorship by default.
  const authorSlug = a.fm.author ?? siteConfig.institutionalAuthor.slug;
  const author = lib.authors[authorSlug];
  return {
    ...summary(a),
    translationGroupId: a.key,
    subtitle: a.fm.subtitle ?? null,
    content: a.doc,
    author: author
      ? { slug: authorSlug, name: typeof author.name === "string" ? author.name : author.name[a.lang], role: author.role[a.lang] ?? null, isOrganization: author.type === "organization" }
      : { slug: authorSlug, name: siteConfig.institutionalAuthor.name[a.lang], role: null, isOrganization: true },
    seoTitle: a.fm.seo.title ?? null,
    metaDescription: a.fm.seo.description ?? null,
    ogTitle: a.fm.seo.ogTitle ?? null,
    ogDescription: a.fm.seo.ogDescription ?? null,
    ogImage: toMediaRef(a.fm.seo.ogImage),
    canonicalUrl: a.fm.seo.canonical ?? null,
    // Drafts (only visible in preview mode) are never indexable.
    noindex: a.fm.seo.noindex || a.draft,
    hasAffiliateLinks: containsAffiliateContent(a.doc),
    sources: a.fm.sources,
    faqs: a.fm.faqs,
    relatedToolKeys: a.fm.tools,
    lastReviewedAt: a.fm.reviewed ?? null,
    adsDisabled: !a.fm.ads,
    isDraft: a.draft,
    tags: a.fm.tags,
    market: a.fm.market ?? null,
  };
}

/** Visible articles, newest first. */
export function visibleArticles(lang?: Lang): ArticleItem[] {
  return getLibrary()
    .articles.filter((a) => a.visible && (!lang || a.lang === lang))
    .sort((x, y) => (x.fm.date < y.fm.date ? 1 : x.fm.date > y.fm.date ? -1 : x.key.localeCompare(y.key)));
}

export async function getLatestArticles(lang: Lang, limit = 6, category?: CategoryKey): Promise<ArticleSummary[]> {
  return visibleArticles(lang).filter((a) => !category || a.fm.category === category).slice(0, limit).map(summary);
}

export async function getFeaturedArticle(lang: Lang, category?: CategoryKey): Promise<ArticleSummary | null> {
  const a = visibleArticles(lang).find((x) => x.fm.featured && (!category || x.fm.category === category));
  return a ? summary(a) : null;
}

export async function getCategoryPage(lang: Lang, category: CategoryKey, page: number): Promise<{ articles: ArticleSummary[]; total: number }> {
  const all = visibleArticles(lang).filter((a) => a.fm.category === category);
  const from = (page - 1) * ARTICLES_PER_PAGE;
  return { articles: all.slice(from, from + ARTICLES_PER_PAGE).map(summary), total: all.length };
}

export async function getArticle(lang: Lang, slug: string): Promise<ArticleDetail | null> {
  const a = visibleArticles(lang).find((x) => x.fm.slug === slug);
  return a ? detail(a) : null;
}

/** Visible translations of an article (same folder). */
export async function getArticleTranslations(key: string): Promise<Array<{ lang: Lang; slug: string; category: CategoryKey }>> {
  return visibleArticles()
    .filter((a) => a.key === key)
    .map((a) => ({ lang: a.lang, slug: a.fm.slug, category: a.fm.category }));
}

export async function getRelatedArticles(article: ArticleDetail, limit = 3): Promise<ArticleSummary[]> {
  const own = visibleArticles(article.lang).find((a) => a.key === article.translationGroupId);
  const picked = (own?.fm.related ?? [])
    .map((k) => visibleArticles(article.lang).find((a) => a.key === k))
    .filter((a): a is ArticleItem => Boolean(a));
  const seen = new Set([article.translationGroupId, ...picked.map((p) => p.key)]);
  const fill = visibleArticles(article.lang).filter((a) => a.fm.category === article.category && !seen.has(a.key));
  return [...picked, ...fill].slice(0, limit).map(summary);
}

export async function getSitemapArticles(): Promise<
  Array<{ lang: Lang; slug: string; category: CategoryKey; translationGroupId: string; lastModified: string; noindex: boolean }>
> {
  return visibleArticles()
    .filter((a) => !a.draft)
    .map((a) => ({
      lang: a.lang,
      slug: a.fm.slug,
      category: a.fm.category,
      translationGroupId: a.key,
      lastModified: a.fm.updated && a.fm.updated > a.fm.date ? a.fm.updated : a.fm.date,
      noindex: a.fm.seo.noindex,
    }));
}

/** All visible article params for static generation. */
export function articleParams(lang: Lang): Array<{ category: CategoryKey; slug: string }> {
  return visibleArticles(lang).map((a) => ({ category: a.fm.category, slug: a.fm.slug }));
}

/** Curated homepage selections (from front matter only — never popularity data). */
export async function getHomepageSelection(lang: Lang): Promise<{ lead: ArticleSummary | null; secondary: ArticleSummary[]; editorsPicks: ArticleSummary[] }> {
  const all = visibleArticles(lang).filter((a) => !a.draft || process.env.CONTENT_PREVIEW === "1");
  const leadItem = all.find((a) => a.fm.homepage === "lead") ?? all.find((a) => a.fm.featured) ?? null;
  const secondary = all.filter((a) => a.fm.homepage === "secondary" && a.key !== leadItem?.key).slice(0, 4);
  const editorsPicks = all.filter((a) => a.fm.editorsPick).slice(0, 4);
  return { lead: leadItem ? summary(leadItem) : null, secondary: secondary.map(summary), editorsPicks: editorsPicks.map(summary) };
}

/** Categories with at least one visible article in this language (only these are public). */
export function activeCategories(lang: Lang): CategoryKey[] {
  const used = new Set(visibleArticles(lang).map((a) => a.fm.category));
  return (Object.keys(siteCategoriesOrder) as CategoryKey[]).filter((k) => used.has(k));
}

import { categoryKeys } from "@/i18n/routes";
const siteCategoriesOrder = Object.fromEntries(categoryKeys.map((k, i) => [k, i])) as Record<CategoryKey, number>;
