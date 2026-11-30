import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { loadLibrary } from "./repository";

const fixtures = join(process.cwd(), "tests/fixtures/content");
const now = new Date("2026-12-01T00:00:00Z");

function tempLibrary(files: Record<string, string>) {
  const dir = mkdtempSync(join(tmpdir(), "content-"));
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(join(dir, path, ".."), { recursive: true });
    writeFileSync(join(dir, path), text);
  }
  return dir;
}

const article = (fm: string, body = "Texto.") => `---\n${fm}\n---\n\n${body}\n`;

describe("content repository", () => {
  it("loads the fixture library without errors and hides future posts", () => {
    const lib = loadLibrary({ dir: fixtures, now, preview: false });
    expect(lib.errors).toEqual([]);
    const visible = lib.articles.filter((a) => a.visible).map((a) => `${a.key}/${a.lang}`);
    expect(visible).toEqual(expect.arrayContaining(["wedding-cost/pt", "wedding-cost/en", "venue-questions/pt"]));
    expect(visible).not.toContain("future-post/pt");
    expect(lib.redirects).toContainEqual({ from: "/pt/planeamento/custo-antigo", to: "/pt/planeamento/custo-casamento-teste" });
  });

  it("shows drafts only in preview mode", () => {
    expect(loadLibrary({ dir: fixtures, now, preview: true }).articles.find((a) => a.key === "future-post")?.visible).toBe(true);
  });

  it("reports schema, reference, duplicate-slug and publication errors", () => {
    const dir = tempLibrary({
      "articles/a/pt.md": article("title: A\nslug: duplicado\ncategory: planning\nstatus: published\ndate: 2026-11-01\nexcerpt: x\nauthor: ninguem\nrelated: [nao-existe]", "[x](article:nada)\n\n<script>alert(1)</script>"),
      "articles/b/pt.md": article("title: B\nslug: duplicado\ncategory: planning\nstatus: published\ndate: 2026-11-01\nexcerpt: x"),
      "articles/c/pt.md": article("title: C\nslug: Mau Slug\ncategory: nope\nstatus: published\ndate: ontem\nexcerpt: x"),
      "articles/d/fr.md": article("title: D"),
      "products/p/pt.md": article("title: P\nslug: p\nstatus: published\ndate: 2026-11-01\nexcerpt: x\ncategory: budget_spreadsheet"),
    });
    const errors = loadLibrary({ dir, now, preview: false }).errors.join("\n");
    expect(errors).toMatch(/unknown author "ninguem"/);
    expect(errors).toMatch(/related article "nao-existe"/);
    expect(errors).toMatch(/unknown or unpublished article "nada"/);
    expect(errors).toMatch(/Raw HTML/);
    expect(errors).toMatch(/slug "duplicado" already used/);
    expect(errors).toMatch(/articles\/c\/pt\.md: slug/);
    expect(errors).toMatch(/articles\/c\/pt\.md: category/);
    expect(errors).toMatch(/must be pt\.md or en\.md/);
    expect(errors).toMatch(/only be published when it is actually on sale/);
  });

  it("rejects broken hand-written internal links", () => {
    const dir = tempLibrary({
      "articles/a/pt.md": article("title: A\nslug: a\ncategory: planning\nstatus: published\ndate: 2026-11-01\nexcerpt: x", "[ok](/pt/ferramentas/calculadora-orcamento-casamento) [mau](/pt/planeamento/nao-existe)"),
    });
    const errors = loadLibrary({ dir, now, preview: false }).errors.join("\n");
    expect(errors).toMatch(/broken internal link \/pt\/planeamento\/nao-existe/);
    expect(errors).not.toMatch(/calculadora-orcamento-casamento/);
  });

  it("does not let a published article link to a draft", () => {
    const dir = tempLibrary({
      "articles/pub/pt.md": article("title: P\nslug: p\ncategory: planning\nstatus: published\ndate: 2026-11-01\nexcerpt: x", "[rascunho](article:draft)"),
      "articles/draft/pt.md": article("title: D\nslug: d\ncategory: planning\nstatus: draft\ndate: 2026-11-01\nexcerpt: x"),
    });
    expect(loadLibrary({ dir, now, preview: false }).errors.join("\n")).toMatch(/unpublished article "draft"/);
  });
});
