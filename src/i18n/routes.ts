/**
 * Localized URL map.
 *
 * Every public, non-article route has an independent localized slug per
 * language. Pages build links exclusively through `href()` so slugs can be
 * changed in one place.
 */
import type { Lang } from "./config";

type SlugMap = Record<Lang, string>;

export const categoryKeys = [
  "planning",
  "costs",
  "inspiration",
  "fashion",
  "food",
  "venues",
  "honeymoon",
] as const;
export type CategoryKey = (typeof categoryKeys)[number];

export const categorySlugs: Record<CategoryKey, SlugMap> = {
  planning: { pt: "planeamento", en: "planning" },
  costs: { pt: "orcamento-e-custos", en: "wedding-costs" },
  inspiration: { pt: "inspiracao-e-decoracao", en: "inspiration" },
  fashion: { pt: "moda-e-beleza", en: "fashion-beauty" },
  food: { pt: "gastronomia-e-animacao", en: "food-entertainment" },
  venues: { pt: "espacos-e-destinos", en: "venues-destinations" },
  honeymoon: { pt: "lua-de-mel", en: "honeymoon" },
};

export const pageKeys = [
  "about",
  "contact",
  "editorialPolicy",
  "howWeReview",
  "affiliateDisclosure",
  "advertisingDisclosure",
  "privacy",
  "cookies",
  "terms",
  "digitalProductsInfo",
  "toolMethodology",
  "corrections",
  "search",
] as const;
export type PageKey = (typeof pageKeys)[number];

export const pageSlugs: Record<PageKey, SlugMap> = {
  about: { pt: "sobre", en: "about" },
  contact: { pt: "contacto", en: "contact" },
  editorialPolicy: { pt: "politica-editorial", en: "editorial-policy" },
  howWeReview: { pt: "como-recomendamos-produtos", en: "how-we-review-products" },
  affiliateDisclosure: { pt: "divulgacao-de-afiliados", en: "affiliate-disclosure" },
  advertisingDisclosure: { pt: "divulgacao-de-publicidade", en: "advertising-disclosure" },
  privacy: { pt: "politica-de-privacidade", en: "privacy-policy" },
  cookies: { pt: "politica-de-cookies", en: "cookie-policy" },
  terms: { pt: "termos-de-utilizacao", en: "terms-of-use" },
  digitalProductsInfo: { pt: "informacao-produtos-digitais", en: "digital-products-information" },
  toolMethodology: { pt: "metodologia-das-ferramentas", en: "tool-methodology" },
  corrections: { pt: "politica-de-correcoes", en: "corrections-policy" },
  search: { pt: "pesquisa", en: "search" },
};

export const toolKeys = [
  "budget",
  "costPerGuest",
  "drinks",
  "gift",
  "checklist",
  "timeline",
] as const;
export type ToolKey = (typeof toolKeys)[number];

export const toolSlugs: Record<ToolKey, SlugMap> = {
  budget: { pt: "calculadora-orcamento-casamento", en: "wedding-budget-calculator" },
  costPerGuest: { pt: "calculadora-custo-por-convidado", en: "wedding-cost-per-guest-calculator" },
  drinks: { pt: "calculadora-bebidas-casamento", en: "wedding-drinks-calculator" },
  gift: { pt: "calculadora-valor-prenda-casamento", en: "wedding-gift-amount-calculator" },
  checklist: { pt: "checklist-casamento-personalizada", en: "personalised-wedding-checklist" },
  timeline: { pt: "cronograma-dia-do-casamento", en: "wedding-day-timeline-generator" },
};

export const hubSlugs = {
  tools: { pt: "ferramentas", en: "tools" },
  shop: { pt: "loja", en: "shop" },
  authors: { pt: "autores", en: "authors" },
} satisfies Record<string, SlugMap>;
export type HubKey = keyof typeof hubSlugs;

export type RouteTarget =
  | { kind: "home" }
  | { kind: "category"; key: CategoryKey }
  | { kind: "article"; category: CategoryKey; slug: string }
  | { kind: "page"; key: PageKey }
  | { kind: "hub"; key: HubKey }
  | { kind: "tool"; key: ToolKey }
  | { kind: "product"; slug: string }
  | { kind: "author"; slug: string };

/** Build a localized, absolute-path URL with a trailing slash-free format. */
export function href(lang: Lang, target: RouteTarget): string {
  switch (target.kind) {
    case "home":
      return `/${lang}`;
    case "category":
      return `/${lang}/${categorySlugs[target.key][lang]}`;
    case "article":
      return `/${lang}/${categorySlugs[target.category][lang]}/${target.slug}`;
    case "page":
      return `/${lang}/${pageSlugs[target.key][lang]}`;
    case "hub":
      return `/${lang}/${hubSlugs[target.key][lang]}`;
    case "tool":
      return `/${lang}/${hubSlugs.tools[lang]}/${toolSlugs[target.key][lang]}`;
    case "product":
      return `/${lang}/${hubSlugs.shop[lang]}/${target.slug}`;
    case "author":
      return `/${lang}/${hubSlugs.authors[lang]}/${target.slug}`;
  }
}

export type SectionMatch =
  | { kind: "category"; key: CategoryKey }
  | { kind: "page"; key: PageKey }
  | { kind: "hub"; key: HubKey };

function findKey<K extends string>(map: Record<K, SlugMap>, lang: Lang, slug: string): K | undefined {
  return (Object.keys(map) as K[]).find((k) => map[k][lang] === slug);
}

/** Resolve the first path segment after the language prefix. */
export function resolveSection(lang: Lang, segment: string): SectionMatch | undefined {
  const category = findKey(categorySlugs, lang, segment);
  if (category) return { kind: "category", key: category };
  const page = findKey(pageSlugs, lang, segment);
  if (page) return { kind: "page", key: page };
  const hub = findKey(hubSlugs, lang, segment);
  if (hub) return { kind: "hub", key: hub };
  return undefined;
}

export function resolveTool(lang: Lang, slug: string): ToolKey | undefined {
  return findKey(toolSlugs, lang, slug);
}

/** All first-level section segments for a language (for static params). */
export function allSectionSegments(lang: Lang): string[] {
  return [
    ...categoryKeys.map((k) => categorySlugs[k][lang]),
    ...pageKeys.map((k) => pageSlugs[k][lang]),
    ...(Object.keys(hubSlugs) as HubKey[]).map((k) => hubSlugs[k][lang]),
  ];
}
