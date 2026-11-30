import { expect, test } from "@playwright/test";

test.describe("public site", () => {
  test("root offers both languages without auto-redirect", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole("link", { name: /Português/ })).toHaveAttribute("href", "/pt");
    await expect(page.getByRole("link", { name: /English/ })).toHaveAttribute("href", "/en");
  });

  test("homepage explains the value proposition and sets lang", async ({ page }) => {
    await page.goto("/pt");
    await expect(page.locator("html")).toHaveAttribute("lang", "pt-PT");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Planear um casamento");
  });

  test("language switcher links to the equivalent page", async ({ page }) => {
    await page.goto("/pt/ferramentas/calculadora-orcamento-casamento");
    const switcher = page.getByRole("navigation", { name: "Mudar de idioma" });
    await expect(switcher.getByRole("link")).toHaveAttribute("href", "/en/tools/wedding-budget-calculator");
  });

  test("unknown URLs return a real 404", async ({ request }) => {
    for (const path of ["/pt/planning", "/pt/ferramentas/nao-existe", "/pt/planeamento/nao-existe", "/xx"]) {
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

test.describe("admin access", () => {
  test("admin pages require login and are not indexable", async ({ page, request }) => {
    const res = await request.get("/admin", { maxRedirects: 0 });
    expect([302, 307]).toContain(res.status());
    expect(res.headers()["location"]).toContain("/admin/login");
    await page.goto("/admin/articles");
    await expect(page).toHaveURL(/\/admin\/login/);
    await expect(page.getByRole("heading", { name: "Administração" })).toBeVisible();
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  });

  test("cron endpoint rejects unauthenticated calls", async ({ request }) => {
    expect((await request.get("/api/cron/publish")).status()).toBe(401);
  });

  test("robots.txt disallows the admin area", async ({ request }) => {
    expect(await (await request.get("/robots.txt")).text()).toContain("Disallow: /admin");
  });
});
