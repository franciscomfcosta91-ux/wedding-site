import { describe, expect, it } from "vitest";
import { parseSettings } from "@/lib/settings/schema";
import { buildRobots } from "./robots";

const s = parseSettings({});

describe("buildRobots", () => {
  it("allows crawling (so noindex can be read) and hides the sitemap before launch", () => {
    const r = buildRobots(s, { indexable: false, siteUrl: "https://ivorygazette.com" });
    expect(r.rules).toEqual([{ userAgent: "*", allow: "/" }]);
    expect(r.sitemap).toBeUndefined();
  });

  it("separates search and training crawlers after launch", () => {
    const r = buildRobots(s, { indexable: true, siteUrl: "https://ivorygazette.com" });
    const rules = r.rules as Array<{ userAgent: string; allow?: string; disallow?: string | string[] }>;
    expect(rules.find((x) => x.userAgent === "OAI-SearchBot")?.allow).toBe("/");
    expect(rules.find((x) => x.userAgent === "GPTBot")?.disallow).toBe("/");
    expect(r.sitemap).toBe("https://ivorygazette.com/sitemap.xml");
  });
});
