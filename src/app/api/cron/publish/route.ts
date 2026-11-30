import { timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import { CONTENT_TAG } from "@/lib/content/articles";

/**
 * Called by Vercel Cron (see vercel.json). Marks due scheduled articles and
 * products as published and refreshes cached public pages so they appear
 * on time. Protected by CRON_SECRET; uses the service-role key server-side.
 */
function authorised(request: Request): boolean {
  const secret = process.env.CRON_SECRET;
  const header = request.headers.get("authorization") ?? "";
  if (!secret) return false;
  const expected = Buffer.from(`Bearer ${secret}`);
  const given = Buffer.from(header);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

export async function GET(request: Request) {
  if (!authorised(request)) return new Response("Unauthorized", { status: 401 });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return Response.json({ ok: false, error: "not configured" }, { status: 503 });

  const db = createClient(url, serviceKey, { auth: { persistSession: false } });
  const now = new Date().toISOString();
  const [articles, products] = await Promise.all([
    db.from("articles").update({ status: "published" }).eq("status", "scheduled").lte("published_at", now).select("id"),
    db.from("products").update({ status: "published" }).eq("status", "scheduled").lte("published_at", now).select("id"),
  ]);
  if (articles.error || products.error) return Response.json({ ok: false }, { status: 500 });

  const published = (articles.data?.length ?? 0) + (products.data?.length ?? 0);
  if (published > 0) revalidateTag(CONTENT_TAG, { expire: 0 });
  return Response.json({ ok: true, published });
}
