import type { MetadataRoute } from "next";
import { langMeta, langs, type Lang } from "@/i18n/config";
import { categoryKeys, href, pageKeys, toolKeys, type RouteTarget } from "@/i18n/routes";
import { staticPages } from "@/content/pages";
import { getSitemapArticles } from "@/lib/content/articles";
import { getProducts } from "@/lib/content/catalog";
import { absoluteUrl } from "@/lib/seo/metadata";

type Entry = MetadataRoute.Sitemap[number];

function bilingual(target: RouteTarget, extra: Partial<Entry> = {}): Entry[] {
  const languages = Object.fromEntries(langs.map((l) => [langMeta[l].hreflang, absoluteUrl(href(l, target))]));
  return langs.map((l) => ({ url: absoluteUrl(href(l, target)), alternates: { languages }, ...extra }));
}

/**
 * Lists only indexable, published pages. Category pages are included only
 * when they have articles (empty categories are noindex). Article hreflang
 * alternates include only translations that are actually published.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const articles = await getSitemapArticles();
  const indexable = articles.filter((a) => !a.noindex);
  const entries: Entry[] = [
    { url: absoluteUrl("/") },
    ...bilingual({ kind: "home" }),
    ...bilingual({ kind: "hub", key: "tools" }),
    ...bilingual({ kind: "hub", key: "shop" }),
    ...toolKeys.flatMap((key) => bilingual({ kind: "tool", key })),
    ...pageKeys
      .filter((key) => key !== "search" && !staticPages[key].noindex)
      .flatMap((key) => bilingual({ kind: "page", key })),
  ];

  for (const lang of langs) {
    for (const key of categoryKeys) {
      if (articles.some((a) => a.lang === lang && a.category === key)) {
        entries.push({ url: absoluteUrl(href(lang, { kind: "category", key })) });
      }
    }
  }

  const groups = new Map<string, typeof indexable>();
  for (const a of indexable) groups.set(a.translationGroupId, [...(groups.get(a.translationGroupId) ?? []), a]);
  for (const group of groups.values()) {
    const languages = Object.fromEntries(
      group.map((a) => [langMeta[a.lang].hreflang, absoluteUrl(href(a.lang, { kind: "article", category: a.category, slug: a.slug }))]),
    );
    for (const a of group) {
      entries.push({
        url: absoluteUrl(href(a.lang, { kind: "article", category: a.category, slug: a.slug })),
        lastModified: a.lastModified,
        alternates: group.length > 1 ? { languages } : undefined,
      });
    }
  }

  for (const lang of langs as readonly Lang[]) {
    for (const p of await getProducts(lang, 1000)) {
      entries.push({ url: absoluteUrl(href(lang, { kind: "product", slug: p.slug })) });
    }
  }
  return entries;
}
