import { getDictionary } from "@/i18n";
import { langs } from "@/i18n/config";
import { href } from "@/i18n/routes";
import { toolList } from "@/content/tools";
import { visibleArticles } from "@/lib/content/articles";
import { visibleProducts } from "@/lib/content/catalog";

export const dynamic = "force-static";

export interface SearchEntry {
  lang: "pt" | "en";
  type: "article" | "tool" | "product";
  title: string;
  excerpt: string;
  url: string;
  label: string;
  keywords: string;
}

/** Static search index of published, indexable content only (built at deploy time). */
export async function GET() {
  const entries: SearchEntry[] = [];
  for (const lang of langs) {
    const t = getDictionary(lang);
    for (const a of visibleArticles(lang).filter((x) => !x.draft && !x.fm.seo.noindex)) {
      entries.push({ lang, type: "article", title: a.fm.title, excerpt: a.fm.excerpt, url: href(lang, { kind: "article", category: a.fm.category, slug: a.fm.slug }), label: t.nav[a.fm.category], keywords: [a.fm.subtitle ?? "", ...a.fm.tags].join(" ") });
    }
    for (const tool of toolList()) {
      entries.push({ lang, type: "tool", title: tool.copy[lang].title, excerpt: tool.copy[lang].metaDescription, url: href(lang, { kind: "tool", key: tool.key }), label: t.nav.tools, keywords: tool.copy[lang].intro });
    }
    for (const p of visibleProducts(lang).filter((x) => !x.draft)) {
      entries.push({ lang, type: "product", title: p.fm.title, excerpt: p.fm.excerpt, url: href(lang, { kind: "product", slug: p.fm.slug }), label: t.nav.shop, keywords: p.fm.features.join(" ") });
    }
  }
  return Response.json(entries, { headers: { "Cache-Control": "public, max-age=3600" } });
}
