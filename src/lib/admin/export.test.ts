import { describe, expect, it } from "vitest";
import { docToMarkdown } from "./export";

describe("markdown export", () => {
  it("converts headings, marks, links, lists and tables and drops unsafe URLs", () => {
    const md = docToMarkdown({
      type: "doc",
      content: [
        { type: "heading", attrs: { level: 2 }, content: [{ type: "text", text: "Custos" }] },
        { type: "paragraph", content: [{ type: "text", text: "ver", marks: [{ type: "bold" }, { type: "link", attrs: { href: "/pt/x" } }] }, { type: "text", text: " mau", marks: [{ type: "link", attrs: { href: "javascript:alert(1)" } }] }] },
        { type: "bulletList", content: [{ type: "listItem", content: [{ type: "paragraph", content: [{ type: "text", text: "um" }] }] }] },
        { type: "table", content: [
          { type: "tableRow", content: [{ type: "tableHeader", content: [{ type: "paragraph", content: [{ type: "text", text: "A" }] }] }] },
          { type: "tableRow", content: [{ type: "tableCell", content: [{ type: "paragraph", content: [{ type: "text", text: "1" }] }] }] },
        ] },
      ],
    });
    expect(md).toContain("## Custos");
    expect(md).toContain("[**ver**](/pt/x)");
    expect(md).not.toContain("javascript:");
    expect(md).toContain("- um");
    expect(md).toContain("| A |\n| --- |\n| 1 |");
  });
});
