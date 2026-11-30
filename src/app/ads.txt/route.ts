import { getSiteSettings } from "@/lib/settings/get";
import { adsTxt } from "@/lib/settings/schema";

/** ads.txt generated from the administrator's configuration; empty until a real publisher ID is set. */
export async function GET() {
  const body = adsTxt(await getSiteSettings());
  return new Response(body, {
    status: body ? 200 : 404,
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
}
