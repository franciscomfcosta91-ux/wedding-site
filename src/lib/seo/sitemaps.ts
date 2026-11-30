import "server-only";
import { langMeta, langs, type Lang } from "@/i18n/config";
import { categoryKeys, href, pageKeys, toolKeys, type RouteTarget } from "@/i18n/routes";
import { staticPages } from "@/content/pages";
import { activeCategories, getSitemapArticles } from "@/lib/content/articles";
import { getSitemapProducts } from "@/lib/content/catalog";
import { absoluteUrl } from "./metadata";

export const sitemapFiles = ["pages", "tools", "categories", "articles", "products"] as const;
export type SitemapFile = (typeof sitemapFiles)[number];

export interface SitemapEntry {
  loc: string;
  lastmod?: string;
  alternates?: Record<string, string>;
}

function escapeXml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export function urlsetXml(entries: SitemapEntry[]): string {
  const body = entries
    .map((e) => {
      const alts = Object.entries(e.alternates ?? {})
        .map(([lang, url]) => `<xhtml:link rel="alternate" hreflang="${lang}" href="${escapeXml(url)}"/>`)
        .join("");
      return `<url><loc>${escapeXml(e.loc)}</loc>${e.lastmod ? `<lastmod>${e.lastmod}</lastmod>` : ""}${alts}</url>`;
    })
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${body}\n</urlset>\n`;
}

export function indexXml(files: Array<{ loc: string; lastmod?: string }>): string {
  const body = files.map((f) => `<sitemap><loc>${escapeXml(f.loc)}</loc>${f.lastmod ? `<lastmod>${f.lastmod}</lastmod>` : ""}</sitemap>`).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</sitemapindex>\n`;
}

/** Both languages exist for static routes; x-default points to Portuguese. */
function bilingual(target: RouteTarget): SitemapEntry[] {
  const alternates: Record<string, string> = Object.fromEntries(langs.map((l) => [langMeta[l].hreflang, absoluteUrl(href(l, target))]));
  alternates["x-default"] = absoluteUrl(href("pt", target));
  return langs.map((l) => ({ loc: absoluteUrl(href(l, target)), alternates }));
}

function groupAlternates<T extends { lang: Lang; translationGroupId: string }>(items: T[], url: (i: T) => string) {
  const groups = new Map<string, T[]>();
  for (const i of items) groups.set(i.translationGroupId, [...(groups.get(i.translationGroupId) ?? []), i]);
  return (i: T): Record<string, string> | undefined => {
    const g = groups.get(i.translationGroupId) ?? [];
    if (g.length < 2) return undefined;
    const alts: Record<string, string> = Object.fromEntries(g.map((x) => [langMeta[x.lang].hreflang, absoluteUrl(url(x))]));
    const pt = g.find((x) => x.lang === "pt");
    if (pt) alts["x-default"] = absoluteUrl(url(pt));
    return alts;
  };
}

/** Only canonical, published, indexable URLs. Lastmod only where it is genuinely known. */
export async function sitemapEntries(file: SitemapFile): Promise<SitemapEntry[]> {
  switch (file) {
    case "pages":
      return [
        { loc: absoluteUrl("/") },
        ...bilingual({ kind: "home" }),
        ...langs.filter((l) => activeCategories(l).length > 0).map((l) => ({ loc: absoluteUrl(href(l, { kind: "hub", key: "latest" })) })),
        ...pageKeys.filter((k) => k !== "search" && !staticPages[k].noindex).flatMap((key) => bilingual({ kind: "page", key })),
      ];
    case "tools":
      return [...bilingual({ kind: "hub", key: "tools" }), ...toolKeys.flatMap((key) => bilingual({ kind: "tool", key }))];
    case "categories": {
      const articles = (await getSitemapArticles()).filter((a) => !a.noindex);
      const out: SitemapEntry[] = [];
      for (const lang of langs) {
        for (const key of categoryKeys) {
          const inCat = articles.filter((a) => a.lang === lang && a.category === key);
          // Empty categories are noindex, so they are not listed.
          if (inCat.length) out.push({ loc: absoluteUrl(href(lang, { kind: "category", key })), lastmod: inCat.map((a) => a.lastModified).sort().at(-1) });
        }
      }
      return out;
    }
    case "articles": {
      const articles = (await getSitemapArticles()).filter((a) => !a.noindex);
      const url = (a: (typeof articles)[number]) => href(a.lang, { kind: "article", category: a.category, slug: a.slug });
      const alts = groupAlternates(articles, url);
      return articles.map((a) => ({ loc: absoluteUrl(url(a)), lastmod: a.lastModified, alternates: alts(a) }));
    }
    case "products": {
      const products = await getSitemapProducts();
      const url = (p: (typeof products)[number]) => href(p.lang, { kind: "product", slug: p.slug });
      const alts = groupAlternates(products, url);
      const shop = langs.filter((l) => products.some((p) => p.lang === l)).map((l) => ({ loc: absoluteUrl(href(l, { kind: "hub", key: "shop" })) }));
      return [...shop, ...products.map((p) => ({ loc: absoluteUrl(url(p)), lastmod: p.lastModified, alternates: alts(p) }))];
    }
  }
}
