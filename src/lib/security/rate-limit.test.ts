import { describe, expect, it } from "vitest";
import { rateLimit } from "./rate-limit";

describe("rate limit", () => {
  it("blocks after the limit and resets after the window", () => {
    const t = 1_000_000;
    for (let i = 0; i < 5; i++) expect(rateLimit("k", 5, 1000, t).ok).toBe(true);
    expect(rateLimit("k", 5, 1000, t).ok).toBe(false);
    expect(rateLimit("k", 5, 1000, t + 1001).ok).toBe(true);
  });
});
