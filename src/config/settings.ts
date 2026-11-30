/**
 * Monetisation, consent, analytics, verification, crawler and legal settings.
 * Edit this file (via GitHub) — a commit triggers a new Vercel deployment.
 * Everything here ends up in public HTML/robots.txt/ads.txt: NEVER put secrets here.
 * Values are validated; invalid values are replaced by safe defaults.
 */
import { parseSettings, type SiteSettings } from "@/lib/settings/schema";

export const siteSettings: SiteSettings = parseSettings({
  ads: {
    // Keep false until Google approves the site.
    enabled: false,
    // Format "pub-0000000000000000" (from your AdSense account). Also generates /ads.txt.
    publisherId: "",
    // Auto Ads must ALSO be enabled for this site in the AdSense account.
    autoAds: true,
    // Manual placements: enable and paste the ad unit ID (numbers only) for each.
    placements: {
      afterIntro: false,
      betweenSections: false,
      endOfArticle: false,
      betweenRelated: false,
      categoryArchive: false,
      sidebar: false,
      belowToolExplanation: false,
      belowToolResults: false,
    },
    slots: {},
    pageTypes: { home: true, category: true, article: true, tool: true, toolsHub: true, product: false, shop: false },
    disabledTools: [],
    excludedPaths: [],
    adsTxtExtraLines: "",
  },
  consent: {
    // "google": Google Privacy & messaging CMP (configure the GDPR message in AdSense).
    cmp: "google",
  },
  analytics: {
    // Google Analytics 4 measurement ID, e.g. "G-XXXXXXXXXX". Empty = no analytics.
    ga4Id: "",
  },
  verification: {
    google: "",
    bing: "",
    pinterest: "",
  },
  crawlers: {
    // Search/answer crawlers: allowed so the site can be found and cited.
    allowSearch: {},
    // Model-training crawlers: blocked by default (set true to allow).
    allowTraining: {},
    llmsTxt: true,
  },
  legal: {
    // Real business information only. Empty fields are shown as "to be completed".
    operatorName: "",
    legalName: "",
    taxId: "",
    address: "",
    email: "",
    authorName: "",
    authorBioPt: "",
    authorBioEn: "",
  },
});

export async function getSiteSettings(): Promise<SiteSettings> {
  return siteSettings;
}
