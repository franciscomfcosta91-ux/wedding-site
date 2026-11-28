/**
 * Request routing decisions made in Proxy, before any HTML is streamed, so
 * that missing pages return a real 404 and moved pages a real permanent
 * redirect. Pure and unit-tested; the snapshot is loaded in `snapshot.ts`.
 */
import { isLang, type Lang } from "@/i18n/config";
import { href, resolveSection, resolveTool, type CategoryKey } from "@/i18n/routes";

export interface RoutingSnapshot {
  /** "lang/slug" → category for live articles. */
  articles: Map<string, CategoryKey>;
  /** "lang/oldSlug" → current location of a live article. */
  slugHistory: Map<string, { slug: string; category: CategoryKey }>;
  /** "lang/slug" for live products. */
  products: Set<string>;
  /** author slugs. */
  authors: Set<string>;
  /** Manual redirects keyed by exact path. */
  redirects: Map<string, { to: string; permanent: boolean }>;
}

export type RouteDecision =
  | { type: "next" }
  | { type: "notFound" }
  | { type: "redirect"; location: string; permanent: boolean }
  /** The answer depends on content the snapshot does not know yet. */
  | { type: "unknown" };

const PAGE_PATTERN: Record<Lang, RegExp> = { pt: /^pagina-(\d{1,4})$/, en: /^page-(\d{1,4})$/ };

export function decideRoute(pathname: string, snapshot: RoutingSnapshot | null): RouteDecision {
  if (pathname === "/") return { type: "next" };

  const manual = snapshot?.redirects.get(pathname.replace(/\/$/, ""));
  if (manual) return { type: "redirect", location: manual.to, permanent: manual.permanent };

  const segments = pathname.split("/").filter(Boolean);
  const [lang, section, slug, ...rest] = segments;
  if (!lang || !isLang(lang)) return { type: "notFound" };
  if (rest.length > 0) return { type: "notFound" };
  if (!section) return { type: "next" };

  const match = resolveSection(lang, section);
  if (!match) return { type: "notFound" };
  if (!slug) return match.kind === "hub" && match.key === "authors" ? { type: "notFound" } : { type: "next" };

  switch (match.kind) {
    case "page":
      return { type: "notFound" };
    case "hub":
      if (match.key === "tools") return resolveTool(lang, slug) ? { type: "next" } : { type: "notFound" };
      if (!snapshot) return { type: "unknown" };
      if (match.key === "shop") return snapshot.products.has(`${lang}/${slug}`) ? { type: "next" } : { type: "unknown" };
      return snapshot.authors.has(slug) ? { type: "next" } : { type: "unknown" };
    case "category": {
      const page = PAGE_PATTERN[lang].exec(slug);
      if (page) return Number(page[1]) >= 2 ? { type: "next" } : { type: "notFound" };
      if (!snapshot) return { type: "unknown" };
      const category = snapshot.articles.get(`${lang}/${slug}`);
      if (category) {
        return category === match.key
          ? { type: "next" }
          : { type: "redirect", location: href(lang, { kind: "article", category, slug }), permanent: true };
      }
      const moved = snapshot.slugHistory.get(`${lang}/${slug}`);
      if (moved) {
        return { type: "redirect", location: href(lang, { kind: "article", category: moved.category, slug: moved.slug }), permanent: true };
      }
      return { type: "unknown" };
    }
  }
}
