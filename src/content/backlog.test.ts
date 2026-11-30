import { describe, expect, it } from "vitest";
import { backlogTopics, topicsByCategory } from "./backlog";

describe("Ivory Gazette editorial backlog", () => {
  const topics = backlogTopics();

  it("has about 250 distinct topics with unique ids and titles", () => {
    expect(topics.length).toBeGreaterThanOrEqual(245);
    expect(topics.length).toBeLessThanOrEqual(260);
    expect(new Set(topics.map((t) => t.id)).size).toBe(topics.length);
    expect(new Set(topics.map((t) => t.titlePt.toLowerCase())).size).toBe(topics.length);
  });

  it("follows the planned editorial allocation (±3 points)", () => {
    const share = (n: number) => (n / topics.length) * 100;
    const count = (k: keyof typeof topicsByCategory) => topicsByCategory[k].length;
    expect(share(count("style"))).toBeCloseTo(20, -0.5);
    expect(share(count("planning"))).toBeCloseTo(20, -0.5);
    expect(share(count("inspiration") + count("trends"))).toBeCloseTo(20, -0.5);
    expect(share(count("celebrity"))).toBeCloseTo(15, -0.5);
    expect(share(count("travel"))).toBeCloseTo(10, -0.5);
    expect(share(count("realWeddings"))).toBeCloseTo(10, -0.5);
    expect(share(count("lifestyle"))).toBeCloseTo(5, -0.5);
  });

  it("marks the 30-topic launch collection across several sections", () => {
    const launch = topics.filter((t) => t.launch);
    expect(launch).toHaveLength(30);
    expect(new Set(launch.map((t) => t.category)).size).toBeGreaterThanOrEqual(6);
  });

  it("never contains search volume, difficulty or traffic numbers", () => {
    expect(JSON.stringify(topics)).not.toMatch(/search volume|difficulty|cpc|monthly searches/i);
  });
});

describe("backlog editorial status", () => {
  it("matches the articles in content/articles", async () => {
    const { existsSync, readFileSync } = await import("node:fs");
    const { join } = await import("node:path");
    const { EDITORIAL_STATUS } = await import("./backlog");
    const titles = new Set(backlogTopics().map((t) => t.titleEn));
    for (const [en, s] of Object.entries(EDITORIAL_STATUS)) {
      expect(titles.has(en), en).toBe(true);
      for (const lang of ["pt", "en"]) {
        const file = join(process.cwd(), "content/articles", s.key, `${lang}.md`);
        expect(existsSync(file), file).toBe(true);
        expect(readFileSync(file, "utf8"), file).toMatch(new RegExp(`^status: ${s.status}$`, "m"));
      }
    }
  });
});
