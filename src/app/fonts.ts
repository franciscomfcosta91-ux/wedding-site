import localFont from "next/font/local";

/**
 * Self-hosted variable fonts (SIL Open Font License), bundled from the
 * @fontsource-variable packages. No request is made to third-party font CDNs.
 */
export const displayFont = localFont({
  src: [
    { path: "../../node_modules/@fontsource-variable/cormorant-garamond/files/cormorant-garamond-latin-wght-normal.woff2", style: "normal" },
    { path: "../../node_modules/@fontsource-variable/cormorant-garamond/files/cormorant-garamond-latin-wght-italic.woff2", style: "italic" },
  ],
  weight: "300 700",
  display: "swap",
  variable: "--font-display-family",
  fallback: ["Georgia", "Times New Roman", "serif"],
});

export const sansFont = localFont({
  src: [{ path: "../../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2", style: "normal" }],
  weight: "100 900",
  display: "swap",
  variable: "--font-sans-family",
  fallback: ["system-ui", "Segoe UI", "Arial", "sans-serif"],
});
