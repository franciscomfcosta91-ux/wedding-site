import { describe, expect, it } from "vitest";
import { redirectConflict, redirectSchema } from "./redirects";

describe("redirect validation", () => {
  it("accepts only internal localized paths", () => {
    expect(redirectSchema.safeParse({ from: "/pt/antigo", to: "/pt/planeamento/novo" }).success).toBe(true);
    for (const to of ["https://evil.example", "//evil.example", "/pt/../admin", "javascript:alert(1)", "/admin"]) {
      expect(redirectSchema.safeParse({ from: "/pt/x", to }).success, to).toBe(false);
    }
    expect(redirectSchema.safeParse({ from: "/pt/x", to: "/pt/x" }).success).toBe(false);
  });

  it("prevents chains and loops", () => {
    const existing = [{ from: "/pt/a", to: "/pt/b" }];
    expect(redirectConflict(existing, { from: "/pt/b", to: "/pt/c" })).not.toBeNull();
    expect(redirectConflict(existing, { from: "/pt/c", to: "/pt/a" })).not.toBeNull();
    expect(redirectConflict(existing, { from: "/pt/c", to: "/pt/d" })).toBeNull();
  });
});
