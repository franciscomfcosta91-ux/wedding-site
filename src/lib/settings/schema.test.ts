import { describe, expect, it } from "vitest";
import { adsAllowedOn, adsTxt, defaultSettings, parseSettings } from "./schema";

describe("site settings", () => {
  it("defaults are safe: ads off, training crawlers blocked, search crawlers allowed", () => {
    expect(defaultSettings.ads.enabled).toBe(false);
    expect(defaultSettings.ads.placements.endOfArticle).toBe(false);
    expect(defaultSettings.ads.pageTypes.article).toBe(true);
    expect(defaultSettings.crawlers.allowTraining.GPTBot).toBe(false);
    expect(defaultSettings.crawlers.allowSearch["OAI-SearchBot"]).toBe(true);
    expect(defaultSettings.consent.cmp).toBe("google");
  });

  it("drops invalid values instead of publishing them", () => {
    const s = parseSettings({ ads: { enabled: true, publisherId: "pub-123" }, analytics: { ga4Id: "<script>" } });
    expect(s.ads.publisherId).toBe("");
    expect(s.analytics.ga4Id).toBe("");
    expect(adsTxt(s)).toBe("");
  });

  it("serves ads only when enabled with a real publisher ID and allowed for the page", () => {
    const s = parseSettings({ ads: { enabled: true, publisherId: "pub-1234567890123456", excludedPaths: ["/pt/lua-de-mel"], disabledTools: ["gift"] } });
    expect(adsAllowedOn(s, { pageType: "article", path: "/pt/planeamento/x" })).toBe(true);
    expect(adsAllowedOn(s, { pageType: "article", path: "/pt/lua-de-mel/x" })).toBe(false);
    expect(adsAllowedOn(s, { pageType: "tool", path: "/pt/ferramentas/x", toolKey: "gift" })).toBe(false);
    expect(adsAllowedOn(s, { pageType: "article", path: "/pt/a", articleAdsDisabled: true })).toBe(false);
    expect(adsTxt(s)).toBe("google.com, pub-1234567890123456, DIRECT, f08c47fec0942fa0\n");
  });

  it("only accepts well-formed extra ads.txt lines", () => {
    const s = parseSettings({ ads: { adsTxtExtraLines: "example.com, 123, RESELLER\n<script>alert(1)</script>" } });
    expect(adsTxt(s)).toBe("example.com, 123, RESELLER\n");
  });
});
