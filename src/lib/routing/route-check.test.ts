import { describe, expect, it } from "vitest";
import { decideRoute, type RoutingSnapshot } from "./route-check";

const snapshot: RoutingSnapshot = {
  articles: new Map([["pt/quanto-custa", "costs"], ["en/how-much", "costs"]]),
  slugHistory: new Map([["pt/antigo", { slug: "quanto-custa", category: "costs" }]]),
  products: new Set(["en/planner"]),
  authors: new Set(["editor"]),
  redirects: new Map([["/pt/velho", { to: "/pt/planeamento", permanent: true }]]),
};

describe("decideRoute", () => {
  it.each([
    ["/", "next"],
    ["/pt", "next"],
    ["/en/tools", "next"],
    ["/en/tools/wedding-budget-calculator", "next"],
    ["/pt/orcamento-e-custos/quanto-custa", "next"],
    ["/pt/planeamento/pagina-2", "next"],
    ["/en/shop/planner", "next"],
    ["/pt/autores/editor", "next"],
    ["/xx", "notFound"],
    ["/pt/planning", "notFound"],
    ["/pt/ferramentas/nope", "notFound"],
    ["/pt/sobre/qualquer", "notFound"],
    ["/pt/planeamento/pagina-1", "notFound"],
    ["/pt/planeamento/page-2", "unknown"],
    ["/pt/autores", "notFound"],
    ["/pt/a/b/c", "notFound"],
    ["/pt/planeamento/nao-existe", "unknown"],
  ])("%s → %s", (path, expected) => {
    expect(decideRoute(path, snapshot).type).toBe(expected);
  });

  it("redirects old slugs and wrong categories permanently", () => {
    expect(decideRoute("/pt/planeamento/antigo", snapshot)).toEqual({ type: "redirect", location: "/pt/orcamento-e-custos/quanto-custa", permanent: true });
    expect(decideRoute("/pt/planeamento/quanto-custa", snapshot)).toEqual({ type: "redirect", location: "/pt/orcamento-e-custos/quanto-custa", permanent: true });
    expect(decideRoute("/pt/velho", snapshot)).toEqual({ type: "redirect", location: "/pt/planeamento", permanent: true });
  });

  it("does not resolve the other language's slugs", () => {
    expect(decideRoute("/en/wedding-costs/quanto-custa", snapshot).type).toBe("unknown");
  });
});
