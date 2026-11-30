import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { getSiteSettings } from "@/lib/settings/get";
import { searchCrawlers, trainingCrawlers } from "@/lib/settings/schema";

/**
 * Crawl rules. robots.txt is advisory and NOT a security mechanism: the
 * admin area is protected by authentication, not by these rules.
 */
export default async function robots(): Promise<MetadataRoute.Robots> {
  const s = await getSiteSettings();
  const privatePaths = ["/admin", "/api/", "/pt/pesquisa", "/en/search"];
  const rules: MetadataRoute.Robots["rules"] = [{ userAgent: "*", allow: "/", disallow: privatePaths }];
  for (const bot of searchCrawlers) {
    rules.push(s.crawlers.allowSearch[bot] ? { userAgent: bot, allow: "/", disallow: privatePaths } : { userAgent: bot, disallow: "/" });
  }
  for (const bot of trainingCrawlers) {
    rules.push(s.crawlers.allowTraining[bot] ? { userAgent: bot, allow: "/", disallow: privatePaths } : { userAgent: bot, disallow: "/" });
  }
  return { rules, sitemap: `${siteConfig.siteUrl}/sitemap.xml` };
}
