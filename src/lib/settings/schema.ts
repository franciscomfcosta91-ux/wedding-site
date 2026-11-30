/**
 * Site settings editable in the admin panel. Stored as a single public row:
 * every value here is public by nature (it ends up in HTML, robots.txt or
 * ads.txt). NEVER add secrets to this schema.
 */
import { z } from "zod";
import { toolKeys } from "@/i18n/routes";

export const adPlacements = [
  "afterIntro",
  "betweenSections",
  "endOfArticle",
  "betweenRelated",
  "categoryArchive",
  "sidebar",
  "belowToolExplanation",
  "belowToolResults",
] as const;
export type AdPlacement = (typeof adPlacements)[number];

export const adPageTypes = ["home", "category", "article", "tool", "toolsHub", "product", "shop"] as const;
export type AdPageType = (typeof adPageTypes)[number];

/** Search/answer crawlers (discovery) vs. model-training crawlers, configured separately. */
export const searchCrawlers = ["OAI-SearchBot", "ChatGPT-User", "Claude-SearchBot", "Claude-User", "PerplexityBot", "Perplexity-User"] as const;
export const trainingCrawlers = ["GPTBot", "ClaudeBot", "Google-Extended", "Applebot-Extended", "CCBot", "Meta-ExternalAgent"] as const;

const bool = (d: boolean) => z.boolean().catch(d);
const str = (max: number, pattern?: RegExp) =>
  z
    .string()
    .trim()
    .max(max)
    .refine((v) => !pattern || v === "" || pattern.test(v), "Formato inválido")
    .catch("");

export const PUBLISHER_ID = /^pub-\d{16}$/;
const AD_SLOT = /^\d{6,12}$/;

export const settingsSchema = z.object({
  ads: z
    .object({
      enabled: bool(false),
      publisherId: str(30, PUBLISHER_ID),
      autoAds: bool(false),
      placements: z.object(Object.fromEntries(adPlacements.map((p) => [p, bool(false)])) as Record<AdPlacement, z.ZodCatch<z.ZodBoolean>>).prefault({} as never),
      slots: z.object(Object.fromEntries(adPlacements.map((p) => [p, str(12, AD_SLOT)])) as Record<AdPlacement, z.ZodCatch<z.ZodString>>).prefault({} as never),
      pageTypes: z.object(Object.fromEntries(adPageTypes.map((p) => [p, bool(true)])) as Record<AdPageType, z.ZodCatch<z.ZodBoolean>>).prefault({} as never),
      disabledTools: z.array(z.enum(toolKeys)).max(50).catch([]),
      excludedPaths: z.array(z.string().trim().regex(/^\/[^\s]*$/).max(200)).max(100).catch([]),
      adsTxtExtraLines: str(5000),
    })
    .prefault({} as never),
  consent: z
    .object({
      /** "google": Google Privacy & messaging CMP configured in the AdSense account. */
      cmp: z.enum(["google", "none"]).catch("google"),
    })
    .prefault({} as never),
  analytics: z.object({ ga4Id: str(20, /^G-[A-Z0-9]{4,12}$/) }).prefault({} as never),
  verification: z
    .object({
      google: str(100, /^[A-Za-z0-9_-]+$/),
      bing: str(100, /^[A-Za-z0-9]+$/),
      pinterest: str(100, /^[A-Za-z0-9]+$/),
    })
    .prefault({} as never),
  crawlers: z
    .object({
      allowSearch: z.object(Object.fromEntries(searchCrawlers.map((c) => [c, bool(true)])) as Record<(typeof searchCrawlers)[number], z.ZodCatch<z.ZodBoolean>>).prefault({} as never),
      allowTraining: z.object(Object.fromEntries(trainingCrawlers.map((c) => [c, bool(false)])) as Record<(typeof trainingCrawlers)[number], z.ZodCatch<z.ZodBoolean>>).prefault({} as never),
      llmsTxt: bool(true),
    })
    .prefault({} as never),
  legal: z
    .object({
      operatorName: str(200),
      legalName: str(200),
      taxId: str(50),
      address: str(500),
      email: str(200, /^[^\s@]+@[^\s@]+\.[^\s@]+$/),
      authorName: str(200),
      authorBioPt: str(2000),
      authorBioEn: str(2000),
    })
    .prefault({} as never),
});

export type SiteSettings = z.infer<typeof settingsSchema>;

/** Parse anything (including `{}` or partially invalid JSON) into complete settings with safe defaults. */
export function parseSettings(raw: unknown): SiteSettings {
  const parsed = settingsSchema.safeParse(raw ?? {});
  return parsed.success ? parsed.data : settingsSchema.parse({});
}

export const defaultSettings: SiteSettings = parseSettings({});

/** Ads are only served when explicitly enabled AND a real publisher ID is set. */
export function adsActive(s: SiteSettings): boolean {
  return s.ads.enabled && PUBLISHER_ID.test(s.ads.publisherId);
}

export function adsAllowedOn(s: SiteSettings, ctx: { pageType: AdPageType; path: string; toolKey?: string; articleAdsDisabled?: boolean }): boolean {
  if (!adsActive(s)) return false;
  if (!s.ads.pageTypes[ctx.pageType]) return false;
  if (ctx.articleAdsDisabled) return false;
  if (ctx.toolKey && (s.ads.disabledTools as string[]).includes(ctx.toolKey)) return false;
  if (s.ads.excludedPaths.some((p) => ctx.path === p || ctx.path.startsWith(p.endsWith("/") ? p : `${p}/`))) return false;
  return true;
}

export function adsTxt(s: SiteSettings): string {
  const lines: string[] = [];
  // Only a validated, owner-entered publisher ID is ever published.
  if (PUBLISHER_ID.test(s.ads.publisherId)) lines.push(`google.com, ${s.ads.publisherId}, DIRECT, f08c47fec0942fa0`);
  for (const line of s.ads.adsTxtExtraLines.split(/\r?\n/)) {
    const l = line.trim();
    if (l && /^[\w.-]+,\s*[\w.-]+,\s*(DIRECT|RESELLER)(,\s*[\w]+)?$/i.test(l)) lines.push(l);
  }
  return lines.length ? `${lines.join("\n")}\n` : "";
}
