import { describe, expect, it } from "vitest";
import { extractToc, readingMinutes, richDocSchema, safeHref, slugify, type RichNode } from "./rich-text";

const doc: RichNode = {
  type: "doc",
  content: [
    { type: "heading", attrs: { level: 2 }, content: [{ type: "text", text: "Orçamento médio" }] },
    { type: "paragraph", content: [{ type: "text", text: "word ".repeat(440) }] },
    { type: "heading", attrs: { level: 3 }, content: [{ type: "text", text: "Orçamento médio" }] },
  ],
};

describe("rich text", () => {
  it("builds unique, accent-free heading anchors", () => {
    expect(extractToc(doc)).toEqual([
      { id: "orcamento-medio", text: "Orçamento médio", level: 2 },
      { id: "orcamento-medio-2", text: "Orçamento médio", level: 3 },
    ]);
  });

  it("rejects dangerous URLs", () => {
    expect(safeHref("javascript:alert(1)")).toBeUndefined();
    expect(safeHref("data:text/html,x")).toBeUndefined();
    expect(safeHref("//evil.example")).toBeUndefined();
    expect(safeHref("/pt/planeamento")).toBe("/pt/planeamento");
    expect(safeHref("https://example.com/a")).toBe("https://example.com/a");
  });

  it("rejects unknown node types such as raw HTML or scripts", () => {
    expect(richDocSchema.safeParse({ type: "doc", content: [{ type: "script", text: "x" }] }).success).toBe(false);
    expect(richDocSchema.safeParse(doc).success).toBe(true);
  });

  it("estimates reading time", () => {
    expect(readingMinutes(doc)).toBe(2);
    expect(slugify("  Lua de Mel!  ")).toBe("lua-de-mel");
  });
});
