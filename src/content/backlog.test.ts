import { describe, expect, it } from "vitest";
import { backlogRows, backlogTopics } from "./backlog";

describe("editorial backlog", () => {
  it("has at least 100 language-specific topics with unique keywords per language", () => {
    const rows = backlogRows();
    expect(rows.length).toBeGreaterThanOrEqual(100);
    const keys = rows.map((r) => `${r.lang}|${r.primary_keyword}`);
    expect(new Set(keys).size).toBe(keys.length);
  });
  it("never contains search volume or difficulty data", () => {
    expect(JSON.stringify(backlogTopics)).not.toMatch(/volume|difficulty|cpc/i);
  });
});
