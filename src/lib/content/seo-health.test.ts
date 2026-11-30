import { describe, expect, it } from "vitest";
import { analyseSeo, type HealthArticle } from "./seo-health";
import type { RoutingSnapshot } from "@/lib/routing/route-check";

const EMPTY_SNAPSHOT: RoutingSnapshot = { articles: new Map(), slugHistory: new Map(), products: new Set(), authors: new Set(), redirects: new Map() };

const base: HealthArticle = {
  id: "a", lang: "pt", slug: "um", category: "planning", title: "Título", status: "published", translationGroupId: "g1",
  seoTitle: null, metaDescription: "Descrição", excerpt: "Resumo", canonicalUrl: null, noindex: false, authorId: "x",
  featuredImageId: "m", publishedAt: "2026-11-01T00:00:00Z", lastReviewedAt: null, faqs: [],
  content: { type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text: "ver", marks: [{ type: "link", attrs: { href: "/pt/planeamento/dois" } }] }] }] },
};

describe("SEO health", () => {
  const snapshot = { ...EMPTY_SNAPSHOT, articles: new Map([["pt/um", "planning" as const], ["pt/dois", "planning" as const]]) };

  it("flags duplicate titles, orphans and missing translations", () => {
    const b = { ...base, id: "b", slug: "dois", translationGroupId: "g2", content: { type: "doc", content: [] } };
    const issues = analyseSeo({ articles: [base, b], snapshot, draftPaths: new Set(), redirects: [], relatedTargets: new Set(), mediaMissingAlt: 0, now: new Date("2026-12-01") });
    const checks = issues.map((i) => `${i.check}:${i.articleId ?? ""}`);
    expect(checks).toContain("duplicateTitle:a");
    expect(checks).toContain("orphan:a"); // nothing links to "um"
    expect(checks).not.toContain("orphan:b"); // "um" links to "dois"
    expect(checks).toContain("missingTranslation:a");
  });

  it("separates broken links from links to unpublished drafts", () => {
    const withDraftLink = { ...base, content: { type: "doc", content: [{ type: "paragraph", content: [
      { type: "text", text: "a", marks: [{ type: "link", attrs: { href: "/pt/planeamento/rascunho" } }] },
      { type: "text", text: "b", marks: [{ type: "link", attrs: { href: "/pt/nao-existe" } }] },
    ] }] } };
    const issues = analyseSeo({ articles: [withDraftLink], snapshot, draftPaths: new Set(["/pt/planeamento/rascunho"]), redirects: [{ from: "/pt/x", to: "/pt/planeamento/zzz" }], relatedTargets: new Set(), mediaMissingAlt: 2, now: new Date("2026-12-01") });
    const checks = issues.map((i) => i.check);
    expect(checks).toContain("linksUnpublished");
    expect(checks).toContain("brokenLink");
    expect(checks).toContain("redirectTarget");
    expect(checks).toContain("imageAlt");
  });
});
