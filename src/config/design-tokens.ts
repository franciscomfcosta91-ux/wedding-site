/**
 * Ivory Gazette colour tokens. `globals.css` mirrors these values;
 * `design-tokens.test.ts` checks every text/background pairing against WCAG AA.
 *
 * Sage (#A5AD98) and Champagne (#B29A7E) are DECORATIVE only (rules,
 * accents, backgrounds behind dark text). For text use `sageText` /
 * `champagneText`, which pass 4.5:1 on ivory.
 * Legacy token names (charcoal, sand, olive…) are kept as aliases so existing
 * components keep working: charcoal = ink, sand = linen, olive = sage.
 */
export const colors = {
  ivory: "#FAF8F4",
  white: "#FFFFFF",
  linen: "#E7DFD3",
  sage: "#A5AD98",
  champagne: "#B29A7E",
  ink: "#282823",
  sageText: "#555E4A",
  champagneText: "#75603F",
  muted: "#6A6862",
  border: "#E3DDD3",
} as const;

export const contrastPairs: Array<{ fg: keyof typeof colors; bg: keyof typeof colors; min: number }> = [
  { fg: "ink", bg: "ivory", min: 4.5 },
  { fg: "ink", bg: "white", min: 4.5 },
  { fg: "ink", bg: "linen", min: 4.5 },
  { fg: "ink", bg: "sage", min: 4.5 },
  { fg: "ink", bg: "champagne", min: 4.5 },
  { fg: "muted", bg: "ivory", min: 4.5 },
  { fg: "muted", bg: "white", min: 4.5 },
  { fg: "sageText", bg: "ivory", min: 4.5 },
  { fg: "sageText", bg: "white", min: 4.5 },
  { fg: "sageText", bg: "linen", min: 4.5 },
  { fg: "champagneText", bg: "ivory", min: 4.5 },
  { fg: "champagneText", bg: "white", min: 4.5 },
  { fg: "ivory", bg: "ink", min: 4.5 },
  { fg: "linen", bg: "ink", min: 4.5 },
  { fg: "white", bg: "sageText", min: 4.5 },
];

function channel(c: number): number {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

export function luminance(hex: string): number {
  const n = parseInt(hex.slice(1), 16);
  return 0.2126 * channel((n >> 16) & 255) + 0.7152 * channel((n >> 8) & 255) + 0.0722 * channel(n & 255);
}

export function contrastRatio(a: string, b: string): number {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}
