import { sitemapEntries, sitemapFiles, urlsetXml, type SitemapFile } from "@/lib/seo/sitemaps";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return sitemapFiles.map((f) => ({ file: `${f}.xml` }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const name = file.replace(/\.xml$/, "") as SitemapFile;
  if (!file.endsWith(".xml") || !(sitemapFiles as readonly string[]).includes(name)) return new Response("Not found", { status: 404 });
  return new Response(urlsetXml(await sitemapEntries(name)), {
    headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
}
