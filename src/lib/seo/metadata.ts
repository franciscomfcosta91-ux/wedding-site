import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { langMeta, langs, type Lang } from "@/i18n/config";

export type Alternates = Partial<Record<Lang, string>>;

export function absoluteUrl(path: string): string {
  return `${siteConfig.siteUrl}${path === "/" ? "" : path}` || siteConfig.siteUrl;
}

/**
 * hreflang map for equivalent PUBLISHED pages only. x-default points to the
 * root language selector for the homepage, otherwise to the default-language
 * version when it exists.
 */
export function buildLanguageAlternates(alternates: Alternates, isHome = false): Record<string, string> {
  const languages: Record<string, string> = {};
  for (const l of langs) {
    const path = alternates[l];
    if (path) languages[langMeta[l].hreflang] = absoluteUrl(path);
  }
  if (Object.keys(languages).length === 0) return languages;
  if (isHome) languages["x-default"] = absoluteUrl("/");
  else if (alternates.pt) languages["x-default"] = absoluteUrl(alternates.pt);
  else if (alternates.en) languages["x-default"] = absoluteUrl(alternates.en);
  return languages;
}

interface PageMetaInput {
  lang: Lang;
  title: string;
  description: string;
  /** Path of this page (self-referencing canonical). */
  path: string;
  alternates: Alternates;
  isHome?: boolean;
  noindex?: boolean;
  canonicalOverride?: string | null;
  image?: { url: string; width?: number; height?: number; alt?: string } | null;
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
  ogTitle?: string | null;
  ogDescription?: string | null;
}

export function buildMetadata(input: PageMetaInput): Metadata {
  const canonical = input.canonicalOverride || absoluteUrl(input.path);
  return {
    title: input.title,
    description: input.description,
    alternates: {
      canonical,
      languages: buildLanguageAlternates(input.alternates, input.isHome),
    },
    // Large image previews allowed (Google Discover); noindex where required.
    // The whole site is noindex while it is an evaluation environment.
    robots: input.noindex || !siteConfig.indexable
      ? { index: false, follow: true }
      : { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
    openGraph: {
      type: input.type ?? "website",
      siteName: siteConfig.brandName,
      locale: langMeta[input.lang].ogLocale,
      title: input.ogTitle || input.title,
      description: input.ogDescription || input.description,
      url: absoluteUrl(input.path),
      // Default brand image when the page has no image of its own.
      images: [
        input.image
          ? { url: input.image.url, width: input.image.width, height: input.image.height, alt: input.image.alt }
          : { url: siteConfig.logo.ogImage.src, width: siteConfig.logo.ogImage.width, height: siteConfig.logo.ogImage.height, alt: siteConfig.brandName },
      ],
      ...(input.type === "article"
        ? { publishedTime: input.publishedTime, modifiedTime: input.modifiedTime }
        : {}),
    },
    twitter: { card: "summary_large_image" },
  };
}
