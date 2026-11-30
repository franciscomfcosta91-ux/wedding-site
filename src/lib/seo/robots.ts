import type { MetadataRoute } from "next";
import { searchCrawlers, trainingCrawlers, type SiteSettings } from "@/lib/settings/schema";

/** Internal search result pages add no value to search engines. */
const privatePaths = ["/pt/pesquisa", "/en/search", "/search-index.json"];

/**
 * robots.txt rules. Before launch (`indexable: false`) every crawler is
 * disallowed and no sitemap is advertised; after launch, search crawlers and
 * AI-training crawlers follow the preferences in src/config/settings.ts.
 */
export function buildRobots(
  s: Pick<SiteSettings, "crawlers">,
  opts: { indexable: boolean; siteUrl: string },
): MetadataRoute.Robots {
  if (!opts.indexable) return { rules: [{ userAgent: "*", disallow: "/" }] };
  const rules: MetadataRoute.Robots["rules"] = [{ userAgent: "*", allow: "/", disallow: privatePaths }];
  for (const bot of searchCrawlers) {
    rules.push(s.crawlers.allowSearch[bot] ? { userAgent: bot, allow: "/", disallow: privatePaths } : { userAgent: bot, disallow: "/" });
  }
  for (const bot of trainingCrawlers) {
    rules.push(s.crawlers.allowTraining[bot] ? { userAgent: bot, allow: "/", disallow: privatePaths } : { userAgent: bot, disallow: "/" });
  }
  return { rules, sitemap: `${opts.siteUrl}/sitemap.xml` };
}
