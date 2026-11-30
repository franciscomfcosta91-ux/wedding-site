/**
 * SEO health diagnostics (guidance only — never a ranking guarantee).
 * Pure function over admin-loaded data so it can be unit tested.
 */
import { decideRoute, type RoutingSnapshot } from "@/lib/routing/route-check";
import { safeHref, type RichNode } from "@/lib/content/rich-text";
import { href, type CategoryKey } from "@/i18n/routes";
import type { Lang } from "@/i18n/config";

export interface HealthArticle {
  id: string;
  lang: Lang;
  slug: string;
  category: CategoryKey;
  title: string;
  status: string;
  translationGroupId: string;
  seoTitle: string | null;
  metaDescription: string | null;
  excerpt: string;
  canonicalUrl: string | null;
  noindex: boolean;
  authorId: string | null;
  featuredImageId: string | null;
  publishedAt: string | null;
  lastReviewedAt: string | null;
  content: RichNode;
  faqs: Array<{ question: string; answer: string }>;
}

export type Severity = "high" | "medium" | "low";
export interface Issue {
  check: string;
  severity: Severity;
  articleId?: string;
  title: string;
  detail: string;
}

function internalLinks(doc: RichNode): string[] {
  const out: string[] = [];
  const walk = (n: RichNode) => {
    for (const m of n.marks ?? []) {
      const h = m.type === "link" ? safeHref(m.attrs?.href) : undefined;
      if (h?.startsWith("/")) out.push(h.split(/[?#]/)[0]);
    }
    (n.content ?? []).forEach(walk);
  };
  walk(doc);
  return out;
}

function imagesWithoutAlt(doc: RichNode): number {
  let n = 0;
  const walk = (node: RichNode) => {
    if (node.type === "image" && !String(node.attrs?.alt ?? "").trim()) n++;
    (node.content ?? []).forEach(walk);
  };
  walk(doc);
  return n;
}

export function analyseSeo(input: {
  articles: HealthArticle[];
  snapshot: RoutingSnapshot;
  draftPaths: Set<string>;
  redirects: Array<{ from: string; to: string }>;
  relatedTargets: Set<string>;
  mediaMissingAlt: number;
  now: Date;
}): Issue[] {
  const issues: Issue[] = [];
  const live = input.articles.filter((a) => a.status === "published" || (a.status === "scheduled" && a.publishedAt && new Date(a.publishedAt) <= input.now));

  // Duplicates per language
  for (const field of ["title", "metaDescription"] as const) {
    const seen = new Map<string, HealthArticle[]>();
    for (const a of live) {
      const value = (field === "title" ? a.seoTitle || a.title : a.metaDescription)?.trim().toLowerCase();
      if (!value) continue;
      const key = `${a.lang}|${value}`;
      seen.set(key, [...(seen.get(key) ?? []), a]);
    }
    for (const group of seen.values()) {
      if (group.length > 1) {
        for (const a of group) issues.push({ check: field === "title" ? "duplicateTitle" : "duplicateDescription", severity: "medium", articleId: a.id, title: a.title, detail: `Partilhado com ${group.length - 1} outro(s) artigo(s).` });
      }
    }
  }

  const incoming = new Map<string, number>();
  const groups = new Map<string, Set<string>>();
  for (const a of input.articles) groups.set(a.translationGroupId, (groups.get(a.translationGroupId) ?? new Set()).add(a.lang));

  for (const a of live) {
    if (!a.metaDescription) issues.push({ check: "missingMeta", severity: "medium", articleId: a.id, title: a.title, detail: "Sem meta description (usa o resumo como alternativa)." });
    if (!a.excerpt) issues.push({ check: "missingExcerpt", severity: "low", articleId: a.id, title: a.title, detail: "Sem resumo." });
    if (!a.authorId) issues.push({ check: "missingAuthor", severity: "medium", articleId: a.id, title: a.title, detail: "Sem autor atribuído." });
    if (!a.featuredImageId) issues.push({ check: "missingImage", severity: "low", articleId: a.id, title: a.title, detail: "Sem imagem de destaque (afeta partilha e dados estruturados)." });
    if (a.canonicalUrl) issues.push({ check: "customCanonical", severity: "low", articleId: a.id, title: a.title, detail: `Canonical personalizado: ${a.canonicalUrl}. Confirme que é intencional.` });
    if (a.noindex) issues.push({ check: "noindex", severity: "medium", articleId: a.id, title: a.title, detail: "Publicado com noindex: fora do sitemap e dos resultados de pesquisa." });
    if ((groups.get(a.translationGroupId)?.size ?? 0) < 2) issues.push({ check: "missingTranslation", severity: "low", articleId: a.id, title: a.title, detail: `Sem versão ${a.lang === "pt" ? "EN" : "PT"}.` });
    const noAlt = imagesWithoutAlt(a.content);
    if (noAlt) issues.push({ check: "imageAlt", severity: "medium", articleId: a.id, title: a.title, detail: `${noAlt} imagem(ns) no texto sem texto alternativo.` });
    const reviewed = a.lastReviewedAt ?? a.publishedAt;
    if (reviewed && input.now.getTime() - new Date(reviewed).getTime() > 365 * 86_400_000) {
      issues.push({ check: "outdated", severity: "low", articleId: a.id, title: a.title, detail: "Sem revisão editorial há mais de 12 meses." });
    }
    if (a.faqs.some((f) => !f.question.trim() || !f.answer.trim())) issues.push({ check: "structuredData", severity: "medium", articleId: a.id, title: a.title, detail: "Pergunta frequente incompleta (FAQPage inválido)." });

    for (const link of internalLinks(a.content)) {
      const decision = decideRoute(link, input.snapshot);
      if (decision.type === "notFound" || decision.type === "unknown") {
        const unpublished = input.draftPaths.has(link);
        issues.push({ check: unpublished ? "linksUnpublished" : "brokenLink", severity: "high", articleId: a.id, title: a.title, detail: `${unpublished ? "Liga a conteúdo não publicado" : "Link interno partido"}: ${link}` });
      } else if (decision.type === "redirect") {
        issues.push({ check: "linkRedirect", severity: "low", articleId: a.id, title: a.title, detail: `Link passa por redirecionamento: ${link} → ${decision.location}` });
        incoming.set(decision.location, (incoming.get(decision.location) ?? 0) + 1);
      } else {
        incoming.set(link, (incoming.get(link) ?? 0) + 1);
      }
    }
  }

  for (const r of input.redirects) {
    const d = decideRoute(r.to, input.snapshot);
    if (d.type === "notFound" || d.type === "unknown") issues.push({ check: "redirectTarget", severity: "high", title: `${r.from} → ${r.to}`, detail: "O destino do redirecionamento não existe ou não está publicado." });
  }

  // Orphans: live, indexable articles nothing links to (text links or related-article lists).
  for (const a of live) {
    if (a.noindex) continue;
    const url = href(a.lang, { kind: "article", category: a.category, slug: a.slug });
    if (!incoming.get(url) && !input.relatedTargets.has(a.id)) {
      issues.push({ check: "orphan", severity: "low", articleId: a.id, title: a.title, detail: "Nenhum outro artigo liga para este (página órfã)." });
    }
  }

  if (input.mediaMissingAlt > 0) {
    issues.push({ check: "imageAlt", severity: "medium", title: "Biblioteca de imagens", detail: `${input.mediaMissingAlt} imagem(ns) sem texto alternativo em PT ou EN.` });
  }
  return issues;
}

export const checkLabels: Record<string, string> = {
  brokenLink: "Links internos partidos",
  linksUnpublished: "Links para conteúdo não publicado",
  redirectTarget: "Problemas de redirecionamento",
  duplicateTitle: "Títulos duplicados",
  duplicateDescription: "Descrições duplicadas",
  missingMeta: "Meta description em falta",
  missingAuthor: "Autor em falta",
  imageAlt: "Texto alternativo em falta",
  structuredData: "Dados estruturados",
  noindex: "Publicados sem indexação",
  missingTranslation: "Traduções em falta",
  missingImage: "Imagem de destaque em falta",
  missingExcerpt: "Resumo em falta",
  customCanonical: "Canonical personalizado",
  linkRedirect: "Links via redirecionamento",
  orphan: "Páginas órfãs",
  outdated: "Conteúdo desatualizado",
};
