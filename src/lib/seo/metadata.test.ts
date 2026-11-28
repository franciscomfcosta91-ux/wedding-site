import { describe, expect, it } from "vitest";
import { buildLanguageAlternates, buildMetadata } from "./metadata";
import { allSectionSegments, href, resolveSection, resolveTool, toolSlugs, categorySlugs } from "@/i18n/routes";
import { langs } from "@/i18n/config";

describe("hreflang", () => {
  it("only lists languages that have a published equivalent", () => {
    const alt = buildLanguageAlternates({ en: "/en/planning/x" });
    expect(Object.keys(alt)).toEqual(["en", "x-default"]);
    expect(alt["x-default"]).toMatch(/\/en\/planning\/x$/);
  });

  it("is reciprocal for both languages and uses pt-PT", () => {
    const alt = buildLanguageAlternates({ pt: "/pt/planeamento/a", en: "/en/planning/b" });
    expect(alt["pt-PT"]).toMatch(/\/pt\/planeamento\/a$/);
    expect(alt.en).toMatch(/\/en\/planning\/b$/);
    expect(alt["x-default"]).toBe(alt["pt-PT"]);
  });

  it("emits a self-referencing canonical", () => {
    const m = buildMetadata({ lang: "en", title: "t", description: "d", path: "/en/tools", alternates: { en: "/en/tools", pt: "/pt/ferramentas" } });
    expect(String(m.alternates?.canonical)).toMatch(/\/en\/tools$/);
  });
});

describe("localized routes", () => {
  it("builds the URLs from the specification", () => {
    expect(href("pt", { kind: "tool", key: "budget" })).toBe("/pt/ferramentas/calculadora-orcamento-casamento");
    expect(href("en", { kind: "tool", key: "budget" })).toBe("/en/tools/wedding-budget-calculator");
    expect(href("pt", { kind: "category", key: "planning" })).toBe("/pt/planeamento");
  });

  it("has unique section slugs per language and resolves them back", () => {
    for (const lang of langs) {
      const segments = allSectionSegments(lang);
      expect(new Set(segments).size).toBe(segments.length);
      for (const s of segments) expect(resolveSection(lang, s)).toBeDefined();
    }
    expect(resolveSection("en", "planeamento")).toBeUndefined();
  });

  it("resolves tool and category slugs per language", () => {
    for (const lang of langs) {
      for (const [key, slugs] of Object.entries(toolSlugs)) expect(resolveTool(lang, slugs[lang])).toBe(key);
      for (const slugs of Object.values(categorySlugs)) expect(slugs[lang]).toMatch(/^[a-z0-9-]+$/);
    }
  });
});
