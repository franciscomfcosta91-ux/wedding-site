/**
 * Colour tokens. `globals.css` mirrors these values as CSS custom properties;
 * `design-tokens.test.ts` checks every text/background pairing against WCAG.
 *
 * The suggested muted olive (#747D65) is below 4.5:1 on ivory, so it is used
 * for decoration and large display text only. `oliveText` is a darker variant
 * for links and small text.
 */
export const colors = {
  ivory: "#FAF8F3",
  white: "#FFFFFF",
  sand: "#E8DFD2",
  olive: "#747D65",
  oliveText: "#555E4A",
  charcoal: "#292824",
  muted: "#6D6B65",
  border: "#E6E1D9",
} as const;

/** Text/background pairs used in the UI and the minimum contrast they need. */
export const contrastPairs: Array<{ fg: keyof typeof colors; bg: keyof typeof colors; min: number }> = [
  { fg: "charcoal", bg: "ivory", min: 4.5 },
  { fg: "charcoal", bg: "white", min: 4.5 },
  { fg: "charcoal", bg: "sand", min: 4.5 },
  { fg: "muted", bg: "ivory", min: 4.5 },
  { fg: "muted", bg: "white", min: 4.5 },
  { fg: "oliveText", bg: "ivory", min: 4.5 },
  { fg: "oliveText", bg: "white", min: 4.5 },
  { fg: "oliveText", bg: "sand", min: 4.5 },
  { fg: "ivory", bg: "charcoal", min: 4.5 },
  { fg: "white", bg: "oliveText", min: 4.5 },
  // Large display text and non-text UI only (WCAG 1.4.3 large text / 1.4.11).
  { fg: "olive", bg: "ivory", min: 3 },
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
