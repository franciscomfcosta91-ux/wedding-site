import { absoluteUrl } from "@/lib/seo/metadata";
import { indexXml, sitemapFiles } from "@/lib/seo/sitemaps";

/** Sitemap index pointing to the per-type sitemaps. */
export const dynamic = "force-static";

export async function GET() {
  const xml = indexXml(sitemapFiles.map((f) => ({ loc: absoluteUrl(`/sitemaps/${f}.xml`) })));
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}
