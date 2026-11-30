import { expect, test } from "@playwright/test";

test.describe("public site", () => {
  test("root offers both languages without auto-redirect", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole("link", { name: /Português/ })).toHaveAttribute("href", "/pt");
    await expect(page.getByRole("link", { name: /English/ })).toHaveAttribute("href", "/en");
  });

  test("homepage is a magazine front page with the cover story and brand", async ({ page }) => {
    await page.goto("/pt");
    await expect(page.locator("html")).toHaveAttribute("lang", "pt-PT");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Ivory Gazette");
    await expect(page.getByText("Em destaque · Planeamento e Orçamento")).toBeVisible();
    await expect(page.getByRole("link", { name: "Custo de casamento (teste)" }).first()).toBeVisible();
    await expect(page.getByRole("heading", { name: "Escolhas da redação" })).toHaveCount(0); // lead is not repeated
    expect(await page.content()).toContain('"@type":"Organization"');
  });

  test("language switcher links to the equivalent page", async ({ page }) => {
    await page.goto("/pt/ferramentas/calculadora-orcamento-casamento");
    const switcher = page.getByRole("navigation", { name: "Mudar de idioma" });
    await expect(switcher.getByRole("link")).toHaveAttribute("href", "/en/tools/wedding-budget-calculator");
  });

  test("unknown URLs return a real 404", async ({ request }) => {
    for (const path of ["/pt/planning", "/pt/ferramentas/nao-existe", "/pt/planeamento/nao-existe", "/xx", "/pt/planeamento/artigo-futuro-teste", "/admin", "/admin/login", "/api/cron/publish"]) {
      const res = await request.get(path);
      expect(res.status(), path).toBe(404);
    }
  });

  test("legal pages show the owner-review banner", async ({ page }) => {
    await page.goto("/en/privacy-policy");
    await expect(page.getByRole("note")).toContainText("requires final review");
  });
});

test.describe("tools", () => {
  test("budget calculator recalculates and validates", async ({ page }) => {
    await page.goto("/en/tools/wedding-budget-calculator");
    await page.getByLabel("Total budget").fill("30000");
    await page.getByLabel("Number of guests").fill("120");
    await expect(page.getByText("Cost per guest").first()).toBeVisible();
    await expect(page.locator("dd").first()).toContainText("250");
    await page.getByLabel("Number of guests").fill("0");
    await expect(page.getByText("Enter a value greater than zero.")).toBeVisible();
  });

  test("cost per guest shows totals", async ({ page }) => {
    await page.goto("/pt/ferramentas/calculadora-custo-por-convidado");
    await expect(page.getByRole("heading", { name: "Resultados" })).toBeVisible();
    await page.getByLabel("Adultos").fill("0");
    await page.getByLabel("Crianças").fill("0");
    await expect(page.getByText("Indique pelo menos um convidado.").first()).toBeVisible();
  });

  test("drinks calculator rejects more drinkers than adults", async ({ page }) => {
    await page.goto("/en/tools/wedding-drinks-calculator");
    await page.getByLabel("Guests who drink alcohol").fill("500");
    await expect(page.getByText("Cannot exceed the number of adults.")).toBeVisible();
  });

  test("gift calculator gives a range and alternatives", async ({ page }) => {
    await page.goto("/pt/ferramentas/calculadora-valor-prenda-casamento");
    await expect(page.getByText("Referência indicativa").last()).toBeVisible();
    await expect(page.getByRole("heading", { name: "Alternativas igualmente válidas" })).toBeVisible();
  });

  test("checklist persists progress locally", async ({ page }) => {
    await page.goto("/en/tools/personalised-wedding-checklist");
    await page.getByLabel("Wedding date").fill("2027-03-01");
    await page.getByRole("button", { name: "Generate checklist" }).click();
    const first = page.getByRole("checkbox").first();
    await first.check();
    await page.reload();
    await expect(page.getByRole("checkbox").first()).toBeChecked();
  });

  test("timeline detects a late finish", async ({ page }) => {
    await page.goto("/en/tools/wedding-day-timeline-generator");
    await page.getByLabel("Desired finish time").fill("20:00");
    await page.getByRole("button", { name: "Generate timeline" }).click();
    await expect(page.getByText(/after your desired time/)).toBeVisible();
  });
});


test.describe("monetisation and crawler files", () => {
  test("no ad or analytics scripts load without configuration", async ({ page }) => {
    const external: string[] = [];
    page.on("request", (r) => {
      if (/googlesyndication|googletagmanager|doubleclick|google-analytics/.test(r.url())) external.push(r.url());
    });
    await page.goto("/pt/ferramentas/calculadora-orcamento-casamento");
    await page.waitForLoadState("networkidle");
    expect(external).toEqual([]);
    await expect(page.locator("ins.adsbygoogle")).toHaveCount(0);
  });

  test("ads.txt is not published without a real publisher ID", async ({ request }) => {
    expect((await request.get("/ads.txt")).status()).toBe(404);
  });

  test("robots.txt separates search and training crawlers", async ({ request }) => {
    const robots = await (await request.get("/robots.txt")).text();
    expect(robots).toMatch(/User-Agent: OAI-SearchBot\nAllow: \//);
    expect(robots).toMatch(/User-Agent: GPTBot\nDisallow: \//);
    expect(robots).toContain("Sitemap:");
  });

  test("llms.txt lists public tools and policies", async ({ request }) => {
    const res = await request.get("/llms.txt");
    expect(res.status()).toBe(200);
    expect(await res.text()).toContain("/en/tools/wedding-budget-calculator");
  });

  test("footer links to the corrections policy and privacy settings", async ({ page }) => {
    await page.goto("/pt");
    await expect(page.getByRole("link", { name: "Política de correções" })).toHaveAttribute("href", "/pt/politica-de-correcoes");
    await expect(page.getByRole("button", { name: "Preferências de privacidade" })).toBeVisible();
  });
});

test.describe("sitemaps and protected exports", () => {
  test("sitemap index lists per-type sitemaps with reciprocal hreflang", async ({ request }) => {
    const index = await (await request.get("/sitemap.xml")).text();
    for (const f of ["pages", "tools", "categories", "articles", "products"]) expect(index).toContain(`/sitemaps/${f}.xml`);
    const tools = await (await request.get("/sitemaps/tools.xml")).text();
    expect(tools).toContain("/en/tools/wedding-budget-calculator");
    expect(tools).toContain('hreflang="pt-PT" href="http://localhost:3000/pt/ferramentas/calculadora-orcamento-casamento"');
    expect(tools).toContain('hreflang="x-default"');
    expect((await request.get("/sitemaps/unknown.xml")).status()).toBe(404);
  });

});

test.describe("editorial content (fixture library)", () => {
  test("article renders server-side with metadata, TOC, sources and disclosure", async ({ page, request }) => {
    const html = await (await request.get("/pt/planeamento/custo-casamento-teste")).text();
    // Content is in the initial HTML (no JavaScript needed).
    expect(html).toContain("Introdução de teste que responde à pergunta principal.");
    expect(html).toContain('"@type":"Article"');
    expect(html).toContain('"@type":"FAQPage"');
    await page.goto("/pt/planeamento/custo-casamento-teste");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Custo de casamento (teste)");
    await expect(page.getByRole("navigation", { name: "Índice do artigo" })).toBeVisible();
    await expect(page.getByText("Este artigo contém links de afiliados.")).toBeVisible();
    await expect(page.getByRole("heading", { name: "Fontes" })).toBeVisible();
  });

  test("affiliate links are marked sponsored and point to the official URL", async ({ page }) => {
    await page.goto("/pt/planeamento/custo-casamento-teste");
    const link = page.locator('a[href^="https://www.amazon.es/dp/TEST000000"]').first();
    await expect(link).toHaveAttribute("rel", /sponsored/);
    await expect(link).toHaveAttribute("target", "_blank");
  });

  test("language switcher goes to the translated article and hreflang is reciprocal", async ({ page }) => {
    await page.goto("/pt/planeamento/custo-casamento-teste");
    await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute("href", /\/en\/planning\/wedding-cost-test$/);
    await page.getByRole("navigation", { name: "Mudar de idioma" }).getByRole("link").click();
    await expect(page).toHaveURL(/\/en\/planning\/wedding-cost-test$/);
    await expect(page.locator('link[rel="alternate"][hreflang="pt-PT"]')).toHaveAttribute("href", /\/pt\/planeamento\/custo-casamento-teste$/);
  });

  test("category lists published articles only", async ({ page }) => {
    await page.goto("/pt/amor-e-lifestyle");
    await expect(page.getByRole("link", { name: /Perguntas ao espaço \(teste\)/ }).first()).toBeVisible();
    await expect(page.getByText("Artigo futuro (teste)")).toHaveCount(0);
  });

  test("search finds published content in the browser", async ({ page }) => {
    await page.goto("/pt/pesquisa?q=custo");
    await expect(page.getByRole("link", { name: "Custo de casamento (teste)" })).toBeVisible();
  });

  test("old slugs and configured redirects are permanent", async ({ request }) => {
    for (const [from, to] of [["/pt/planeamento/custo-antigo", "/pt/planeamento/custo-casamento-teste"], ["/pt/antigo-guia", "/pt/planeamento/custo-casamento-teste"]]) {
      const res = await request.get(from, { maxRedirects: 0 });
      expect([301, 308], from).toContain(res.status());
      expect(res.headers()["location"]).toBe(to);
    }
  });

  test("published product opens the external checkout", async ({ page }) => {
    await page.goto("/pt/loja/planeador-teste");
    const buy = page.getByRole("link", { name: /Comprar em Gumroad/ }).first();
    await expect(buy).toHaveAttribute("href", "https://test.gumroad.com/l/planner");
    await expect(buy).toHaveAttribute("target", "_blank");
    expect(await page.content()).toContain('"@type":"Offer"');
  });

  test("articles and products appear in the sitemaps; drafts and future posts do not", async ({ request }) => {
    const articles = await (await request.get("/sitemaps/articles.xml")).text();
    expect(articles).toContain("/pt/planeamento/custo-casamento-teste");
    expect(articles).toContain('hreflang="en"');
    expect(articles).not.toContain("artigo-futuro-teste");
    expect(await (await request.get("/sitemaps/products.xml")).text()).toContain("/pt/loja/planeador-teste");
  });

  test("tool data never leaves the browser", async ({ page }) => {
    const external: string[] = [];
    page.on("request", (r) => {
      if (!r.url().startsWith("http://localhost")) external.push(r.url());
    });
    await page.goto("/en/tools/personalised-wedding-checklist");
    await page.getByLabel("Wedding date").fill("2027-05-01");
    await page.getByRole("button", { name: "Generate checklist" }).click();
    await page.getByRole("checkbox").first().check();
    await page.waitForLoadState("networkidle");
    expect(external).toEqual([]);
  });
});

test.describe("Ivory Gazette editorial architecture", () => {
  test("navigation shows only sections with published content", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/en");
    const nav = page.getByRole("navigation", { name: "Main navigation" }).last();
    await expect(nav.getByRole("link", { name: "Latest" })).toBeVisible();
    await expect(nav.getByRole("link", { name: "Celebrity" })).toBeVisible();
    await expect(nav.getByRole("link", { name: "Trends" })).toHaveCount(0); // only a draft exists
  });

  test("empty sections are real 404s; old category URLs redirect permanently", async ({ request }) => {
    expect((await request.get("/pt/tendencias")).status()).toBe(404);
    for (const [from, to] of [["/pt/orcamento-e-custos", "/pt/planeamento"], ["/pt/orcamento-e-custos/custo-casamento-teste", "/pt/planeamento/custo-casamento-teste"], ["/en/honeymoon", "/en/travel-honeymoon"]]) {
      const res = await request.get(from, { maxRedirects: 0 });
      expect([301, 308], from).toContain(res.status());
      expect(res.headers()["location"]).toBe(to);
    }
  });

  test("news uses NewsArticle, shows the event date and institutional authorship; internal notes never render", async ({ request }) => {
    const html = await (await request.get("/en/celebrity-royal-weddings/royal-engagement-test")).text();
    expect(html).toContain('"@type":"NewsArticle"');
    expect(html).toContain("Event date");
    expect(html).toContain("Ivory Gazette Editorial");
    expect(html).toContain('"@type":"Organization","name":"Ivory Gazette Editorial"');
    expect(html).not.toContain("INTERNAL-NOTE-MUST-NOT-RENDER");
    expect(html).toContain('max-image-preview:large');
  });

  test("drafts never reach public output (pages, search index, sitemaps, llms.txt)", async ({ request }) => {
    expect((await request.get("/pt/tendencias/rascunho-secreto-teste")).status()).toBe(404);
    for (const path of ["/search-index.json", "/sitemaps/articles.xml", "/sitemaps/categories.xml", "/sitemaps/pages.xml", "/llms.txt", "/pt", "/pt/ultimas"]) {
      expect(await (await request.get(path)).text(), path).not.toContain("SEGREDO-RASCUNHO");
    }
  });
});
