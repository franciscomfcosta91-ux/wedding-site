import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { getSiteSettings } from "@/config/settings";
import { buildRobots } from "@/lib/seo/robots";

/**
 * Crawl rules. robots.txt is advisory and NOT a security mechanism; the site
 * has no private areas.
 */
export default async function robots(): Promise<MetadataRoute.Robots> {
  return buildRobots(await getSiteSettings(), { indexable: siteConfig.indexable, siteUrl: siteConfig.siteUrl });
}
