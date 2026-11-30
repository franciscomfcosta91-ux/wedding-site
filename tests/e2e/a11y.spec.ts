import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const pages = [
  "/",
  "/pt",
  "/en",
  "/pt/planeamento",
  "/en/tools",
  "/pt/ferramentas/calculadora-orcamento-casamento",
  "/en/tools/wedding-drinks-calculator",
  "/en/tools/personalised-wedding-checklist",
  "/pt/ferramentas/cronograma-dia-do-casamento",
  "/pt/politica-de-privacidade",
  "/en/search",
  "/pt/orcamento-e-custos/custo-casamento-teste",
  "/pt/loja/planeador-teste",
];

for (const path of pages) {
  test(`no serious accessibility violations: ${path}`, async ({ page }) => {
    const cspErrors: string[] = [];
    page.on("console", (m) => {
      if (m.type() === "error" && /Content Security Policy|Refused to/.test(m.text())) cspErrors.push(m.text());
    });
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(serious.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(" | ")}`)).toEqual([]);
    expect(cspErrors).toEqual([]);
  });
}

test("tools are keyboard operable", async ({ page }) => {
  await page.goto("/en/tools/wedding-day-timeline-generator");
  const button = page.getByRole("button", { name: "Generate timeline" });
  // Controls are intentionally disabled until hydration.
  await expect(button).toBeEnabled();
  await button.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: "Results" })).toBeVisible();
});
