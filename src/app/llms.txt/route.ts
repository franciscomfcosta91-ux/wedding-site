import { siteConfig } from "@/config/site";
import { getDictionary } from "@/i18n";
import { langs } from "@/i18n/config";
import { href } from "@/i18n/routes";
import { toolList } from "@/content/tools";
import { activeCategories, getLatestArticles } from "@/lib/content/articles";
import { getSiteSettings } from "@/config/settings";
import { absoluteUrl } from "@/lib/seo/metadata";

/**
 * Optional /llms.txt (experimental convention, not a ranking factor).
 * Lists only public, published pages. Can be disabled in admin settings.
 */
export const dynamic = "force-static";

export async function GET() {
  const s = await getSiteSettings();
  if (!s.crawlers.llmsTxt) return new Response("Not found", { status: 404 });
  const out: string[] = [`# ${siteConfig.brandName}`, "", `> ${siteConfig.tagline.en} ${siteConfig.institutionalDescription.en}`, "", `> ${siteConfig.tagline.pt} ${siteConfig.institutionalDescription.pt}`, ""];
  for (const lang of langs) {
    const t = getDictionary(lang);
    out.push(`## ${lang === "pt" ? "Português (Portugal)" : "English"}`, "", `### ${lang === "pt" ? "Secções" : "Sections"}`);
    for (const k of activeCategories(lang)) out.push(`- [${t.nav[k]}](${absoluteUrl(href(lang, { kind: "category", key: k }))}): ${t.categoryDescriptions[k]}`);
    out.push("", `### ${t.nav.tools}`);
    for (const tool of toolList()) out.push(`- [${tool.copy[lang].title}](${absoluteUrl(href(lang, { kind: "tool", key: tool.key }))}): ${tool.copy[lang].metaDescription}`);
    const articles = await getLatestArticles(lang, 30);
    if (articles.length) {
      out.push("", `### ${lang === "pt" ? "Guias" : "Guides"}`);
      for (const a of articles) out.push(`- [${a.title}](${absoluteUrl(href(lang, { kind: "article", category: a.category, slug: a.slug }))})${a.excerpt ? `: ${a.excerpt}` : ""}`);
    }
    out.push("", `### ${lang === "pt" ? "Sobre o conteúdo" : "About our content"}`);
    for (const k of ["editorialPolicy", "howWeReview", "toolMethodology", "about"] as const) out.push(`- [${t.pages[k]}](${absoluteUrl(href(lang, { kind: "page", key: k }))})`);
    out.push("");
  }
  return new Response(out.join("\n"), { headers: { "Content-Type": "text/markdown; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}
