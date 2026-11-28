import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { colors, contrastPairs, contrastRatio } from "./design-tokens";

describe("design tokens", () => {
  it.each(contrastPairs)("$fg on $bg meets $min:1", ({ fg, bg, min }) => {
    expect(contrastRatio(colors[fg], colors[bg])).toBeGreaterThanOrEqual(min);
  });

  it("globals.css mirrors the colour tokens", () => {
    const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8").toLowerCase();
    for (const value of Object.values(colors)) {
      expect(css).toContain(value.toLowerCase());
    }
  });
});
