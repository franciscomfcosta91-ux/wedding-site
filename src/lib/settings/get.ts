import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { createPublicClient } from "@/lib/supabase/public";
import { defaultSettings, parseSettings, type SiteSettings } from "./schema";

export const SETTINGS_TAG = "settings";

/** Public site settings, cached and invalidated when the admin saves. */
export async function getSiteSettings(): Promise<SiteSettings> {
  "use cache";
  cacheTag(SETTINGS_TAG);
  cacheLife("hours");
  const db = createPublicClient();
  if (!db) return defaultSettings;
  const { data, error } = await db.from("site_settings").select("data").eq("id", 1).maybeSingle();
  if (error || !data) return defaultSettings;
  return parseSettings(data.data);
}
