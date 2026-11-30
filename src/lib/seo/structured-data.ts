/**
 * Typed JSON-LD builders. Every value comes from visible page content or the
 * brand configuration: no ratings, reviews, availability, prices or people
 * are ever invented.
 */
import { siteConfig } from "@/config/site";
import { href } from "@/i18n/routes";
import { langMeta, type Lang } from "@/i18n/config";
import type { Product } from "@/lib/content/catalog";
import type { ArticleDetail } from "@/lib/content/articles";
import { absoluteUrl } from "./metadata";

type Json = Record<string, unknown>;

function socialProfiles(): string[] {
  // Only real, configured profile URLs.
  return Object.values(siteConfig.social).filter((u): u is string => typeof u === "string" && u.startsWith("https://"));
}

export function publisherJsonLd(): Json {
  return {
    "@type": "Organization",
    "@id": `${siteConfig.siteUrl}/#organization`,
    name: siteConfig.brandName,
    url: siteConfig.siteUrl,
    logo: { "@type": "ImageObject", url: absoluteUrl(siteConfig.logo.monogram.src), width: siteConfig.logo.monogram.width, height: siteConfig.logo.monogram.height },
  };
}

export function organizationJsonLd(): Json {
  const sameAs = socialProfiles();
  return {
    "@context": "https://schema.org",
    ...publisherJsonLd(),
    description: siteConfig.institutionalDescription.en,
    slogan: siteConfig.tagline.en,
    ...(sameAs.length ? { sameAs } : {}),
  };
}

export function websiteJsonLd(lang: Lang): Json {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteConfig.siteUrl}/${lang}#website`,
    name: siteConfig.brandName,
    url: absoluteUrl(`/${lang}`),
    inLanguage: langMeta[lang].htmlLang,
    description: siteConfig.editorialDescription[lang],
    publisher: { "@id": `${siteConfig.siteUrl}/#organization` },
    potentialAction: {
      "@type": "SearchAction",
      target: `${absoluteUrl(href(lang, { kind: "page", key: "search" }))}?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
}

/** NewsArticle only for genuine news coverage; Article otherwise. */
export function articleJsonLd(a: ArticleDetail, url: string): Json {
  const modified = a.contentUpdatedAt && a.contentUpdatedAt > a.publishedAt ? a.contentUpdatedAt : a.publishedAt;
  const authorUrl = a.author ? absoluteUrl(href(a.lang, { kind: "author", slug: a.author.slug })) : undefined;
  return {
    "@context": "https://schema.org",
    "@type": a.type === "news" ? "NewsArticle" : "Article",
    headline: a.title,
    description: a.metaDescription ?? a.excerpt,
    inLanguage: langMeta[a.lang].htmlLang,
    datePublished: a.publishedAt,
    dateModified: modified,
    mainEntityOfPage: absoluteUrl(url),
    image: a.image ? [absoluteUrl(a.image.url)] : undefined,
    articleSection: a.category,
    keywords: a.tags.length ? a.tags.join(", ") : undefined,
    author: a.author
      ? { "@type": a.author.isOrganization ? "Organization" : "Person", name: a.author.name, url: authorUrl }
      : publisherJsonLd(),
    publisher: publisherJsonLd(),
  };
}

export function productJsonLd(p: Product, url: string, checkoutUrl: string): Json {
  const data: Json = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.title,
    description: p.metaDescription ?? p.excerpt,
    url,
    image: p.cover ? [absoluteUrl(p.cover.url)] : undefined,
    brand: { "@type": "Brand", name: siteConfig.brandName },
  };
  // Offer only with a real price, currency and a validated checkout URL.
  if (p.suggestedPrice !== null && p.currency) {
    data.offers = { "@type": "Offer", price: p.suggestedPrice.toFixed(2), priceCurrency: p.currency, url: checkoutUrl };
  }
  return data;
}
