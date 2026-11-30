import { describe, expect, it } from "vitest";
import { markdownToDoc, splitFrontMatter, type Resolvers } from "./markdown";
import { richDocSchema } from "./rich-text";

const resolvers: Resolvers = {
  article: (k) => (k === "custos" ? "/pt/orcamento-e-custos/quanto-custa" : undefined),
  tool: (k) => (k === "budget" ? "/pt/ferramentas/calculadora-orcamento-casamento" : undefined),
  product: (k) => (k === "planner" ? { href: "/pt/loja/planeador", slug: "planeador", title: "Planeador" } : undefined),
  affiliate: (id) => (id === "livro" ? { provider: "amazon", url: "https://www.amazon.es/dp/X?tag=a-21", itemName: "Livro de honra", note: "" } : undefined),
};

describe("markdown conversion", () => {
  it("parses front matter", () => {
    const { data, body } = splitFrontMatter("---\ntitle: Olá\ndate: 2026-11-30\n---\nTexto");
    expect(data).toMatchObject({ title: "Olá" });
    expect(body).toBe("Texto");
  });

  it("converts standard markdown, tables, references and directives into an allowlisted document", () => {
    const md = [
      "## Secção",
      "Texto com **negrito**, *itálico*, [custos](article:custos), [calculadora](tool:budget) e [livro](affiliate:livro).",
      "",
      "| A | B |",
      "|---|---|",
      "| 1 | 2 |",
      "",
      "![Mesa decorada](/images/mesa.jpg \"Legenda\")",
      "",
      "::affiliate{id=\"livro\"}",
      "",
      "::tool{key=\"budget\"}",
      "",
      "::product{key=\"planner\"}",
      "",
      ":::callout",
      "Nota importante.",
      ":::",
    ].join("\n");
    const { doc, issues } = markdownToDoc(md, resolvers);
    expect(issues).toEqual([]);
    expect(richDocSchema.safeParse(doc).success).toBe(true);
    const types = new Set<string>();
    const walk = (n: typeof doc) => {
      types.add(n.type);
      n.marks?.forEach((m) => types.add(`mark:${m.type}${m.attrs?.rel ? `:${String(m.attrs.rel)}` : ""}`));
      n.content?.forEach(walk);
    };
    walk(doc);
    for (const t of ["heading", "table", "tableHeader", "tableCell", "image", "affiliateBlock", "relatedTool", "productBlock", "callout", "mark:bold", "mark:italic", "mark:link", "mark:link:sponsored"]) {
      expect(types, t).toContain(t);
    }
  });

  it("drops raw HTML and reports unknown references", () => {
    const { doc, issues } = markdownToDoc("<script>alert(1)</script>\n\n[x](article:nada) [y](javascript:alert(1))\n\n![](/images/a.jpg)\n\n::affiliate{id=\"nope\"}", resolvers);
    expect(JSON.stringify(doc)).not.toContain("script");
    expect(JSON.stringify(doc)).not.toContain("javascript");
    expect(issues.join("\n")).toMatch(/Raw HTML/);
    expect(issues.join("\n")).toMatch(/unknown or unpublished article "nada"/);
    expect(issues.join("\n")).toMatch(/Unsupported link "javascript:alert\(1\)"/);
    expect(issues.join("\n")).toMatch(/no alt text/);
    expect(issues.join("\n")).toMatch(/affiliate "nope"/);
  });
});
