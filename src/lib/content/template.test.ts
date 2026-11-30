import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { splitFrontMatter } from "./markdown";
import { articleFrontMatter } from "./schema";

/** The integration template must stay valid and document every field. */
describe.each(["pt", "en"])("content/templates/article/%s.md", (lang) => {
  const source = readFileSync(join(process.cwd(), "content/templates/article", `${lang}.md`), "utf8");
  const { data, body } = splitFrontMatter(source);

  it("matches the article schema", () => {
    const r = articleFrontMatter.safeParse(data);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });

  it("shows every front-matter field", () => {
    const missing = Object.keys(articleFrontMatter.shape).filter((k) => !(k in (data as object)));
    expect(missing).toEqual([]);
  });

  it("shows the Markdown shortcuts", () => {
    for (const s of ["(article:", "(tool:", "(product:", "(affiliate:", "::tool{", ":::callout"]) expect(body).toContain(s);
  });
});
