import { describe, expect, it } from "vitest";
import { loadLibrary } from "./repository";

/** The real content library must always be valid: this is the CMS gate. */
describe("content library", () => {
  it("has no validation errors", () => {
    const lib = loadLibrary();
    expect(lib.errors).toEqual([]);
  });

  it("only publishes products that are actually on sale", () => {
    const lib = loadLibrary();
    for (const p of lib.products.filter((x) => !x.draft)) expect(p.fm.checkoutUrl, p.file).toBeDefined();
  });
});
